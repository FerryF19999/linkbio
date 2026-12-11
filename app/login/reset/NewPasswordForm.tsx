"use client";

import { useActionState, useState } from "react";
import { FiArrowRight, FiEye, FiEyeOff } from "react-icons/fi";
import { setNewPassword, type NewPasswordState } from "../actions";

export default function NewPasswordForm({ email }: { email: string }) {
  const [state, action, pending] = useActionState<NewPasswordState, FormData>(setNewPassword, { error: "" });
  const [show, setShow] = useState(false);

  return <>
    {state.error && <div className="login-denied" role="alert"><strong>Belum tersimpan</strong><span>{state.error}</span></div>}
    <form action={action} className="admin-login-form" aria-busy={pending}>
      <input type="email" name="username" value={email} autoComplete="username" readOnly hidden />
      <div className="admin-account-field">
        <label htmlFor="new-password">Kata sandi baru</label>
        <div className="admin-password-control">
          <input id="new-password" name="password" type={show ? "text" : "password"} minLength={8} required
            autoComplete="new-password" placeholder="Minimal 8 karakter" />
          <button type="button" className="admin-password-toggle" onClick={() => setShow(!show)}
            aria-label={show ? "Sembunyikan kata sandi" : "Lihat kata sandi"} aria-pressed={show}>
            {show ? <FiEyeOff aria-hidden="true" /> : <FiEye aria-hidden="true" />}
          </button>
        </div>
      </div>
      <div className="admin-account-field">
        <label htmlFor="confirm-password">Ulangi kata sandi baru</label>
        <input id="confirm-password" name="confirmPassword" type={show ? "text" : "password"} minLength={8} required autoComplete="new-password" />
      </div>
      <button type="submit" disabled={pending}>
        <b>{pending ? "Menyimpan…" : "Simpan dan masuk"}</b><FiArrowRight aria-hidden="true" />
      </button>
    </form>
  </>;
}
