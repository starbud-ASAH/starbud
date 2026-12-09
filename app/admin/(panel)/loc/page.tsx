"use client";

import { useEffect, useState } from "react";
import { AdminPage } from "@/components/admin/AdminShell";
import { useAdminToast } from "@/components/admin/toast";
import { saveSiteSettings, useSiteSettings } from "@/lib/storage";
import { waHref } from "@/lib/utils";

function toInstagramUrl(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "https://instagram.com/warkopstarbud";
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  return `https://instagram.com/${trimmed.replace(/^@/, "")}`;
}

export default function AdminLocPage() {
  const settings = useSiteSettings();
  const toast = useAdminToast();
  const [isSavingHours, setIsSavingHours] = useState(false);
  const [isSavingLocation, setIsSavingLocation] = useState(false);
  const [isSavingSocial, setIsSavingSocial] = useState(false);
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [mapsUrl, setMapsUrl] = useState("");
  const [instagram, setInstagram] = useState("");
  const [phone, setPhone] = useState("");
  const [openTime, setOpenTime] = useState("06:00");
  const [closeTime, setCloseTime] = useState("17:00");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setName(settings.g1 ?? "");
    setAddress(settings.l1 ?? "");
    setMapsUrl(settings.g7 ?? "");
    setInstagram(settings.g6 ?? "");
    setPhone(settings.l7 ?? "");
    const m = (settings.l4 ?? "").match(
      /(\d{1,2})[.:](\d{2}).*?(\d{1,2})[.:](\d{2})/,
    );
    if (m) {
      setOpenTime(`${m[1].padStart(2, "0")}:${m[2]}`);
      setCloseTime(`${m[3].padStart(2, "0")}:${m[4]}`);
    }
    setHydrated(true);
  }, [settings]);

  const handleSaveHours = async () => {
    setIsSavingHours(true);
    const [oh, om] = openTime.split(":");
    const [ch, cm] = closeTime.split(":");
    const l4v = `${oh}.${om} — ${ch}.${cm} WITA`;
    const saved = await saveSiteSettings({
      ...settings,
      l4: l4v,
      l5: l4v,
      l6: l4v,
      h4: l4v,
    });
    setIsSavingHours(false);
    if (!saved) {
      toast.error("Jam operasional gagal disimpan. Periksa koneksi lalu coba lagi.");
      return;
    }
    toast.success("Jam operasional berhasil disimpan.");
  };

  const handleSaveLocation = async () => {
    setIsSavingLocation(true);
    const saved = await saveSiteSettings({
      ...settings,
      g1: name.trim(),
      l1: address.trim(),
      h5: address.trim(),
      g7: mapsUrl.trim(),
    });
    setIsSavingLocation(false);
    if (!saved) {
      toast.error("Informasi lokasi gagal disimpan. Periksa koneksi lalu coba lagi.");
      return;
    }
    toast.success("Informasi lokasi berhasil disimpan.");
  };

  const handleSaveSocial = async () => {
    setIsSavingSocial(true);
    const saved = await saveSiteSettings({
      ...settings,
      g6: instagram.trim(),
      l7: phone.trim(),
    });
    setIsSavingSocial(false);
    if (!saved) {
      toast.error("Tautan sosial media gagal disimpan. Periksa koneksi lalu coba lagi.");
      return;
    }
    toast.success("Tautan sosial media berhasil disimpan.");
  };

  if (!hydrated) {
    return (
      <AdminPage
        className="loc-admin-page"
        title="Kelola Lokasi & Info"
        description="Memuat..."
      >
        <section className="pn loc-card">
          <p>Memuat data lokasi...</p>
        </section>
      </AdminPage>
    );
  }

  const instagramUrl = toInstagramUrl(instagram);
  const whatsappUrl = waHref(phone);
  const mapsHref = mapsUrl.trim() || "https://maps.google.com";

  return (
    <AdminPage
      className="loc-admin-page"
      title="Kelola Lokasi & Info"
      description="Atur lokasi, jam operasional, dan tautan sosial media."
    >
      <div className="loc-admin-layout">
        <div className="loc-admin-main-column">
          <section className="pn loc-card">
            <header className="loc-card-heading">
              <div>
                <h3>Informasi Lokasi</h3>
                <p>Nama kedai, alamat, dan tautan peta.</p>
              </div>
            </header>
            <div className="loc-field-grid">
              <div className="loc-field">
                <label htmlFor="loc-name">Nama Lokasi</label>
                <input
                  id="loc-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="loc-field is-wide">
                <label htmlFor="loc-address">Alamat</label>
                <input
                  id="loc-address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>
              <div className="loc-field is-wide">
                <label htmlFor="loc-maps">Link Google Maps</label>
                <input
                  id="loc-maps"
                  value={mapsUrl}
                  onChange={(e) => setMapsUrl(e.target.value)}
                  placeholder="https://maps.google.com/..."
                />
              </div>
            </div>
            <div className="loc-card-actions">
              <button
                type="button"
                className="btn d"
                disabled={isSavingLocation}
                onClick={handleSaveLocation}
              >
                {isSavingLocation ? "Menyimpan..." : "Simpan"}
              </button>
            </div>
          </section>

          <section className="pn loc-card">
            <header className="loc-card-heading">
              <div>
                <h3>Jam Operasional</h3>
                <p>Jadwal yang sama berlaku setiap hari.</p>
              </div>
            </header>
            <div className="loc-hours-list">
              <div className="loc-hours-row">
                <strong>Senin — Minggu</strong>
                <label className="loc-time-field">
                  <span>Jam buka</span>
                  <input
                    type="time"
                    value={openTime}
                    onChange={(e) => setOpenTime(e.target.value)}
                  />
                </label>
                <label className="loc-time-field">
                  <span>Jam tutup</span>
                  <input
                    type="time"
                    value={closeTime}
                    onChange={(e) => setCloseTime(e.target.value)}
                  />
                </label>
              </div>
            </div>
            <div className="loc-card-actions">
              <button
                type="button"
                className="btn d"
                disabled={isSavingHours}
                onClick={handleSaveHours}
              >
                {isSavingHours ? "Menyimpan..." : "Simpan"}
              </button>
            </div>
          </section>
        </div>

        <div className="loc-admin-side-column">
          <section className="pn loc-card">
            <header className="loc-card-heading">
              <div>
                <h3>Sosial Media</h3>
                <p>Tautan yang tampil di navigasi dan halaman publik.</p>
              </div>
            </header>
            <div className="loc-field-grid loc-field-grid-single">
              <div className="loc-field">
                <label htmlFor="loc-instagram">Instagram</label>
                <input
                  id="loc-instagram"
                  value={instagram}
                  onChange={(e) => setInstagram(e.target.value)}
                  placeholder="@warkopstarbud"
                />
                <small className="loc-field-hint">
                  Bisa berupa nama akun (@…) atau URL lengkap.
                </small>
              </div>
              <div className="loc-field">
                <label htmlFor="loc-phone">Nomor WhatsApp</label>
                <input
                  id="loc-phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+62 812-…"
                />
              </div>
            </div>
            <div className="loc-card-actions">
              <button
                type="button"
                className="btn d"
                disabled={isSavingSocial}
                onClick={handleSaveSocial}
              >
                {isSavingSocial ? "Menyimpan..." : "Simpan"}
              </button>
            </div>
          </section>

          <section className="pn loc-card">
            <header className="loc-card-heading">
              <div>
                <h3>Pratinjau Tautan</h3>
                <p>Pastikan tautan mengarah ke halaman yang benar.</p>
              </div>
            </header>
            <ul className="loc-link-list">
              <li className="loc-link-row">
                <span className="loc-link-label">Instagram</span>
                <span className="loc-link-value">{instagram || "Belum diatur"}</span>
                <a
                  className="loc-link-open"
                  href={instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  Buka
                </a>
              </li>
              <li className="loc-link-row">
                <span className="loc-link-label">WhatsApp</span>
                <span className="loc-link-value">{phone || "Belum diatur"}</span>
                <a
                  className="loc-link-open"
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  Buka
                </a>
              </li>
              <li className="loc-link-row">
                <span className="loc-link-label">Google Maps</span>
                <span className="loc-link-value">
                  {mapsUrl ? "Tautan tersimpan" : "Belum diatur"}
                </span>
                <a
                  className="loc-link-open"
                  href={mapsHref}
                  target="_blank"
                  rel="noreferrer"
                >
                  Buka
                </a>
              </li>
            </ul>
          </section>
        </div>
      </div>
    </AdminPage>
  );
}
