"use client";

import Link from "next/link";
import { useState } from "react";
import { AdminPage } from "@/components/admin/AdminShell";
import { useAdminToast } from "@/components/admin/toast";
import { DEFAULT_SITE_SETTINGS } from "@/lib/data";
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

function parseOperatingHours(value: string) {
  const match = value.match(/(\d{1,2})[.:](\d{2}).*?(\d{1,2})[.:](\d{2})/);
  if (!match) return { openTime: "06:00", closeTime: "17:00" };
  return {
    openTime: `${match[1].padStart(2, "0")}:${match[2]}`,
    closeTime: `${match[3].padStart(2, "0")}:${match[4]}`,
  };
}

export default function AdminLocPage() {
  const settings = useSiteSettings();
  const toast = useAdminToast();
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isSavingHours, setIsSavingHours] = useState(false);
  const [isSavingLocation, setIsSavingLocation] = useState(false);
  const [isSavingSocial, setIsSavingSocial] = useState(false);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [openTimeDraft, setOpenTimeDraft] = useState<string | null>(null);
  const [closeTimeDraft, setCloseTimeDraft] = useState<string | null>(null);

  const getValue = (key: string) =>
    draft[key] ?? settings[key] ?? DEFAULT_SITE_SETTINGS[key] ?? "";
  const updateDraft = (key: string, value: string) =>
    setDraft((current) => ({ ...current, [key]: value }));
  const clearDraft = (keys: string[]) =>
    setDraft((current) => {
      const next = { ...current };
      keys.forEach((key) => delete next[key]);
      return next;
    });
  const brandName = getValue("g1");
  const tagline = getValue("g2");
  const statusBadge = getValue("g3");
  const footerQuote = getValue("g4");
  const footerDescription = getValue("g5");
  const address = getValue("l1");
  const mapsUrl = getValue("g7");
  const instagram = getValue("g6");
  const phone = getValue("l7");
  const parsedHours = parseOperatingHours(getValue("l4"));
  const openTime = openTimeDraft ?? parsedHours.openTime;
  const closeTime = closeTimeDraft ?? parsedHours.closeTime;
  const isSaving =
    isSavingProfile || isSavingHours || isSavingLocation || isSavingSocial;

  const handleSaveProfile = async () => {
    if (isSaving) return;
    setIsSavingProfile(true);
    const saved = await saveSiteSettings({
      ...settings,
      g1: brandName.trim(),
      g2: tagline.trim(),
      g3: statusBadge.trim(),
      g4: footerQuote.trim(),
      g5: footerDescription.trim(),
    });
    setIsSavingProfile(false);
    if (!saved) {
      toast.error("Identitas dan konten footer gagal disimpan. Periksa koneksi lalu coba lagi.");
      return;
    }
    clearDraft(["g1", "g2", "g3", "g4", "g5"]);
    toast.success("Identitas dan konten footer berhasil disimpan.");
  };

  const handleSaveHours = async () => {
    if (isSaving) return;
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
    setOpenTimeDraft(null);
    setCloseTimeDraft(null);
    toast.success("Jam operasional berhasil disimpan.");
  };

  const handleSaveLocation = async () => {
    if (isSaving) return;
    setIsSavingLocation(true);
    const saved = await saveSiteSettings({
      ...settings,
      l1: address.trim(),
      h5: address.trim(),
      g7: mapsUrl.trim(),
    });
    setIsSavingLocation(false);
    if (!saved) {
      toast.error("Informasi lokasi gagal disimpan. Periksa koneksi lalu coba lagi.");
      return;
    }
    clearDraft(["l1", "g7"]);
    toast.success("Informasi lokasi berhasil disimpan.");
  };

  const handleSaveSocial = async () => {
    if (isSaving) return;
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
    clearDraft(["g6", "l7"]);
    toast.success("Tautan sosial media berhasil disimpan.");
  };

  const instagramUrl = toInstagramUrl(instagram);
  const whatsappUrl = waHref(phone);
  const mapsHref = mapsUrl.trim() || "https://maps.google.com";

  return (
    <AdminPage
      className="loc-admin-page"
      title="Info Website"
      description="Kelola identitas, informasi lokasi, kontak, dan konten footer."
      action={
        <Link className="btn o" href="/" target="_blank" rel="noreferrer">
          Tinjau Website
        </Link>
      }
    >
      <div className="loc-admin-layout">
        <div className="loc-admin-main-column">
          <section className="pn loc-card">
            <header className="loc-card-heading">
              <div>
                <h3>Identitas Website &amp; Footer</h3>
                <p>Nama brand, tagline, status navigasi, dan teks footer.</p>
              </div>
            </header>
            <div className="loc-field-grid">
              <div className="loc-field">
                <label htmlFor="site-brand-name">Nama Brand / Kedai</label>
                <input
                  id="site-brand-name"
                  value={brandName}
                  disabled={isSaving}
                  onChange={(e) => updateDraft("g1", e.target.value)}
                />
              </div>
              <div className="loc-field">
                <label htmlFor="site-tagline">Tagline</label>
                <input
                  id="site-tagline"
                  value={tagline}
                  disabled={isSaving}
                  onChange={(e) => updateDraft("g2", e.target.value)}
                />
              </div>
              <div className="loc-field is-wide">
                <label htmlFor="site-status-badge">Status Badge Operasional</label>
                <input
                  id="site-status-badge"
                  value={statusBadge}
                  disabled={isSaving}
                  onChange={(e) => updateDraft("g3", e.target.value)}
                />
                <small className="loc-field-hint">
                  Contoh: Buka Sekarang · Sampai 17.00.
                </small>
              </div>
              <div className="loc-field">
                <label htmlFor="site-footer-quote">Kutipan Footer</label>
                <input
                  id="site-footer-quote"
                  value={footerQuote}
                  disabled={isSaving}
                  onChange={(e) => updateDraft("g4", e.target.value)}
                />
              </div>
              <div className="loc-field is-wide">
                <label htmlFor="site-footer-description">Deskripsi Footer</label>
                <textarea
                  id="site-footer-description"
                  rows={4}
                  value={footerDescription}
                  disabled={isSaving}
                  onChange={(e) => updateDraft("g5", e.target.value)}
                />
              </div>
            </div>
            <div className="loc-card-actions">
              <button
                type="button"
                className="btn d"
                disabled={isSaving}
                onClick={handleSaveProfile}
              >
                {isSavingProfile ? "Menyimpan..." : "Simpan identitas & footer"}
              </button>
            </div>
          </section>

          <section className="pn loc-card">
            <header className="loc-card-heading">
              <div>
                <h3>Informasi Lokasi</h3>
                <p>Alamat dan tautan peta kedai.</p>
              </div>
            </header>
            <div className="loc-field-grid">
              <div className="loc-field is-wide">
                <label htmlFor="loc-address">Alamat</label>
                <input
                  id="loc-address"
                  value={address}
                  disabled={isSaving}
                  onChange={(e) => updateDraft("l1", e.target.value)}
                />
              </div>
              <div className="loc-field is-wide">
                <label htmlFor="loc-maps">Link Google Maps</label>
                <input
                  id="loc-maps"
                  value={mapsUrl}
                  disabled={isSaving}
                  onChange={(e) => updateDraft("g7", e.target.value)}
                  placeholder="https://maps.google.com/..."
                />
              </div>
            </div>
            <div className="loc-card-actions">
              <button
                type="button"
                className="btn d"
                disabled={isSaving}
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
                    disabled={isSaving}
                    onChange={(e) => setOpenTimeDraft(e.target.value)}
                  />
                </label>
                <label className="loc-time-field">
                  <span>Jam tutup</span>
                  <input
                    type="time"
                    value={closeTime}
                    disabled={isSaving}
                    onChange={(e) => setCloseTimeDraft(e.target.value)}
                  />
                </label>
              </div>
            </div>
            <div className="loc-card-actions">
              <button
                type="button"
                className="btn d"
                disabled={isSaving}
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
                  disabled={isSaving}
                  onChange={(e) => updateDraft("g6", e.target.value)}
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
                  disabled={isSaving}
                  onChange={(e) => updateDraft("l7", e.target.value)}
                  placeholder="+62 812-…"
                />
              </div>
            </div>
            <div className="loc-card-actions">
              <button
                type="button"
                className="btn d"
                disabled={isSaving}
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
