"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { AdminNotice } from "@/components/admin/ui";
import { setAdminSession, useAdminSession } from "@/lib/storage";

export default function AdminLoginPage() {
  const router = useRouter();
  const isLoggedIn = useAdminSession();
  const [email, setEmail] = useState("admin@warkopstarbud.com");
  const [password, setPassword] = useState("starbud123");
  const [error, setError] = useState("");

  useEffect(() => {
    if (isLoggedIn) router.replace("/admin/dash");
  }, [isLoggedIn, router]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (email === "admin@warkopstarbud.com" && password === "starbud123") {
      setAdminSession(true);
      router.push("/admin/dash");
    } else {
      setError("Surel atau kata sandi salah. Periksa kredensil lalu coba lagi.");
    }
  };

  return (
    <main className="lgn">
      <div>
        <div className="lgn-panel">
          <div className="lgn-brand">
            <BrandLogo size={48} alt="Warkop Starbud" />
            <span>Warkop Starbud</span>
          </div>
          <h2>Ruang kendali</h2>
          <p>Kelola konten yang tampil di website kedai.</p>
          <div className="pill">
            <i className="dot" aria-hidden="true" />
            Kedai beroperasi
          </div>

          <form onSubmit={handleSubmit}>
            <h3>Masuk admin</h3>
            <label htmlFor="adm-email">Surel</label>
            <input
              id="adm-email"
              name="email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
            <label htmlFor="adm-pass">Kata sandi</label>
            <input
              id="adm-pass"
              name="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            {error ? <AdminNotice tone="error">{error}</AdminNotice> : null}
            <button type="submit" className="am">
              Masuk
            </button>
          </form>
          <p className="lgn-help">
            Akun demo: admin@warkopstarbud.com / starbud123
          </p>
          <p className="lgn-help">
            Butuh akses? <Link href="/lokasi">Hubungi pemilik kedai</Link>
          </p>
        </div>
      </div>
    </main>
  );
}
