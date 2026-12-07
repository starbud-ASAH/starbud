"use client";

import { useEffect, useState } from "react";
import { AdminPage } from "@/components/admin/AdminShell";
import { AdminNotice } from "@/components/admin/ui";
import {
  addLocationFacility,
  loadLocationAdminData,
  removeLocationFacility,
  saveLocationFacilityName,
  saveLocationHours,
  saveLocationInfo,
  syncLocationFacilityNames,
  useSiteSettings,
  type LocationFacilityRecord,
  type LocationHoursRecord,
  type LocationInfoPatch,
} from "@/lib/storage";

const DAYS = [
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
  "Minggu",
] as const;

type LocationFieldKey = "name" | "address" | "landmark" | "coordinates" | "mapsUrl";
type LocationFields = Record<LocationFieldKey, string>;
type NoticeState = { message: string; error: boolean };

function parseTime(value: string | undefined, fallback: string): string {
  const match = value?.match(/(\d{1,2})[.:](\d{2})/);
  return match
    ? `${match[1].padStart(2, "0")}:${match[2]}`
    : fallback;
}

function getFallbackHours(settings: {
  l4?: string;
  l5?: string;
  l6?: string;
}): LocationHoursRecord[] {
  const ranges = [
    settings.l4,
    settings.l4,
    settings.l4,
    settings.l4,
    settings.l5,
    settings.l6,
    settings.l6,
  ];

  return ranges.map((range, hari) => {
    const times = Array.from(
      (range ?? "").matchAll(/(\d{1,2})[.:](\d{2})/g),
    );
    return {
      hari,
      buka: `${parseTime(times[0]?.[0], "06:00")}:00`,
      tutup: `${parseTime(times[1]?.[0], "17:00")}:00`,
      libur: false,
    };
  });
}

function completeHours(
  loaded: LocationHoursRecord[],
  fallback: LocationHoursRecord[],
): LocationHoursRecord[] {
  const byDay = new Map(loaded.map((hour) => [hour.hari, hour]));
  return DAYS.map((_, hari) => {
    const saved = byDay.get(hari);
    const defaultHour = fallback[hari];
    if (!saved) return defaultHour;
    return {
      ...saved,
      buka: saved.buka ? saved.buka.slice(0, 5) : defaultHour.buka.slice(0, 5),
      tutup: saved.tutup
        ? saved.tutup.slice(0, 5)
        : defaultHour.tutup.slice(0, 5),
    };
  });
}

function toFacilityDraft(
  facilities: LocationFacilityRecord[],
): Record<number, string> {
  return Object.fromEntries(
    facilities.map((facility) => [facility.id, facility.nama]),
  );
}

function LocationField({
  id,
  label,
  value,
  onChange,
  hint,
  type = "text",
  wide = false,
  readOnly = false,
}: {
  id: string;
  label: string;
  value: string;
  onChange?: (value: string) => void;
  hint?: string;
  type?: "text" | "url" | "tel";
  wide?: boolean;
  readOnly?: boolean;
}) {
  return (
    <div className={`loc-field${wide ? " is-wide" : ""}`}>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type={type}
        value={value}
        readOnly={readOnly}
        onChange={(event) => onChange?.(event.target.value)}
      />
      {hint ? <small>{hint}</small> : null}
    </div>
  );
}

function FacilityIcon({ name }: { name: string }) {
  const label = name.toLowerCase();
  let shape = <path d="M5 18V8l7-4 7 4v10M8 18v-5h8v5M3 20h18" />;

  if (label.includes("wifi")) {
    shape = (
      <>
        <path d="M3 8a14 14 0 0 1 18 0M6 11a9 9 0 0 1 12 0M9 14a4.5 4.5 0 0 1 6 0" />
        <circle cx="12" cy="18" r="1" />
      </>
    );
  } else if (label.includes("colok") || label.includes("listrik")) {
    shape = (
      <>
        <path d="M8 4v5M16 4v5M6 9h12v2a6 6 0 0 1-6 6v3M12 17v3" />
      </>
    );
  } else if (label.includes("ac") || label.includes("udara")) {
    shape = (
      <>
        <path d="M4 8h16M6 5v6M18 5v6M7 14l-2 2m4-1-2 3m10-4 2 2m-4-1 2 3" />
      </>
    );
  }

  return (
    <span className="loc-facility-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none">
        {shape}
      </svg>
    </span>
  );
}

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

export default function AdminLocPage() {
  const settings = useSiteSettings();
  const {
    l4,
    l5,
    l6,
    l8,
    g1,
    l1,
    l2,
    l3,
    g7,
    l7,
  } = settings;

  const [locationDraft, setLocationDraft] = useState<Partial<LocationFields>>({});
  const [phoneDraft, setPhoneDraft] = useState<string>();
  const [city, setCity] = useState("");
  const [province, setProvince] = useState("");
  const [contactTitle, setContactTitle] = useState("");
  const [contactDescription, setContactDescription] = useState("");
  const [locationNotice, setLocationNotice] = useState<NoticeState>();
  const [hoursNotice, setHoursNotice] = useState<NoticeState>();
  const [facilityNotice, setFacilityNotice] = useState<NoticeState>();
  const [contactNotice, setContactNotice] = useState<NoticeState>();
  const [isSavingLocation, setIsSavingLocation] = useState(false);
  const [isSavingHours, setIsSavingHours] = useState(false);
  const [isSavingContact, setIsSavingContact] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [hours, setHours] = useState<LocationHoursRecord[]>([]);
  const [hoursBaseline, setHoursBaseline] = useState<LocationHoursRecord[]>([]);
  const [facilities, setFacilities] = useState<LocationFacilityRecord[]>([]);
  const [facilityDraft, setFacilityDraft] = useState<Record<number, string>>({});
  const [newFacilityName, setNewFacilityName] = useState("");
  const [isAddingFacility, setIsAddingFacility] = useState(false);

  useEffect(() => {
    let active = true;

    void loadLocationAdminData()
      .then((data) => {
        if (!active) return;
        setLoadError("");
        const loadedHours = completeHours(
          data.hours,
          getFallbackHours({ l4, l5, l6 }),
        );
        const sharedHour =
          loadedHours.find((hour) => !hour.libur) ?? loadedHours[0];
        const nextHours = DAYS.map((_, hari) => ({
          hari,
          buka: sharedHour.buka,
          tutup: sharedHour.tutup,
          libur: false,
        }));
        setHours(nextHours);
        setHoursBaseline(nextHours);
        setFacilities(data.facilities);
        setFacilityDraft(toFacilityDraft(data.facilities));
      })
      .catch((error: unknown) => {
        if (active) {
          setLoadError(
            getErrorMessage(error, "Gagal memuat jam operasional dan fasilitas."),
          );
        }
      })
      .finally(() => {
        if (active) setIsLoadingData(false);
      });

    return () => {
      active = false;
    };
  }, [l4, l5, l6, l8]);

  const locationValues: LocationFields = {
    name: g1 ?? "",
    address: l1 ?? "",
    landmark: l2 ?? "",
    coordinates: l3 ?? "",
    mapsUrl: g7 ?? "",
  };
  const getLocationValue = (key: LocationFieldKey) =>
    locationDraft[key] ?? locationValues[key];
  const currentPhone = phoneDraft ?? l7 ?? "";
  const whatsappDigits = currentPhone.replace(/\D/g, "");
  const whatsappLink = whatsappDigits
    ? `https://wa.me/${whatsappDigits}`
    : "";

  const updateLocationField = (key: LocationFieldKey, value: string) => {
    setLocationDraft((previous) => ({ ...previous, [key]: value }));
  };

  const resetLocationDraft = () => {
    setLocationDraft({});
    setCity("");
    setProvince("");
    setLocationNotice(undefined);
  };

  const handleSaveLocation = async () => {
    const name = getLocationValue("name").trim();
    const address = getLocationValue("address").trim();
    if (!name || !address) {
      setLocationNotice({
        message: "Nama lokasi dan alamat lengkap wajib diisi.",
        error: true,
      });
      return;
    }

    const patch: LocationInfoPatch = {
      nama: name,
      alamat: address,
      patokan: getLocationValue("landmark"),
      mapsUrl: getLocationValue("mapsUrl"),
    };
    const coordinates = getLocationValue("coordinates").trim();
    if (coordinates) patch.koordinat = coordinates;

    setIsSavingLocation(true);
    setLocationNotice(undefined);
    try {
      await saveLocationInfo(patch);
      setLocationDraft({});
      setLocationNotice({
        message: "Informasi lokasi berhasil disimpan.",
        error: false,
      });
    } catch (error) {
      setLocationNotice({
        message: getErrorMessage(error, "Gagal menyimpan informasi lokasi."),
        error: true,
      });
    } finally {
      setIsSavingLocation(false);
    }
  };

  const updateSharedHours = (patch: Partial<LocationHoursRecord>) => {
    setHours((current) => {
      const currentHour = current[0] ?? getFallbackHours({ l4, l5, l6 })[0];
      return DAYS.map((_, hari) => ({
        hari,
        buka: patch.buka ?? currentHour.buka,
        tutup: patch.tutup ?? currentHour.tutup,
        libur: false,
      }));
    });
  };

  const handleSaveHours = async () => {
    const sharedHour = hours[0];
    if (
      hours.length !== DAYS.length ||
      !sharedHour?.buka ||
      !sharedHour.tutup ||
      hours.some(
        (hour) =>
          hour.buka !== sharedHour.buka ||
          hour.tutup !== sharedHour.tutup ||
          hour.libur,
      )
    ) {
      setHoursNotice({
        message: "Isi jam buka dan jam tutup.",
        error: true,
      });
      return;
    }

    setIsSavingHours(true);
    setHoursNotice(undefined);
    try {
      await saveLocationHours(hours);
      setHoursBaseline(hours);
      setHoursNotice({
        message: "Jam operasional berhasil disimpan.",
        error: false,
      });
    } catch (error) {
      setHoursNotice({
        message: getErrorMessage(error, "Gagal menyimpan jam operasional."),
        error: true,
      });
    } finally {
      setIsSavingHours(false);
    }
  };

  const handleSaveFacility = async (facility: LocationFacilityRecord) => {
    const name = (facilityDraft[facility.id] ?? facility.nama).trim();
    if (!name) {
      setFacilityNotice({ message: "Nama fasilitas tidak boleh kosong.", error: true });
      return;
    }
    if (
      facilities.some(
        (item) =>
          item.id !== facility.id &&
          item.nama.toLowerCase() === name.toLowerCase(),
      )
    ) {
      setFacilityNotice({
        message: "Nama fasilitas tersebut sudah digunakan.",
        error: true,
      });
      return;
    }

    try {
      await saveLocationFacilityName(facility.id, name);
      const updated = facilities.map((item) =>
        item.id === facility.id ? { ...item, nama: name } : item,
      );
      setFacilities(updated);
      setFacilityDraft(toFacilityDraft(updated));
      syncLocationFacilityNames(updated.map((item) => item.nama));
      setFacilityNotice({ message: "Nama fasilitas berhasil disimpan.", error: false });
    } catch (error) {
      setFacilityNotice({
        message: getErrorMessage(error, "Gagal menyimpan nama fasilitas."),
        error: true,
      });
    }
  };

  const handleAddFacility = async () => {
    const name = newFacilityName.trim();
    if (!name) {
      setFacilityNotice({ message: "Masukkan nama fasilitas.", error: true });
      return;
    }
    if (facilities.some((item) => item.nama.toLowerCase() === name.toLowerCase())) {
      setFacilityNotice({
        message: "Nama fasilitas tersebut sudah digunakan.",
        error: true,
      });
      return;
    }

    setIsAddingFacility(true);
    setFacilityNotice(undefined);
    try {
      const added = await addLocationFacility(name);
      const updated = [...facilities, added];
      setFacilities(updated);
      setFacilityDraft(toFacilityDraft(updated));
      syncLocationFacilityNames(updated.map((item) => item.nama));
      setNewFacilityName("");
      setFacilityNotice({ message: "Fasilitas berhasil ditambahkan.", error: false });
    } catch (error) {
      setFacilityNotice({
        message: getErrorMessage(error, "Gagal menambahkan fasilitas."),
        error: true,
      });
    } finally {
      setIsAddingFacility(false);
    }
  };

  const handleRemoveFacility = async (facility: LocationFacilityRecord) => {
    if (!window.confirm(`Hapus fasilitas "${facility.nama}"?`)) return;
    setFacilityNotice(undefined);
    try {
      await removeLocationFacility(facility.id);
      const remaining = facilities.filter((item) => item.id !== facility.id);
      const updated =
        facility.id < 0
          ? remaining.map((item, index) => ({ ...item, id: -(index + 1) }))
          : remaining;
      setFacilities(updated);
      setFacilityDraft(toFacilityDraft(updated));
      syncLocationFacilityNames(updated.map((item) => item.nama));
      setFacilityNotice({ message: "Fasilitas berhasil dihapus.", error: false });
    } catch (error) {
      setFacilityNotice({
        message: getErrorMessage(error, "Gagal menghapus fasilitas."),
        error: true,
      });
    }
  };

  const handleSaveContact = async () => {
    setIsSavingContact(true);
    setContactNotice(undefined);
    try {
      await saveLocationInfo({ whatsapp: currentPhone });
      setPhoneDraft(undefined);
      setContactNotice({
        message: "Nomor WhatsApp berhasil disimpan.",
        error: false,
      });
    } catch (error) {
      setContactNotice({
        message: getErrorMessage(error, "Gagal menyimpan nomor WhatsApp."),
        error: true,
      });
    } finally {
      setIsSavingContact(false);
    }
  };

  return (
    <AdminPage
      className="loc-admin-page"
      title="Kelola Lokasi & Info"
      description="Atur informasi lokasi, jam operasional, fasilitas, dan kontak kedai."
    >
      <div className="loc-admin-layout">
        <div className="loc-admin-main-column">
          <section className="pn loc-card">
            <header className="loc-card-heading">
              <div>
                <h3>Informasi Lokasi &amp; Peta Interaktif</h3>
                <p>Informasi alamat dan titik lokasi yang ditampilkan kepada pengunjung.</p>
              </div>
            </header>
            <div className="loc-field-grid">
              <LocationField
                id="loc-name"
                label="Nama Lokasi"
                value={getLocationValue("name")}
                onChange={(value) => updateLocationField("name", value)}
                hint="Menggunakan kolom nama kedai yang juga dipakai sebagai identitas brand."
              />
              <LocationField
                id="loc-city"
                label="Kota"
                value={city}
                onChange={setCity}
                hint="Belum tersedia kolom penyimpanan khusus; UI saja."
              />
              <LocationField
                id="loc-province"
                label="Provinsi"
                value={province}
                onChange={setProvince}
                hint="Belum tersedia kolom penyimpanan khusus; UI saja."
              />
              <LocationField
                id="loc-coordinates"
                label="Koordinat GPS"
                value={getLocationValue("coordinates")}
                onChange={(value) => updateLocationField("coordinates", value)}
                hint="Format latitude, longitude. Contoh: -6.2088, 106.8456"
              />
              <LocationField
                id="loc-address"
                label="Alamat Lengkap"
                value={getLocationValue("address")}
                onChange={(value) => updateLocationField("address", value)}
                wide
              />
              <LocationField
                id="loc-landmark"
                label="Patokan & Arah"
                value={getLocationValue("landmark")}
                onChange={(value) => updateLocationField("landmark", value)}
                wide
              />
              <LocationField
                id="loc-maps-url"
                label="Link Google Maps"
                type="url"
                value={getLocationValue("mapsUrl")}
                onChange={(value) => updateLocationField("mapsUrl", value)}
                hint="Penyimpanan yang tersedia menerima URL, bukan kode iframe."
                wide
              />
            </div>
            {locationNotice ? (
              <AdminNotice tone={locationNotice.error ? "error" : "success"}>
                {locationNotice.message}
              </AdminNotice>
            ) : null}
            <div className="loc-card-actions">
              <button
                type="button"
                className="btn o"
                disabled={isSavingLocation}
                onClick={resetLocationDraft}
              >
                Batal
              </button>
              <button
                type="button"
                className="btn d"
                disabled={isSavingLocation}
                onClick={() => void handleSaveLocation()}
              >
                {isSavingLocation ? "Menyimpan..." : "Simpan Perubahan"}
              </button>
            </div>
          </section>

          <section className="pn loc-card">
            <header className="loc-card-heading">
              <div>
                <h3>Jam Operasional</h3>
                <p>Jadwal yang sama berlaku setiap hari, Senin sampai Minggu.</p>
              </div>
            </header>
            {loadError ? <AdminNotice tone="error">{loadError}</AdminNotice> : null}
            <div className="loc-hours-list">
              <div className="loc-hours-row">
                <strong>Senin — Minggu</strong>
                <label className="loc-time-field">
                  <span>Jam buka</span>
                  <input
                    type="time"
                    value={hours[0]?.buka ?? "06:00"}
                    disabled={isLoadingData}
                    onChange={(event) =>
                      updateSharedHours({ buka: event.target.value })
                    }
                  />
                </label>
                <label className="loc-time-field">
                  <span>Jam tutup</span>
                  <input
                    type="time"
                    value={hours[0]?.tutup ?? "17:00"}
                    disabled={isLoadingData}
                    onChange={(event) =>
                      updateSharedHours({ tutup: event.target.value })
                    }
                  />
                </label>
              </div>
            </div>
            {hoursNotice ? (
              <AdminNotice tone={hoursNotice.error ? "error" : "success"}>
                {hoursNotice.message}
              </AdminNotice>
            ) : null}
            <div className="loc-card-actions">
              <button
                type="button"
                className="btn o"
                disabled={isSavingHours || isLoadingData}
                onClick={() => {
                  setHours(hoursBaseline);
                  setHoursNotice(undefined);
                }}
              >
                Batal
              </button>
              <button
                type="button"
                className="btn d"
                disabled={isSavingHours || isLoadingData || Boolean(loadError)}
                onClick={() => void handleSaveHours()}
              >
                {isSavingHours ? "Menyimpan..." : "Simpan Jam Operasional"}
              </button>
            </div>
          </section>

          <section className="pn loc-card">
            <header className="loc-card-heading">
              <div>
                <h3>Fasilitas Kenyamanan Pengunjung</h3>
                <p>Atur fasilitas yang ditampilkan pada halaman Lokasi &amp; Info website.</p>
              </div>
            </header>
            {loadError ? <AdminNotice tone="error">{loadError}</AdminNotice> : null}
            <div className="loc-facility-list">
              {facilities.map((facility) => {
                const draft = facilityDraft[facility.id] ?? facility.nama;
                const isChanged = draft.trim() !== facility.nama;
                return (
                  <div className="loc-facility-row" key={facility.id}>
                    <FacilityIcon name={facility.nama} />
                    <input
                      aria-label={`Nama fasilitas ${facility.nama}`}
                      value={draft}
                      disabled={isLoadingData || Boolean(loadError)}
                      onChange={(event) =>
                        setFacilityDraft((current) => ({
                          ...current,
                          [facility.id]: event.target.value,
                        }))
                      }
                    />
                    {isChanged ? (
                      <button
                        type="button"
                        className="loc-icon-button loc-save-facility"
                        aria-label={`Simpan ${facility.nama}`}
                        disabled={isLoadingData}
                        onClick={() => void handleSaveFacility(facility)}
                      >
                        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                          <path d="m5 12 4 4L19 6" />
                        </svg>
                      </button>
                    ) : null}
                    <button
                      type="button"
                      className="loc-icon-button loc-delete-facility"
                      aria-label={`Hapus ${facility.nama}`}
                      disabled={isLoadingData || Boolean(loadError)}
                      onClick={() => void handleRemoveFacility(facility)}
                    >
                      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <path d="M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3" />
                      </svg>
                    </button>
                  </div>
                );
              })}
              {!isLoadingData && !loadError && facilities.length === 0 ? (
                <p className="loc-empty-state">Belum ada fasilitas tersimpan.</p>
              ) : null}
            </div>
            {facilities.some(
              (facility) =>
                (facilityDraft[facility.id] ?? facility.nama).trim() !==
                facility.nama,
            ) ? (
              <div className="loc-facility-draft-actions">
                <button
                  type="button"
                  className="btn o"
                  onClick={() => setFacilityDraft(toFacilityDraft(facilities))}
                >
                  Batal perubahan nama
                </button>
              </div>
            ) : null}
            {facilityNotice ? (
              <AdminNotice tone={facilityNotice.error ? "error" : "success"}>
                {facilityNotice.message}
              </AdminNotice>
            ) : null}
            <div className="loc-add-facility">
              {isAddingFacility ? (
                <>
                  <input
                    aria-label="Nama fasilitas baru"
                    placeholder="Nama fasilitas baru"
                    value={newFacilityName}
                    onChange={(event) => setNewFacilityName(event.target.value)}
                  />
                  <button
                    type="button"
                    className="btn d"
                    disabled={isLoadingData}
                    onClick={() => void handleAddFacility()}
                  >
                    Tambah
                  </button>
                  <button
                    type="button"
                    className="btn o"
                    onClick={() => {
                      setIsAddingFacility(false);
                      setNewFacilityName("");
                    }}
                  >
                    Batal
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="loc-add-button"
                  disabled={isLoadingData || Boolean(loadError)}
                  onClick={() => setIsAddingFacility(true)}
                >
                  <span aria-hidden="true">+</span>
                  Tambah Fasilitas
                </button>
              )}
            </div>
          </section>
        </div>

        <aside className="loc-admin-side-column">
          <section className="pn loc-card loc-contact-card">
            <header className="loc-card-heading">
              <div>
                <h3>Kontak &amp; Reservasi</h3>
                <p>Tanya &amp; reservasi pengunjung via WhatsApp.</p>
              </div>
            </header>
            <div className="loc-field-grid loc-contact-fields">
              <LocationField
                id="contact-title"
                label="Judul"
                value={contactTitle}
                onChange={setContactTitle}
                hint="UI saja; belum ada kolom penyimpanan khusus."
              />
              <div className="loc-field is-wide">
                <label htmlFor="contact-description">Deskripsi</label>
                <textarea
                  id="contact-description"
                  rows={3}
                  value={contactDescription}
                  onChange={(event) => setContactDescription(event.target.value)}
                />
                <small>UI saja; belum ada kolom penyimpanan khusus.</small>
              </div>
              <LocationField
                id="contact-phone"
                label="Nomor WhatsApp Owner"
                type="tel"
                value={currentPhone}
                onChange={setPhoneDraft}
                hint="Nomor tersimpan pada kolom WhatsApp yang sudah tersedia."
              />
              <LocationField
                id="contact-link"
                label="WhatsApp Link"
                type="url"
                value={whatsappLink}
                readOnly
                hint="Dibuat otomatis dari nomor di atas."
              />
            </div>
            {contactNotice ? (
              <AdminNotice tone={contactNotice.error ? "error" : "success"}>
                {contactNotice.message}
              </AdminNotice>
            ) : null}
            <div className="loc-card-actions">
              <button
                type="button"
                className="btn o"
                disabled={isSavingContact}
                onClick={() => {
                  setPhoneDraft(undefined);
                  setContactTitle("");
                  setContactDescription("");
                  setContactNotice(undefined);
                }}
              >
                Batal
              </button>
              <button
                type="button"
                className="btn d"
                disabled={isSavingContact}
                onClick={() => void handleSaveContact()}
              >
                {isSavingContact ? "Menyimpan..." : "Simpan Perubahan"}
              </button>
            </div>
          </section>
          <AdminNotice>
            Kota, provinsi, judul, dan deskripsi reservasi belum memiliki kolom penyimpanan di sistem saat ini. Perubahan pada field tersebut hanya berlaku selama halaman dibuka.
          </AdminNotice>
        </aside>
      </div>
    </AdminPage>
  );
}
