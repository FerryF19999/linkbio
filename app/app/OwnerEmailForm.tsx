"use client";

import { useActionState } from "react";
import { changeEmail } from "./actions";
import styles from "./OwnerDashboard.module.css";

export default function OwnerEmailForm({ email, pendingEmail }: {
  email: string;
  pendingEmail: string | null;
}) {
  const [state, action, sending] = useActionState(changeEmail, { status: "idle", message: "" });
  const waiting = state.status === "pending" ? state.email : pendingEmail;

  return (
    <section className={styles.card} aria-labelledby="email-heading">
      <h2 id="email-heading">Ganti email</h2>
      <p className={styles.hint}>Email login saat ini: <strong>{email}</strong></p>
      <form className={styles.passwordForm} action={action} aria-busy={sending}>
        <input type="email" name="username" autoComplete="username" value={email} readOnly hidden />
        {waiting && (
          <p className={styles.notice} role="status">
            Menunggu verifikasi <strong>{waiting}</strong>. Buka tautan di browser ini.
            Jika email lama juga menerima tautan, konfirmasi keduanya.
          </p>
        )}
        <label className={styles.field}>
          <span>Email baru</span>
          <input name="newEmail" type="email" autoComplete="email" maxLength={254} required
            defaultValue={state.email ?? waiting ?? ""} aria-describedby="email-hint" />
        </label>
        <p className={styles.hint} id="email-hint">
          Email lama tetap bisa dipakai sampai verifikasi selesai.
        </p>
        <label className={styles.field}>
          <span>Kata sandi saat ini</span>
          <input name="currentPassword" type="password" autoComplete="current-password" required />
        </label>
        {state.message && state.status !== "pending" && (
          <p className={styles.notice} role={state.status === "error" ? "alert" : "status"} data-status={state.status}>
            {state.message}
          </p>
        )}
        <button type="submit" disabled={sending}>{sending ? "Mengirim…" : "Kirim tautan verifikasi"}</button>
      </form>
    </section>
  );
}
