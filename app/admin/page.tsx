"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { AdminNotice } from "@/components/admin/ui";
import { apiLogin, ApiRequestError, apiMe } from "@/lib/api/client";
import { setAdminSession, useAdminSession } from "@/lib/storage";

export default function AdminLoginPage() {
  const router = useRouter();
  const isLoggedIn = useAdminSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await apiMe();
        if (!cancelled) {
          setAdminSession(true);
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

  useEffect(() => {
    if (!checking && isLoggedIn) router.replace("/admin/dash");
  }, [checking, isLoggedIn, router]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await apiLogin(email.trim(), password);
      setAdminSession(true);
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
            <label htmlFor="adm-email">Surel</label>
            <input
              id="adm-email"
              name="email"
              type="email"
              autoComplete="username"
              placeholder="nama@contoh.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              disabled={submitting}
              required
            />
            <label htmlFor="adm-pass">Kata sandi</label>
            <input
              id="adm-pass"
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder="Kata sandi"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled={submitting}
              required
            />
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
