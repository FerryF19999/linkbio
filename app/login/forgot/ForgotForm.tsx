"use client";

import Link from "next/link";
import { useActionState } from "react";
import { FiArrowRight } from "react-icons/fi";
import { requestPasswordReset, type ResetRequestState } from "../actions";

export default function ForgotForm() {
  const [state, action, pending] = useActionState<ResetRequestState, FormData>(requestPasswordReset, { status: "idle", message: "" });

  if (state.status === "sent") {
    return <>
      <div className="login-notice" role="status"><strong>Cek email kamu</strong><span>{state.message}</span></div>
      <p className="login-help">Tautan berlaku sekitar 1 jam. Buka tautan itu di browser ini.</p>
      <Link className="login-text-link" href="/login">Kembali ke halaman masuk</Link>
    </>;
  }

  return <>
    {state.status === "error" && <div className="login-denied" role="alert"><strong>Belum terkirim</strong><span>{state.message}</span></div>}
    <form action={action} className="admin-login-form" aria-busy={pending}>
      <div className="admin-account-field">
        <label htmlFor="reset-email">Email akun</label>
        <input id="reset-email" key={state.email ?? ""} name="email" type="email" required autoComplete="email" placeholder="nama@email.com" defaultValue={state.email} />
      </div>
      <button type="submit" disabled={pending}>
        <b>{pending ? "Mengirim…" : "Kirim tautan atur ulang"}</b><FiArrowRight aria-hidden="true" />
      </button>
    </form>
    <Link className="login-text-link" href="/login">Ingat kata sandi? Masuk</Link>
  </>;
}
