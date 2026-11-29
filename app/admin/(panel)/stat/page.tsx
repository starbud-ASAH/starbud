"use client";

import { useState } from "react";
import { AdminPage } from "@/components/admin/AdminShell";
import { DEFAULT_SALES, type SalesRow } from "@/lib/data";
import { rp } from "@/lib/utils";

function aggregateSales(rows: SalesRow[]) {
  const map: Record<string, { q: number; s: number }> = {};
  for (const r of rows) {
    if (!map[r.n]) map[r.n] = { q: 0, s: 0 };
    map[r.n].q += r.q;
    map[r.n].s += r.s;
  }
  const sorted = Object.entries(map).sort((a, b) => b[1].s - a[1].s);
  const totalQty = sorted.reduce((acc, [, v]) => acc + v.q, 0);
  const totalRev = sorted.reduce((acc, [, v]) => acc + v.s, 0);
  const topRev = sorted[0]?.[1].s || 1;
  return { sorted, totalQty, totalRev, topRev, rowCount: rows.length };
}

export default function AdminStatPage() {
  const [rows, setRows] = useState<SalesRow[]>(DEFAULT_SALES);
  const [status, setStatus] = useState("Data contoh bulan November 2026.");

  const parseCsvBlob = (file: Blob, fileName: string) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result ?? "").trim();
        const lines = text.split(/\r?\n/).slice(1);
        const parsed: SalesRow[] = lines.map((line) => {
          const cols = line.split(",");
          if (
            cols.length < 4 ||
            Number.isNaN(Number(cols[2])) ||
            Number.isNaN(Number(cols[3]))
          ) {
            throw new Error("Invalid CSV row");
          }
          return { n: cols[1], q: Number(cols[2]), s: Number(cols[3]) };
        });
        if (!parsed.length) throw new Error("Empty CSV");
        setRows(parsed);
        setStatus(`✓ ${fileName} — ${parsed.length} baris transaksi terverifikasi`);
      } catch {
        setStatus(
          "⚠ Format CSV rusak (E11). Gunakan kolom: tanggal,id_menu,qty,subtotal,metode",
        );
      }
    };
    reader.readAsText(file);
  };

  const { sorted, totalQty, totalRev, topRev, rowCount } = aggregateSales(rows);

  return (
    <AdminPage title="Analisis Produk & Dinamika Penjualan">
      <p style={{ color: "#57534e" }}>
        Evaluasi performa racikan warkop dari rekapitulasi data kasir.
      </p>

      <div className="pn" style={{ margin: "16px 0" }}>
        <b>Unggah Berkas Transaksi Kasir POS</b>
        <p style={{ fontSize: 11, color: "#57534e", margin: "4px 0 10px" }}>
          Format kolom: tanggal,id_menu,qty,subtotal,metode. Diproses langsung di
          peramban tanpa mengunggah data ke server.
        </p>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <input
            type="file"
            accept=".csv"
            style={{ maxWidth: 300 }}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) parseCsvBlob(file, file.name);
            }}
          />
          <a
            className="btn d"
            href="data:text/csv,tanggal,id_menu,qty,subtotal,metode%0A2026-11-01,Kopi Hitam Original,2,10000,tunai"
            download="template.csv"
          >
            Unduh Template CSV
          </a>
          <button
            type="button"
            className="btn o"
            onClick={() =>
              parseCsvBlob(
                new Blob(["x,y\nrusak"], { type: "text/csv" }),
                "simulasi.csv",
              )
            }
          >
            Simulasi File Rusak (E11)
          </button>
        </div>
        <p id="cs" style={{ fontSize: 11, marginTop: 8 }}>
          {status}
        </p>
      </div>

      <div className="k4">
        <div className="kc">
          <span className="sm" style={{ fontSize: 9 }}>
            TOTAL TERJUAL
          </span>
          <b>{totalQty.toLocaleString("id-ID")}</b>
          cangkir
        </div>
        <div className="kc">
          <span className="sm" style={{ fontSize: 9 }}>
            MENU TERLARIS
          </span>
          <b style={{ fontSize: 24 }}>{sorted[0]?.[0] ?? "-"}</b>
          {sorted[0]?.[1].q ?? 0} pesanan
        </div>
        <div className="kc">
          <span className="sm" style={{ fontSize: 9 }}>
            TOTAL OMZET
          </span>
          <b style={{ fontSize: 28 }}>{rp(totalRev)}</b>
        </div>
        <div className="kc">
          <span className="sm" style={{ fontSize: 9 }}>
            RATA-RATA / PESANAN
          </span>
          <b style={{ fontSize: 28 }}>
            {rp(Math.round(totalRev / Math.max(rowCount, 1)))}
          </b>
        </div>
      </div>

      <div style={{ overflowX: "auto" }}>
        <table>
          <thead>
            <tr>
              <th>MENU</th>
              <th>QTY</th>
              <th>OMZET</th>
              <th>PORSI</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map(([name, val]) => (
              <tr key={name}>
                <td>
                  <b>{name}</b>
                </td>
                <td>{val.q}</td>
                <td>{rp(val.s)}</td>
                <td>
                  <div
                    style={{
                      background: "#1f9d6e",
                      height: 8,
                      borderRadius: 4,
                      width: `${Math.round((val.s / topRev) * 100)}%`,
                    }}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminPage>
  );
}
