"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { FiArrowDown, FiArrowUp, FiCheck, FiExternalLink, FiLogOut, FiPlus, FiTrash2 } from "react-icons/fi";
import BrandLockup from "../BrandLockup";
import { changePassword, type PasswordState } from "./actions";
import styles from "./OwnerDashboard.module.css";

export type OwnerLinkDraft = { id: number; title: string; url: string; enabled: boolean };

type SaveState = { status: "idle" | "saving" | "saved" | "error"; message: string };

export default function OwnerDashboard({
  slug,
  email,
  initialName,
  initialBio,
  initialLinks,
}: {
  slug: string;
  email: string;
  initialName: string;
  initialBio: string;
  initialLinks: OwnerLinkDraft[];
}) {
  const [name, setName] = useState(initialName);
  const [bio, setBio] = useState(initialBio);
  const [links, setLinks] = useState(initialLinks);
  const [save, setSave] = useState<SaveState>({ status: "idle", message: "" });
  const [passwordState, passwordAction, passwordPending] = useActionState<PasswordState, FormData>(
    changePassword,
    { status: "idle", message: "" },
  );

  const changed = () => setSave((state) => (state.status === "saving" ? state : { status: "idle", message: "" }));
  const updateLink = (id: number, patch: Partial<OwnerLinkDraft>) => {
    setLinks((list) => list.map((link) => (link.id === id ? { ...link, ...patch } : link)));
    changed();
  };
  const move = (index: number, step: -1 | 1) => {
    setLinks((list) => {
      const next = [...list];
      const target = index + step;
      if (target < 0 || target >= next.length) return list;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
    changed();
  };
  const remove = (link: OwnerLinkDraft) => {
    if (!window.confirm(`Hapus tautan "${link.title || "tanpa judul"}"?`)) return;
    setLinks((list) => list.filter((item) => item.id !== link.id));
    changed();
  };
  const add = () => {
    const id = Date.now();
    setLinks((list) => [...list, { id, title: "", url: "", enabled: true }]);
    changed();
    window.setTimeout(() => document.getElementById(`title-${id}`)?.focus(), 0);
  };

  async function saveProfile() {
    setSave({ status: "saving", message: "Menyimpan…" });
    try {
      const response = await fetch("/api/profile", {
        method: "POST",
        headers: { "content-type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ publicId: slug, edit: { name, bio, links } }),
      });
      if (response.status === 401) {
        window.location.replace("/login?reason=session-expired");
        return;
      }
      const result = (await response.json()) as { error?: string; profile?: { links?: OwnerLinkDraft[] } };
      if (!response.ok) {
        setSave({ status: "error", message: result.error ?? "Belum tersimpan. Coba lagi sebentar." });
        return;
      }
      if (result.profile?.links) {
        setLinks(result.profile.links.map(({ id, title, url, enabled }) => ({ id, title, url, enabled })));
      }
      setSave({ status: "saved", message: "Tersimpan. Halaman publik sudah diperbarui." });
    } catch {
      setSave({ status: "error", message: "Koneksi terputus. Perubahan belum tersimpan." });
    }
  }

  return (
    <main className={styles.page}>
      <header className={styles.top}>
        <BrandLockup size="compact" />
        <div className={styles.topActions}>
          <a className={styles.ghost} href={`/${slug}`} target="_blank" rel="noreferrer">
            <FiExternalLink aria-hidden="true" /> Lihat halaman
          </a>
          <Link className={styles.ghost} href="/auth/signout" prefetch={false}>
            <FiLogOut aria-hidden="true" /> Keluar
          </Link>
        </div>
      </header>

      <div className={styles.body}>
        <section className={styles.card} aria-labelledby="profile-heading">
          <h1 id="profile-heading">Profil</h1>
          <p className={styles.hint}>linkbio.nemu-ai.com/{slug}</p>
          <label className={styles.field}>
            <span>Nama profil</span>
            <input value={name} maxLength={60} onChange={(event) => { setName(event.target.value); changed(); }} />
          </label>
          <label className={styles.field}>
            <span>Bio</span>
            <textarea value={bio} maxLength={300} rows={4} onChange={(event) => { setBio(event.target.value); changed(); }} />
          </label>
        </section>

        <section className={styles.card} aria-labelledby="links-heading">
          <div className={styles.cardHead}>
            <h2 id="links-heading">Tautan</h2>
            <button type="button" className={styles.add} onClick={add}><FiPlus aria-hidden="true" /> Tambah</button>
          </div>
          <p className={styles.hint}>Urutan di sini sama dengan urutan di halaman. Matikan tautan untuk menyembunyikannya tanpa menghapus.</p>
          <ol className={styles.links}>
            {links.map((link, index) => (
              <li key={link.id} className={styles.link} data-off={!link.enabled || undefined}>
                <div className={styles.linkFields}>
                  <input id={`title-${link.id}`} aria-label="Judul tautan" placeholder="Judul, misalnya Pesan via Website"
                    value={link.title} maxLength={80} onChange={(event) => updateLink(link.id, { title: event.target.value })} />
                  <input aria-label="Alamat tautan" placeholder="https://…" inputMode="url"
                    value={link.url} onChange={(event) => updateLink(link.id, { url: event.target.value })} />
                </div>
                <div className={styles.linkTools}>
                  <label className={styles.toggle}>
                    <input type="checkbox" checked={link.enabled} onChange={(event) => updateLink(link.id, { enabled: event.target.checked })} />
                    <span>{link.enabled ? "Tampil" : "Disembunyikan"}</span>
                  </label>
                  <div className={styles.iconButtons}>
                    <button type="button" onClick={() => move(index, -1)} disabled={index === 0} aria-label={`Naikkan ${link.title}`}><FiArrowUp aria-hidden="true" /></button>
                    <button type="button" onClick={() => move(index, 1)} disabled={index === links.length - 1} aria-label={`Turunkan ${link.title}`}><FiArrowDown aria-hidden="true" /></button>
                    <button type="button" onClick={() => remove(link)} aria-label={`Hapus ${link.title}`}><FiTrash2 aria-hidden="true" /></button>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <div className={styles.saveBar}>
          <span role="status" data-status={save.status}>{save.status === "saved" && <FiCheck aria-hidden="true" />}{save.message}</span>
          <button type="button" onClick={saveProfile} disabled={save.status === "saving"}>
            {save.status === "saving" ? "Menyimpan…" : "Simpan perubahan"}
          </button>
        </div>

        <section className={styles.card} aria-labelledby="password-heading">
          <h2 id="password-heading">Ganti kata sandi</h2>
          <p className={styles.hint}>Akun: {email}</p>
          <form action={passwordAction} className={styles.passwordForm}>
            <input type="email" name="username" value={email} autoComplete="username" readOnly hidden />
            <label className={styles.field}>
              <span>Kata sandi saat ini</span>
              <input type="password" name="currentPassword" autoComplete="current-password" required />
            </label>
            <label className={styles.field}>
              <span>Kata sandi baru</span>
              <input type="password" name="newPassword" autoComplete="new-password" minLength={8} required />
            </label>
            <label className={styles.field}>
              <span>Ulangi kata sandi baru</span>
              <input type="password" name="confirmPassword" autoComplete="new-password" minLength={8} required />
            </label>
            {passwordState.message && (
              <p className={styles.notice} role="status" data-status={passwordState.status}>{passwordState.message}</p>
            )}
            <button type="submit" disabled={passwordPending}>{passwordPending ? "Mengganti…" : "Ganti kata sandi"}</button>
          </form>
        </section>
      </div>
    </main>
  );
}
