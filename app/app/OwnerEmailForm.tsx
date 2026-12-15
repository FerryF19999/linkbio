"use client";

import { useActionState, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { InboxStatus } from "@/lib/owner-email";
import { changeEmail } from "./actions";
import styles from "./OwnerDashboard.module.css";

export type OwnerEmailInfo = {
  pending: string | null;
  status: InboxStatus;
  failed: boolean;
};

export default function OwnerEmailForm({ email, pending, status, failed }: OwnerEmailInfo & { email: string }) {
  const [state, action, sending] = useActionState(changeEmail, { status: "idle", message: "" });
  const [editing, setEditing] = useState(false);
  const [checking, startChecking] = useTransition();
  const router = useRouter();
  const verified = pending && status === "verified";
  const activating = verified && !editing;
  const waiting = pending && status === "pending";
  const expired = pending && status === "expired";
  const busy = sending || checking;

  return (
    <section className={styles.card} aria-labelledby="email-heading">
      <h2 id="email-heading">Ganti email</h2>
      <p className={styles.hint}>Email login saat ini: <strong>{email}</strong></p>
      {pending && (
        <div className={styles.verification}>
          <p className={styles.notice} role="status">
            {verified ? <>Email <strong>{pending}</strong> sudah terverifikasi. Masukkan kata sandi untuk mengaktifkannya.</>
              : expired ? <>Waktu verifikasi <strong>{pending}</strong> sudah habis. Masukkan alamat tujuan dan kirim tautan baru.</>
              : waiting ? <>Buka tautan terbaru di <strong>{pending}</strong>, lalu cek status di sini. Tidak perlu membuka email lama.</>
              : <>Status verifikasi belum bisa dimuat. Coba cek lagi.</>}
          </p>
          {waiting && failed && state.status === "idle" && (
            <p className={styles.notice} role="alert" data-status="error">
              Tautan tidak berlaku atau sudah dipakai. Cek status dulu sebelum mengirim ulang.
            </p>
          )}
          {!expired && (
            <div className={styles.emailOptions}>
              {!verified && <button type="button" disabled={busy} onClick={() => startChecking(() => router.refresh())}>
                {checking ? "Memeriksa…" : "Cek status"}
              </button>}
              {verified && <button type="button" disabled={busy} onClick={() => setEditing(!editing)}>
                {editing ? "Kembali ke aktivasi" : "Pakai alamat lain"}
              </button>}
            </div>
          )}
        </div>
      )}
      <form className={styles.passwordForm} action={action} aria-busy={busy} key={activating ? "activate" : "request"}>
        <input type="email" name="username" autoComplete="username" value={email} readOnly hidden />
        {activating ? <input type="hidden" name="requestedEmail" value={pending} /> : (
          <>
            <label className={styles.field}>
              <span>Email baru</span>
              <input name="newEmail" type="email" autoComplete="email" maxLength={254} required
                defaultValue={state.status === "error" ? state.email : waiting ? pending : ""} aria-describedby="email-hint" />
            </label>
            <p className={styles.hint} id="email-hint">
              {waiting || verified ? "Mengirim ulang akan menggantikan permintaan sebelumnya." : "Verifikasi email baru dalam 30 menit. Email lama tetap aktif sampai selesai."}
            </p>
          </>
        )}
        <label className={styles.field}>
          <span>Kata sandi saat ini</span>
          <input name="currentPassword" type="password" autoComplete="current-password" required />
        </label>
        {state.message && state.status !== "pending" && (
          <p className={styles.notice} role={state.status === "error" ? "alert" : "status"} data-status={state.status}>
            {state.message}
          </p>
        )}
        <button type="submit" disabled={busy} name="intent" value={activating ? "activate" : "request"}>
          {activating ? sending ? "Mengaktifkan…" : "Aktifkan email baru" : sending ? "Mengirim…" : "Kirim tautan verifikasi"}
        </button>
      </form>
    </section>
  );
}
