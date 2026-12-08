"""Engine inference chatbot Starbud.

File ini diadaptasi dari notebook training
`Copy_of_Chatbot_Starbud_(4).ipynb`. Artefak model hasil export diletakkan di
folder `ai-service/models/`, sedangkan knowledge base di
`ai-service/data/processed/knowledge_base.json`.
"""

from __future__ import annotations

import json
import os
import pickle
import re
import time
from pathlib import Path
from typing import Any

import faiss
import numpy as np
import torch
from dotenv import load_dotenv
from sklearn.metrics.pairwise import cosine_similarity

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")

os.environ.setdefault("HF_HOME", str(BASE_DIR / "models" / "hf_cache"))
os.environ.setdefault(
    "SENTENCE_TRANSFORMERS_HOME",
    str(BASE_DIR / "models" / "hf_cache"),
)
os.environ.setdefault("TOKENIZERS_PARALLELISM", "false")

OFFICIAL_ADDRESS = (
    "Jl. Niaga Utara, Pelabuhan, Kec. Samarinda Kota, "
    "Kota Samarinda, Kalimantan Timur 75242 (kawasan Citra Niaga)"
)

POLITE_OOD_MESSAGE = (
    "Mohon maaf, saya adalah asisten virtual Kedai Kopi Starbud Samarinda. "
    "Saya hanya dapat membantu menjawab pertanyaan seputar profil kedai, daftar menu, "
    "harga, lokasi, jam operasional, fasilitas (Wi-Fi, colokan, toilet, parkir), "
    "pemesanan, pembayaran, promo, serta masukan/keluhan pelanggan Starbud."
)

FILLER_PARTICLES = {
    "sih",
    "ya",
    "yah",
    "kak",
    "bang",
    "mas",
    "mba",
    "mbak",
    "min",
    "dong",
    "deh",
    "nih",
    "lah",
    "tuh",
    "gan",
    "bro",
    "sis",
}

SLANG_MAP = {
    "dmn": "di mana",
    "dimana": "di mana",
    "brp": "berapa",
    "gak": "tidak",
    "ga": "tidak",
    "nggak": "tidak",
    "sm": "sama",
    "sampe": "sampai",
    "skrg": "sekarang",
    "utk": "untuk",
    "yg": "yang",
    "dgn": "dengan",
    "gmn": "bagaimana",
    "gimana": "bagaimana",
    "hrg": "harga",
    "almt": "alamat",
    "almat": "alamat",
    "pesen": "pesan",
    "wi-fi": "wifi",
    "stopkontak": "colokan",
    "cas": "colokan",
    "charger": "colokan",
    "wc": "toilet",
    "parkiran": "parkir",
    "disc": "diskon",
    "srikya": "srikaya",
    "siomai": "siomay",
    "pempk": "pempek",
    "starbudd": "starbud",
    "wfc": "kerja laptop",
    "nugas": "kerja tugas laptop",
    "mksh": "terima kasih",
    "makasih": "terima kasih",
    "ori": "original",
    "½": "1/2",
}

DOMAIN_VOCAB = {
    "starbud",
    "warkop",
    "kedai",
    "kafe",
    "umkm",
    "budy",
    "rustan",
    "instagram",
    "rating",
    "ulasan",
    "kayu",
    "bakar",
    "menu",
    "minum",
    "minuman",
    "makan",
    "makanan",
    "camilan",
    "sarapan",
    "lapar",
    "laper",
    "haus",
    "aus",
    "kopi",
    "hitam",
    "original",
    "ori",
    "susu",
    "telur",
    "teh",
    "lemon",
    "ci",
    "wa",
    "cing",
    "jeruk",
    "milo",
    "melon",
    "you",
    "roti",
    "srikaya",
    "siomay",
    "rebus",
    "goreng",
    "pisang",
    "keju",
    "tahu",
    "bakso",
    "pempek",
    "singkong",
    "sambal",
    "panas",
    "hangat",
    "dingin",
    "es",
    "kecil",
    "besar",
    "harga",
    "kisaran",
    "budget",
    "murah",
    "mahal",
    "best",
    "seller",
    "favorit",
    "lokasi",
    "alamat",
    "niaga",
    "utara",
    "citra",
    "pelabuhan",
    "samarinda",
    "maps",
    "buka",
    "tutup",
    "jam",
    "wita",
    "fasilitas",
    "wifi",
    "internet",
    "colokan",
    "toilet",
    "parkir",
    "laptop",
    "kerja",
    "pesan",
    "order",
    "antar",
    "delivery",
    "takeaway",
    "dibungkus",
    "reservasi",
    "bayar",
    "pembayaran",
    "qris",
    "debit",
    "transfer",
    "tunai",
    "promo",
    "diskon",
    "gula",
    "stok",
    "keluhan",
    "komplain",
    "kecewa",
    "lambat",
    "tumpah",
    "gosong",
    "kotor",
    "halo",
    "hai",
    "hi",
    "hey",
    "hello",
    "p",
    "pagi",
    "siang",
    "sore",
    "malam",
    "terima",
    "kasih",
    "bantu",
    "bot",
}

EXPLICIT_OOD = {
    "prabowo",
    "jokowi",
    "presiden",
    "menteri",
    "pemilu",
    "politik",
    "python",
    "javascript",
    "coding",
    "integral",
    "matematika",
    "bitcoin",
    "crypto",
    "saham",
    "bbca",
    "kaya",
    "cuaca",
    "gempa",
    "berita",
    "resep rendang",
    "ibu kota",
    "obat",
    "sakit",
    "dokter",
    "medis",
    "perut",
    "pusing",
    "apotek",
    "demam",
    "penyakit",
}

FORBIDDEN_INVENTED_ITEMS = {
    "gudeg",
    "roti gudeg",
    "cokelat hitam",
    "jus jeruk",
    "nasi goreng",
    "mie goreng",
    "ayam goreng",
    "martabak",
    "croissant",
    "donut",
    "boba",
    "matcha",
    "latte",
    "espresso",
    "cappuccino",
    "americano",
    "air mineral",
    "teh botol",
    "kopi luwak",
    "soto",
    "bakmi",
    "bubur ayam",
    "seblak",
    "cilok",
    "cireng",
    "kentang goreng",
    "thai tea",
    "taro",
    "red velvet",
    "milkshake",
    "brownies",
    "burger",
    "sosis",
    "nugget",
    "bakwan",
    "tempe",
    "teh hijau",
    "green tea",
    "kopi tubruk",
    "v60",
}

FAQ_STARTER_TEMPLATES = [
    {
        "id": "tpl_menu",
        "label": "Menu & Harga",
        "query": "menu",
        "kategori": "Daftar dan Kategori Menu",
    },
    {
        "id": "tpl_best",
        "label": "Menu Best Seller",
        "query": "Apa menu best seller di Starbud?",
        "kategori": "Rekomendasi Menu",
    },
    {
        "id": "tpl_lokasi",
        "label": "Alamat & Jam Buka",
        "query": "lokasi",
        "kategori": "Lokasi dan Jam Operasional",
    },
    {
        "id": "tpl_fasilitas",
        "label": "Wi-Fi & Fasilitas",
        "query": "fasilitas",
        "kategori": "Fasilitas dan Kenyamanan",
    },
    {
        "id": "tpl_bayar",
        "label": "Pembayaran QRIS / Debit",
        "query": "qris",
        "kategori": "Pemesanan dan Layanan",
    },
    {
        "id": "tpl_delivery",
        "label": "Pesan Antar & Takeaway",
        "query": "pesan antar",
        "kategori": "Pemesanan dan Layanan",
    },
    {
        "id": "tpl_promo",
        "label": "Promo Diskon 10%",
        "query": "promo",
        "kategori": "Pemesanan dan Layanan",
    },
    {
        "id": "tpl_keluhan",
        "label": "Sampaikan Keluhan",
        "query": "Saya ingin menyampaikan keluhan layanan",
        "kategori": "Keluhan dan Masukan",
    },
]

FOLLOW_UP_BY_INTENT = {
    "produk_menu": [
        "Apa menu best seller di Starbud?",
        "Berapa harga Kopi Susu Es?",
        "Ada menu makanan apa saja?",
    ],
    "informasi_bisnis": [
        "Jam berapa Starbud buka dan tutup?",
        "Apakah tersedia Free Wi-Fi dan colokan?",
        "Kapan waktu paling santai di Starbud?",
    ],
    "pemesanan_layanan": [
        "Pembayaran apa saja yang tersedia?",
        "Apakah ada promo diskon 10%?",
        "Bisa pesan tanpa gula atau es sedikit?",
    ],
    "sapaan_bantuan": [
        "Menu & harga Starbud apa saja?",
        "Di mana alamat lengkap Starbud?",
        "Apakah bisa bayar pakai QRIS?",
    ],
    "keluhan": [
        "Di mana alamat kedai Starbud?",
        "Pembayaran apa saja yang tersedia?",
    ],
    "out_of_domain": [
        "Menu & harga Starbud apa saja?",
        "Di mana alamat Starbud?",
        "Fasilitas apa yang tersedia?",
    ],
}

MENU_OVERVIEW_ANSWER = (
    "Starbud menyediakan menu dalam kategori Kopi, Teh, Milo, Jeruk, dan Makanan. "
    "Contoh minuman: Kopi Hitam Ori, Kopi Susu, Kopi Telur, Teh, Teh Susu, Milo, "
    "Es Jeruk, dan Es Lemon Tea. Contoh makanan: Roti Bakar Srikaya, Siomay, "
    "Tahu Bakso, Pisang Goreng, Singkong Goreng, Pisang Keju, dan Pempek. "
    "Daftar lengkap beserta harga ada di halaman Menu."
)

MINUMAN_ANSWER = (
    "Starbud menyediakan minuman dalam kategori Kopi, Teh, Milo, dan Jeruk. "
    "Pilihannya antara lain Kopi Hitam Ori, Kopi Susu, Kopi Es, Kopi Susu Es, "
    "Kopi Telur, Teh, Teh Susu, Es Lemon Tea, Ci Wa Cing, Milo, Es Melon You C, "
    "Es Jeruk, dan Jeruk Hangat."
)

MAKANAN_ANSWER = (
    "Menu makanan Starbud terdiri dari Telur 1/2 Matang, Roti Bakar Srikaya, "
    "Roti Telur, Siomay Rebus, Siomay Goreng, Tahu Bakso, Pisang Goreng, "
    "Singkong Goreng, Pisang Keju, dan Pempek."
)

MENU_HARGA_ANSWER = (
    "Menu Starbud mencakup kategori Kopi, Teh, Milo, Jeruk, dan Makanan. "
    "Kisaran harga menunya Rp10.000 sampai Rp36.000. Contohnya Kopi Hitam Ori, "
    "Kopi Susu, Teh, Milo, Es Jeruk, Roti Bakar Srikaya, Siomay, Pisang Goreng, "
    "dan Pempek. Daftar lengkap beserta harga ada di halaman Menu."
)

SINGLE_ROUTES = {
    "p": (
        "sapaan_bantuan",
        "Percakapan dan Bantuan Chatbot",
        "Halo! Selamat datang di Kedai Kopi Starbud. Ada yang bisa saya bantu seputar menu, harga, alamat, jam buka, fasilitas, promo, atau pemesanan?",
    ),
    "halo": (
        "sapaan_bantuan",
        "Percakapan dan Bantuan Chatbot",
        "Halo! Selamat datang di Kedai Kopi Starbud Samarinda. Mau tanya soal menu, harga, lokasi, fasilitas, atau layanan apa hari ini?",
    ),
    "hai": (
        "sapaan_bantuan",
        "Percakapan dan Bantuan Chatbot",
        "Hai! Selamat datang di Kedai Kopi Starbud. Silakan tanyakan seputar menu, harga, alamat, jam operasional, promo, atau fasilitas kedai.",
    ),
    "hi": (
        "sapaan_bantuan",
        "Percakapan dan Bantuan Chatbot",
        "Hi! Selamat datang di Kedai Kopi Starbud. Ada informasi menu, harga, lokasi, atau layanan yang ingin kamu ketahui?",
    ),
    "hey": (
        "sapaan_bantuan",
        "Percakapan dan Bantuan Chatbot",
        "Hey! Selamat datang di Kedai Kopi Starbud. Ada yang bisa saya bantu hari ini?",
    ),
    "menu": ("produk_menu", "Daftar dan Kategori Menu", MENU_OVERVIEW_ANSWER),
    "menu apa": ("produk_menu", "Daftar dan Kategori Menu", MENU_OVERVIEW_ANSWER),
    "menu apa saja": (
        "produk_menu",
        "Daftar dan Kategori Menu",
        MENU_OVERVIEW_ANSWER,
    ),
    "menu apa aja": (
        "produk_menu",
        "Daftar dan Kategori Menu",
        MENU_OVERVIEW_ANSWER,
    ),
    "ada menu apa": (
        "produk_menu",
        "Daftar dan Kategori Menu",
        MENU_OVERVIEW_ANSWER,
    ),
    "daftar menu": (
        "produk_menu",
        "Daftar dan Kategori Menu",
        MENU_OVERVIEW_ANSWER,
    ),
    "list menu": (
        "produk_menu",
        "Daftar dan Kategori Menu",
        MENU_OVERVIEW_ANSWER,
    ),
    "menu harga": (
        "produk_menu",
        "Daftar dan Kategori Menu",
        MENU_HARGA_ANSWER,
    ),
    "menu harga apa saja": (
        "produk_menu",
        "Daftar dan Kategori Menu",
        MENU_HARGA_ANSWER,
    ),
    "menu dan harga": (
        "produk_menu",
        "Daftar dan Kategori Menu",
        MENU_HARGA_ANSWER,
    ),
    "menu dan harga apa saja": (
        "produk_menu",
        "Daftar dan Kategori Menu",
        MENU_HARGA_ANSWER,
    ),
    "harga menu": (
        "produk_menu",
        "Daftar dan Kategori Menu",
        MENU_HARGA_ANSWER,
    ),
    "minuman": ("produk_menu", "Daftar dan Kategori Menu", MINUMAN_ANSWER),
    "minuman apa": ("produk_menu", "Daftar dan Kategori Menu", MINUMAN_ANSWER),
    "minuman apa saja": (
        "produk_menu",
        "Daftar dan Kategori Menu",
        MINUMAN_ANSWER,
    ),
    "minuman apa aja": (
        "produk_menu",
        "Daftar dan Kategori Menu",
        MINUMAN_ANSWER,
    ),
    "makanan": ("produk_menu", "Daftar dan Kategori Menu", MAKANAN_ANSWER),
    "makanan apa": ("produk_menu", "Daftar dan Kategori Menu", MAKANAN_ANSWER),
    "makanan apa saja": (
        "produk_menu",
        "Daftar dan Kategori Menu",
        MAKANAN_ANSWER,
    ),
    "makanan apa aja": (
        "produk_menu",
        "Daftar dan Kategori Menu",
        MAKANAN_ANSWER,
    ),
    "lapar": (
        "produk_menu",
        "Rekomendasi Menu",
        "Kalau lagi lapar, di Starbud tersedia pilihan makanan seperti Roti Bakar Srikaya (Rp18.000), Roti Telur (Rp18.000), Telur 1/2 Matang (Rp10.000), Siomay Rebus/Goreng (Rp20.000), Tahu Bakso (Rp20.000), Pisang Goreng (Rp22.000), Singkong Goreng (Rp22.000), Pisang Keju (Rp25.000), dan Pempek (Rp25.000).",
    ),
    "laper": (
        "produk_menu",
        "Rekomendasi Menu",
        "Kalau lagi laper, di Starbud tersedia pilihan makanan seperti Roti Bakar Srikaya (Rp18.000), Roti Telur (Rp18.000), Telur 1/2 Matang (Rp10.000), Siomay Rebus/Goreng (Rp20.000), Tahu Bakso (Rp20.000), Pisang Goreng (Rp22.000), Singkong Goreng (Rp22.000), Pisang Keju (Rp25.000), dan Pempek (Rp25.000).",
    ),
    "haus": (
        "produk_menu",
        "Rekomendasi Menu",
        "Kalau lagi haus, Starbud punya minuman segar seperti Kopi Susu Es (Rp25.000), Kopi Hitam Ori Es (Rp22.000), Teh Es (Rp12.000), Lemon Tea Es (Rp15.000), Es Jeruk (Rp15.000), Milo Es (Rp17.000), dan Es Melon You C (Rp17.000).",
    ),
    "aus": (
        "produk_menu",
        "Rekomendasi Menu",
        "Kalau lagi haus, Starbud punya minuman segar seperti Kopi Susu Es (Rp25.000), Kopi Hitam Ori Es (Rp22.000), Teh Es (Rp12.000), Lemon Tea Es (Rp15.000), Es Jeruk (Rp15.000), Milo Es (Rp17.000), dan Es Melon You C (Rp17.000).",
    ),
    "lokasi": (
        "informasi_bisnis",
        "Lokasi dan Jam Operasional",
        f"Kedai Kopi Starbud berlokasi di {OFFICIAL_ADDRESS}. Buka setiap hari pukul 06.00 - 17.00 WITA.",
    ),
    "alamat": (
        "informasi_bisnis",
        "Lokasi dan Jam Operasional",
        f"Alamat resmi Starbud: {OFFICIAL_ADDRESS}. Jam operasional setiap hari pukul 06.00 - 17.00 WITA.",
    ),
    "wifi": (
        "informasi_bisnis",
        "Fasilitas dan Kenyamanan",
        "Ya, Starbud menyediakan Free Wi-Fi gratis, colokan listrik, toilet bersih, dan parkiran luas.",
    ),
    "promo": (
        "pemesanan_layanan",
        "Pemesanan dan Layanan",
        "Starbud memiliki promo diskon 10% pada periode atau transaksi tertentu. Untuk syarat lengkap, silakan konfirmasi di kedai.",
    ),
    "diskon": (
        "pemesanan_layanan",
        "Pemesanan dan Layanan",
        "Tersedia promo diskon 10% pada periode atau transaksi tertentu di Starbud.",
    ),
    "qris": (
        "pemesanan_layanan",
        "Pemesanan dan Layanan",
        "Ya, Starbud menerima pembayaran melalui QRIS, Debit, Transfer, dan Tunai.",
    ),
    "pembayaran": (
        "pemesanan_layanan",
        "Pemesanan dan Layanan",
        "Metode pembayaran yang tersedia di Starbud adalah Debit, QRIS, Transfer, dan Tunai.",
    ),
    "delivery": (
        "pemesanan_layanan",
        "Pemesanan dan Layanan",
        "Ya, Starbud melayani pesan antar (delivery), makan di tempat (dine-in), dan bawa pulang (takeaway).",
    ),
    "pesan antar": (
        "pemesanan_layanan",
        "Pemesanan dan Layanan",
        "Ya, Starbud melayani pesan antar (delivery), selain dine-in dan takeaway.",
    ),
}

ARTIFACT_FILES = (
    "intent_pipeline.pkl",
    "sentiment_pipeline.pkl",
    "rag_tfidf.pkl",
    "faiss_index.bin",
    "rag_chunks.json",
)


def _env_bool(name: str, default: bool) -> bool:
    raw = os.getenv(name)
    if raw is None:
        return default
    return raw.strip().lower() in {"1", "true", "yes", "on"}


def _resolve_path(raw: str | None, default: str) -> Path:
    path = Path(raw or default)
    return path if path.is_absolute() else BASE_DIR / path


def normalize_text(text: str) -> str:
    s = str(text or "").strip().lower().replace("½", " 1/2 ")
    s = re.sub(r"[^a-z0-9\s/%]", " ", s)
    s = re.sub(r"\s+", " ", s).strip()
    s = re.sub(r"\bwi[\s\-]?fi\b", "wifi", s)
    tokens = [sub for tok in s.split() for sub in SLANG_MAP.get(tok, tok).split()]
    if len(tokens) > 1:
        filtered = [t for t in tokens if t not in FILLER_PARTICLES]
        if filtered:
            tokens = filtered
    return " ".join(tokens)


def missing_artifacts(models_dir: Path) -> list[str]:
    return [name for name in ARTIFACT_FILES if not (models_dir / name).is_file()]


class StarbudChatbotEngine:
    def __init__(
        self,
        models_dir: str | Path | None = None,
        use_llm: bool | None = None,
        preload_llm: bool | None = None,
    ):
        self.models_dir = _resolve_path(
            str(models_dir) if models_dir else None,
            os.getenv("STARBUD_MODELS_DIR", "models"),
        )
        missing = missing_artifacts(self.models_dir)
        if missing:
            raise FileNotFoundError(
                "Artefak model belum lengkap. Letakkan hasil export training di "
                f"{self.models_dir}. File yang belum ada: {', '.join(missing)}"
            )

        with open(self.models_dir / "intent_pipeline.pkl", "rb") as f:
            self.intent_pipe = pickle.load(f)
        with open(self.models_dir / "sentiment_pipeline.pkl", "rb") as f:
            self.sentiment_pipe = pickle.load(f)
        with open(self.models_dir / "rag_tfidf.pkl", "rb") as f:
            td = pickle.load(f)
            self.rag_tfidf = td["vectorizer"]
            self.rag_tfidf_matrix = td["matrix"]
        self.faiss_index = faiss.read_index(str(self.models_dir / "faiss_index.bin"))
        self.chunks = json.loads(
            (self.models_dir / "rag_chunks.json").read_text(encoding="utf-8")
        )

        from sentence_transformers import SentenceTransformer

        self.embedding_model_name = os.getenv(
            "STARBUD_EMBEDDING_MODEL", "intfloat/multilingual-e5-small"
        )
        self.encoder = SentenceTransformer(self.embedding_model_name, device="cpu")
        self.use_llm = _env_bool("STARBUD_USE_LLM", False) if use_llm is None else use_llm
        self.llm_model_name = os.getenv(
            "STARBUD_LLM_MODEL", "Qwen/Qwen2.5-1.5B-Instruct"
        )
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        self.tokenizer = None
        self.model = None
        preload = (
            _env_bool("STARBUD_PRELOAD_LLM", False)
            if preload_llm is None
            else preload_llm
        )
        if preload and self.use_llm:
            self._load_llm()

    def _load_llm(self):
        if self.model is not None:
            return
        from transformers import AutoModelForCausalLM, AutoTokenizer

        self.tokenizer = AutoTokenizer.from_pretrained(self.llm_model_name)
        dtype = torch.float16 if self.device == "cuda" else torch.float32
        self.model = AutoModelForCausalLM.from_pretrained(
            self.llm_model_name,
            torch_dtype=dtype,
            low_cpu_mem_usage=True,
        )
        if self.device == "cuda":
            self.model = self.model.to("cuda")
        self.model.eval()

    def predict_intent(self, text: str) -> dict[str, Any]:
        norm = normalize_text(text)
        probs = self.intent_pipe.predict_proba([norm])[0]
        classes = [str(c) for c in self.intent_pipe.classes_]
        idx = int(np.argmax(probs))
        return {
            "intent": classes[idx],
            "confidence": round(float(probs[idx]), 4),
            "probabilities": {
                c: round(float(p), 4) for c, p in zip(classes, probs)
            },
        }

    def predict_sentiment(self, text: str) -> dict[str, Any]:
        norm = normalize_text(text)
        probs = self.sentiment_pipe.predict_proba([norm])[0]
        classes = [str(c) for c in self.sentiment_pipe.classes_]
        label_map = {"positive": "Positif", "negative": "Negatif", "neutral": "Netral"}
        idx = int(np.argmax(probs))
        return {
            "sentiment": label_map.get(classes[idx], classes[idx]),
            "confidence": round(float(probs[idx]), 4),
            "probabilities": {
                label_map.get(c, c): round(float(p), 4)
                for c, p in zip(classes, probs)
            },
        }

    def _retrieve(
        self,
        query: str,
        top_k: int = 4,
        intent_hint: str | None = None,
    ) -> list[dict[str, Any]]:
        current_query = normalize_text(query)
        query_tokens = set(current_query.split())
        query_vec = np.asarray(
            self.encoder.encode(
                [f"query: {query}"],
                normalize_embeddings=True,
                show_progress_bar=False,
            ),
            dtype="float32",
        )
        scores, indexes = self.faiss_index.search(query_vec, len(self.chunks))
        dense_scores = np.zeros(len(self.chunks), dtype="float32")
        for index, score in zip(indexes[0], scores[0]):
            if index >= 0:
                dense_scores[int(index)] = float(score)
        lexical_scores = cosine_similarity(
            self.rag_tfidf.transform([current_query]),
            self.rag_tfidf_matrix,
        )[0]

        results = []
        for index, chunk in enumerate(self.chunks):
            score = 0.62 * float(dense_scores[index]) + 0.38 * float(
                lexical_scores[index]
            )
            score += min(
                0.08,
                0.03
                * len(query_tokens.intersection(set(chunk.get("keywords", [])))),
            )
            if chunk["doc_type"] in {"canonical_kb", "catalog_product"}:
                score += 0.04
            if intent_hint and chunk.get("intent_scope") == intent_hint:
                score += 0.04
            results.append({**chunk, "score": round(score, 4)})
        results.sort(key=lambda item: item["score"], reverse=True)
        return results[:top_k]

    def get_response(
        self,
        pertanyaan_user: str,
        use_llm_override: bool | None = None,
    ) -> dict[str, Any]:
        started = time.perf_counter()
        raw_query = str(pertanyaan_user).strip()
        norm_query = normalize_text(raw_query)
        if not norm_query:
            return {"status": "error", "jawaban": "Pertanyaan tidak boleh kosong."}

        if norm_query in SINGLE_ROUTES:
            intent, category, answer = SINGLE_ROUTES[norm_query]
            return {
                "status": "success",
                "route": "deterministic",
                "intent": intent,
                "kategori": category,
                "skor_kemiripan": 1.0,
                "jawaban": answer,
                "suggested_questions": FOLLOW_UP_BY_INTENT.get(intent, []),
                "generation_mode": "deterministic_kb",
                "latency_ms": round((time.perf_counter() - started) * 1000, 2),
            }

        tokens = set(norm_query.split())
        if tokens.intersection(EXPLICIT_OOD) or not tokens.intersection(DOMAIN_VOCAB):
            return {
                "status": "out_of_domain",
                "route": "ood_guardrail",
                "intent": "out_of_domain",
                "kategori": None,
                "skor_kemiripan": 0.0,
                "jawaban": POLITE_OOD_MESSAGE,
                "suggested_questions": FOLLOW_UP_BY_INTENT["out_of_domain"],
                "generation_mode": "guardrail_refusal",
                "latency_ms": round((time.perf_counter() - started) * 1000, 2),
            }

        intent_result = self.predict_intent(raw_query)
        if intent_result["intent"] == "keluhan" or any(
            key in raw_query.lower()
            for key in ["komplain", "keluhan", "kecewa", "tumpah", "gosong", "lambat", "kotor"]
        ):
            sentiment = self.predict_sentiment(raw_query)
            hits = self._retrieve(raw_query, top_k=2, intent_hint="keluhan")
            answer = (
                hits[0]["answer"]
                if hits and hits[0]["intent_scope"] == "keluhan"
                else "Mohon maaf atas ketidaknyamanan Anda. Keluhan ini kami teruskan kepada pemilik Kedai Kopi Starbud."
            )
            return {
                "status": "success",
                "route": "complaint_escalation",
                "intent": "keluhan",
                "kategori": "Keluhan dan Masukan",
                "sentiment": sentiment,
                "skor_kemiripan": hits[0]["score"] if hits else 0.0,
                "jawaban": answer,
                "suggested_questions": FOLLOW_UP_BY_INTENT["keluhan"],
                "generation_mode": "complaint_handler",
                "latency_ms": round((time.perf_counter() - started) * 1000, 2),
            }

        hits = self._retrieve(raw_query, top_k=4, intent_hint=intent_result["intent"])
        top = hits[0]
        final_answer = top["answer"]
        generation_mode = "retrieval_grounded_fallback"

        should_use_llm = (
            self.use_llm if use_llm_override is None else use_llm_override
        )
        if should_use_llm and top["score"] >= 0.68:
            generation_mode = "retrieval_high_confidence_direct"
        elif should_use_llm and self.device == "cpu":
            generation_mode = "retrieval_fast_cpu_mode"
        elif should_use_llm:
            try:
                context = "\n".join(
                    f"[{index + 1}] {hit['text']}" for index, hit in enumerate(hits)
                )
                self._load_llm()
                messages = [
                    {
                        "role": "system",
                        "content": (
                            "Kamu asisten virtual resmi Kedai Kopi Starbud. Jawab HANYA "
                            "berdasarkan KONTEKS RESMI. Dilarang mengarang harga, menu, "
                            "alamat, atau syarat promo. Jawab ringkas dan ramah dalam "
                            "Bahasa Indonesia."
                        ),
                    },
                    {
                        "role": "user",
                        "content": f"KONTEKS RESMI:\n{context}\n\nPERTANYAAN: {raw_query}",
                    },
                ]
                prompt = self.tokenizer.apply_chat_template(
                    messages, tokenize=False, add_generation_prompt=True
                )
                inputs = self.tokenizer([prompt], return_tensors="pt").to(self.device)
                with torch.no_grad():
                    output_ids = self.model.generate(
                        **inputs,
                        max_new_tokens=80,
                        max_time=12.0,
                        do_sample=False,
                        pad_token_id=self.tokenizer.eos_token_id,
                    )
                generated = self.tokenizer.decode(
                    output_ids[0][inputs["input_ids"].shape[1]:],
                    skip_special_tokens=True,
                ).strip()

                generated_prices = {
                    re.sub(r"[^\d]", "", m)
                    for m in re.findall(r"rp\s*([\d\.,]+)", generated.lower())
                }
                context_prices = {
                    re.sub(r"[^\d]", "", m)
                    for m in re.findall(r"rp\s*([\d\.,]+)", context.lower())
                }
                generated_percentages = set(
                    re.findall(r"(\d+)\s*%", generated.lower())
                )
                context_percentages = set(re.findall(r"(\d+)\s*%", context.lower()))
                generated_times = {
                    m.replace(":", ".")
                    for m in re.findall(r"\b(\d{2}[\.:]\d{2})\b", generated)
                }
                context_times = {
                    m.replace(":", ".")
                    for m in re.findall(r"\b(\d{2}[\.:]\d{2})\b", context)
                }
                invented_menu = any(
                    re.search(rf"\b{re.escape(item)}\b", generated.lower())
                    and item not in context.lower()
                    for item in FORBIDDEN_INVENTED_ITEMS
                )
                invented_contact = bool(
                    re.search(
                        r"(?:\+?62|08\d{2,}|@gmail\.com|https?://|www\.)",
                        generated.lower(),
                    )
                ) and not bool(
                    re.search(
                        r"(?:\+?62|08\d{2,}|@gmail\.com|https?://|www\.)",
                        context.lower(),
                    )
                )
                if (
                    generated
                    and not (generated_prices - context_prices)
                    and not (generated_percentages - context_percentages)
                    and not (generated_times - context_times)
                    and not invented_menu
                    and not invented_contact
                ):
                    final_answer = generated
                    generation_mode = f"local_llm_rag ({self.llm_model_name})"
            except Exception:
                pass

        return {
            "status": "success",
            "route": f"rag_{intent_result['intent']}",
            "intent": intent_result["intent"],
            "kategori": top["kategori"],
            "skor_kemiripan": top["score"],
            "jawaban": final_answer,
            "suggested_questions": FOLLOW_UP_BY_INTENT.get(
                intent_result["intent"], []
            ),
            "generation_mode": generation_mode,
            "latency_ms": round((time.perf_counter() - started) * 1000, 2),
        }
