"use client";

import Link from "next/link";
import { useState } from "react";
import { AdminPage } from "@/components/admin/AdminShell";
import { getMenuImageSrc } from "@/lib/data";
import {
  saveMenuItems,
  useMenuCategories,
  useMenuItems,
} from "@/lib/storage";
import { rp } from "@/lib/utils";

export default function AdminMenuPage() {
  const menu = useMenuItems();
  const categories = useMenuCategories();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(-1);
  const [status, setStatus] = useState<"active" | "inactive" | "all">("active");
  const activeCount = menu.filter((m) => m.on).length;
  const inactiveCount = menu.length - activeCount;

  const normalizedQuery = search.toLowerCase();
  const statusFiltered = menu.filter(
    (m) => status === "all" || (status === "active" ? Boolean(m.on) : !m.on),
  );
  const filtered = statusFiltered.filter(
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
            {activeCount}{" "}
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
          SEMUA ({statusFiltered.length})
        </span>
        {categories.map((c, i) => (
          <span
            key={`${c}-${i}`}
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
        <span
          style={{
            marginLeft: 8,
            fontSize: 9,
            fontWeight: 700,
            color: "#57534e",
          }}
        >
          STATUS
        </span>
        <button
          type="button"
          className={`tab ${status === "active" ? "on" : ""}`}
          style={
            status === "active"
              ? { background: "#1f1b18", color: "#fff", fontWeight: 600 }
              : { background: "#ede8e2", color: "#1f1b18" }
          }
          aria-pressed={status === "active"}
          onClick={() => setStatus("active")}
        >
          AKTIF ({activeCount})
        </button>
        <button
          type="button"
          className={`tab ${status === "inactive" ? "on" : ""}`}
          style={
            status === "inactive"
              ? { background: "#1f1b18", color: "#fff", fontWeight: 600 }
              : { background: "#ede8e2", color: "#1f1b18" }
          }
          aria-pressed={status === "inactive"}
          onClick={() => setStatus("inactive")}
        >
          NONAKTIF ({inactiveCount})
        </button>
        <button
          type="button"
          className={`tab ${status === "all" ? "on" : ""}`}
          style={
            status === "all"
              ? { background: "#1f1b18", color: "#fff", fontWeight: 600 }
              : { background: "#ede8e2", color: "#1f1b18" }
          }
          aria-pressed={status === "all"}
          onClick={() => setStatus("all")}
        >
          SEMUA STATUS ({menu.length})
        </button>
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
                  <img src={getMenuImageSrc(m)} alt={m.n} />
                </td>
                <td>
                  <b>{m.n}</b>
                  <br />
                  <small>{categories[m.c] ?? "Tanpa kategori"}</small>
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
        Menampilkan {filtered.length} dari {statusFiltered.length} menu dalam
        filter ini
      </p>
    </AdminPage>
  );
}
