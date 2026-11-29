"use client";

import Link from "next/link";
import { useState } from "react";
import { AdminPage } from "@/components/admin/AdminShell";
import { CATEGORIES, IMAGES } from "@/lib/data";
import { saveMenuItems, useMenuItems } from "@/lib/storage";
import { rp } from "@/lib/utils";

export default function AdminMenuPage() {
  const menu = useMenuItems();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(-1);

  const normalizedQuery = search.toLowerCase();
  const filtered = menu.filter(
    (m) =>
      (category < 0 || m.c === category) &&
      (m.n + m.t).toLowerCase().includes(normalizedQuery),
  );

  const handleToggleStatus = (id: number) => {
    const next = menu.map((m) => (m.id === id ? { ...m, on: m.on ? 0 : 1 } : m));
    saveMenuItems(next);
  };

  const handleDelete = (id: number) => {
    if (window.confirm("Hapus menu ini secara permanen?")) {
      saveMenuItems(menu.filter((m) => m.id !== id));
    }
  };

  return (
    <AdminPage
      title="Kelola Menu & Harga"
      action={
        <Link className="btn d" href="/admin/menu/new">
          + Tambah Menu Baru
        </Link>
      }
    >
      <div className="k4" style={{ gridTemplateColumns: "repeat(3,1fr)" }}>
        <div className="kc">
          <span className="sm" style={{ fontSize: 9 }}>
            TOTAL MENU AKTIF
          </span>
          <b>
            {menu.filter((m) => m.on).length}{" "}
            <small style={{ fontSize: 11, color: "#1f9d6e" }}>
              Siap disajikan
            </small>
          </b>
        </div>
        <div className="kc">
          <span className="sm" style={{ fontSize: 9 }}>
            MENU ANDALAN BERANDA
          </span>
          <b>
            {menu.filter((m) => m.fav).length}{" "}
            <small style={{ fontSize: 11 }}>dari kuota 4 slot</small>
          </b>
        </div>
        <div className="kc">
          <span className="sm" style={{ fontSize: 9 }}>
            TOTAL MENU
          </span>
          <b>
            {menu.length} <small style={{ fontSize: 11 }}>Tersimpan</small>
          </b>
        </div>
      </div>

      <div
        className="pn"
        style={{
          display: "flex",
          gap: 8,
          alignItems: "center",
          padding: 12,
          marginBottom: 16,
          flexWrap: "wrap",
        }}
      >
        <span
          className={`tab ${category < 0 ? "on" : ""}`}
          style={
            category < 0
              ? { background: "#1f1b18", color: "#fff" }
              : { background: "#ede8e2", color: "#1f1b18" }
          }
          onClick={() => setCategory(-1)}
        >
          SEMUA ({menu.length})
        </span>
        {CATEGORIES.map((c, i) => (
          <span
            key={c}
            className="tab"
            style={
              category === i
                ? { background: "#1f1b18", color: "#fff", fontWeight: 600 }
                : { background: "#ede8e2", color: "#1f1b18" }
            }
            onClick={() => setCategory(i)}
          >
            {c.toUpperCase()}
          </span>
        ))}
        <input
          id="q"
          style={{ maxWidth: 240, marginLeft: "auto" }}
          placeholder="Cari nama menu atau tag rasa…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div style={{ overflowX: "auto" }}>
        <table>
          <thead>
            <tr>
              <th>FOTO</th>
              <th>NAMA MENU</th>
              <th>TAG</th>
              <th>HARGA (RP)</th>
              <th>STATUS</th>
              <th>AKSI</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((m) => (
              <tr key={m.id}>
                <td>
                  <img src={IMAGES[m.i] ?? IMAGES.a} alt={m.n} />
                </td>
                <td>
                  <b>{m.n}</b>
                  <br />
                  <small>{CATEGORIES[m.c]}</small>
                </td>
                <td>
                  {m.t
                    .split(" ")
                    .filter(Boolean)
                    .map((tag) => (
                      <span key={tag} className="tg">
                        {tag}
                      </span>
                    ))}
                </td>
                <td>
                  <b>{rp(m.p)}</b>
                </td>
                <td>
                  <span
                    className={m.on ? "ak" : "ak x"}
                    style={{ cursor: "pointer" }}
                    onClick={() => handleToggleStatus(m.id)}
                  >
                    {m.on ? "● AKTIF" : "NONAKTIF"}
                  </span>
                </td>
                <td>
                  <Link href={`/admin/menu/edit/${m.id}`}>✎ Edit</Link> &nbsp;{" "}
                  <button
                    type="button"
                    style={{ cursor: "pointer" }}
                    onClick={() => handleDelete(m.id)}
                    aria-label={`Hapus ${m.n}`}
                  >
                    🗑
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p style={{ fontSize: 11, color: "#57534e", marginTop: 10 }}>
        Menampilkan {filtered.length} dari {menu.length} menu
      </p>
    </AdminPage>
  );
}
