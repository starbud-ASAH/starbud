"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { setAdminSession, useAdminSession } from "@/lib/storage";

export default function AdminLoginPage() {
  const router = useRouter();
  const isLoggedIn = useAdminSession();
  const [email, setEmail] = useState("admin@warkopstarbud.com");
  const [password, setPassword] = useState("starbud123");
  const [error, setError] = useState("");

  useEffect(() => {
    if (isLoggedIn) {
      router.replace("/admin/dash");
    }
  }, [isLoggedIn, router]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (email === "admin@warkopstarbud.com" && password === "starbud123") {
      setAdminSession(true);
      router.push("/admin/dash");
    } else {
      setError("Surel atau kata sandi salah.");
    }
  };

  return (
    <div className="lgn">
      <div style={{ textAlign: "center" }}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
          }}
        >
          <BrandLogo size={72} alt="Warkop Starbud" />
          <b className="sm" style={{ fontSize: 12 }}>
            WARKOP STARBUD
          </b>
        </div>
        <h2
          style={{
            color: "var(--ink)",
            fontSize: 30,
            margin: "14px 0 6px",
            fontWeight: 600,
          }}
        >
          Ruang Kendali Selasar Malam
        </h2>
        <p
          style={{
            color: "#57534e",
            fontSize: 12,
            maxWidth: 320,
            margin: "auto",
          }}
        >
          Kelola operasional racikan kopi tubruk &amp; inventaris Citra Niaga
        </p>
        <p
          className="pill"
          style={{
            display: "inline-flex",
            background: "#fff",
            margin: "14px 0",
            color: "#1f1b18",
          }}
        >
          <i className="dot" />
          Kedai Beroperasi: Shift 2 (Sore - Fajar)
        </p>
        <form onSubmit={handleSubmit} style={{ textAlign: "left" }}>
          <h3 style={{ textAlign: "center", color: "var(--ink)" }}>Masuk Admin</h3>
          <label htmlFor="adm-email">Alamat Surel / ID Pengelola</label>
          <input
            id="adm-email"
            name="e"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <label htmlFor="adm-pass">Kata Sandi</label>
          <input
            id="adm-pass"
            name="p"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: 11,
              marginTop: 12,
              color: "#57534e",
            }}
          >
            <span>☑ Ingat sesi ini</span>
            <span style={{ color: "#c0803c" }}>Lupa Kata Sandi?</span>
          </div>
          {error ? (
            <p id="er" style={{ color: "#c0392b", fontSize: 11, marginTop: 8 }}>
              {error}
            </p>
          ) : null}
          <button type="submit" className="am">
            Masuk ke Dasbor →
          </button>
          <p
            style={{
              fontSize: 11,
              textAlign: "center",
              marginTop: 14,
              color: "#57534e",
            }}
          >
            Butuh akses akun pengelola?{" "}
            <Link href="/lokasi" style={{ color: "#c0803c" }}>
              Hubungi Pemilik Kedai
            </Link>
          </p>
        </form>
        <p style={{ fontSize: 10, color: "#57534e", marginTop: 16 }}>
          Demo: admin@warkopstarbud.com / starbud123
        </p>
      </div>
    </div>
  );
}
