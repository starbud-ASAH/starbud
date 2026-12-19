"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { useAdminToast } from "@/components/admin/toast";
import { AdminNotice } from "@/components/admin/ui";
import { apiLogin, ApiRequestError, apiMe } from "@/lib/api/client";
import { hasAdminSessionHint, setAdminSession } from "@/lib/storage";

export default function AdminLoginPage() {
  const router = useRouter();
  const toast = useAdminToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    if (!hasAdminSessionHint()) {
      setAdminSession(false);
      queueMicrotask(() => {
        if (!cancelled) setChecking(false);
      });
      return () => {
        cancelled = true;
      };
    }
    (async () => {
      try {
        const { sessionExpiresAt } = await apiMe();
        if (!cancelled) {
          setAdminSession(true, sessionExpiresAt);
          router.replace("/admin/dash");
          return;
        }
      } catch {
        setAdminSession(false);
      } finally {
        if (!cancelled) setChecking(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [router]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const { sessionExpiresAt } = await apiLogin(email.trim(), password);
      setAdminSession(true, sessionExpiresAt);
      toast.success("Berhasil masuk. Selamat datang di panel admin.");
      router.push("/admin/dash");
    } catch (e) {
      setAdminSession(false);
      if (e instanceof ApiRequestError) {
        if (e.code === "NETWORK_ERROR") {
          setError("Tidak bisa terhubung ke server API. Pastikan backend berjalan.");
        } else {
          setError(e.message);
        }
      } else {
        setError("Gagal masuk. Coba lagi.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (checking) {
    return (
      <main className="lgn">
        <div className="lgn-panel" role="status" aria-live="polite">
          Memeriksa sesi…
        </div>
      </main>
    );
  }

  return (
    <main className="lgn">
      <div>
        <div className="lgn-panel">
          <div className="lgn-brand">
            <BrandLogo size={40} alt="" />
            <span>Warkop Starbud</span>
          </div>
          <h2>Masuk pengelola</h2>
          <p>Kelola konten website dari satu tempat.</p>

          <form onSubmit={handleSubmit} noValidate>
            <h3>Akun admin</h3>
            <label htmlFor="adm-email">Email</label>
            <input
              id="adm-email"
              name="email"
              type="email"
              autoComplete="username"
              placeholder="email@gmail.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              disabled={submitting}
              required
            />
            <label htmlFor="adm-pass">Kata sandi</label>
            <div className="lgn-password">
              <input
                id="adm-pass"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Kata sandi"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                disabled={submitting}
                required
              />
              <button
                type="button"
                className="lgn-password-toggle"
                aria-label={
                  showPassword
                    ? "Sembunyikan kata sandi"
                    : "Tampilkan kata sandi"
                }
                aria-controls="adm-pass"
                aria-pressed={showPassword}
                title={
                  showPassword
                    ? "Sembunyikan kata sandi"
                    : "Tampilkan kata sandi"
                }
                onClick={() => setShowPassword((visible) => !visible)}
                disabled={submitting}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  {showPassword ? (
                    <>
                      <path d="m3 3 18 18" />
                      <path d="M10.6 6.2A9.9 9.9 0 0 1 12 6c6.1 0 9.5 6 9.5 6a17.8 17.8 0 0 1-3.1 3.7" />
                      <path d="M6.4 6.4C4 8 2.5 12 2.5 12s3.4 6 9.5 6a10 10 0 0 0 4.2-.9" />
                      <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
                    </>
                  ) : (
                    <>
                      <path d="M2.5 12s3.4-6 9.5-6 9.5 6 9.5 6-3.4 6-9.5 6-9.5-6-9.5-6Z" />
                      <circle cx="12" cy="12" r="2.7" />
                    </>
                  )}
                </svg>
              </button>
            </div>
            {error ? <AdminNotice tone="error">{error}</AdminNotice> : null}
            <button type="submit" className="am" disabled={submitting}>
              {submitting ? "Memproses…" : "Masuk"}
            </button>
          </form>
          <p className="lgn-help">
            <Link href="/">← Kembali ke situs</Link>
          </p>
        </div>
      </div>
    </main>
  );
}
