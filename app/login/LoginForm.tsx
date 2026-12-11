"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { FiArrowRight, FiEye, FiEyeOff } from "react-icons/fi";
import { resetLoginSession, signIn } from "./actions";

export default function LoginForm({ sessionExpired, initialError, sessionReset }: {
  sessionExpired: boolean;
  initialError: string;
  sessionReset: boolean;
}) {
  const [state, action, pending] = useActionState(signIn, { error: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const error = state.error || initialError;

  return <>
    {error ? <div className="login-denied" role="alert">
      <strong>Login belum berhasil</strong><span>{error}</span>
    </div> : (sessionExpired || sessionReset) && <div className="login-notice" role="status">
      <strong>{sessionReset ? "Sesi browser sudah direset" : "Sesi sebelumnya berakhir"}</strong>
      <span>{sessionReset ? "Masukkan kembali password untuk masuk." : "Silakan masuk kembali. Pesan ini bukan berarti password kamu salah."}</span>
    </div>}
    <form action={action} className="admin-login-form" aria-busy={pending}>
      <div className="admin-account-field">
        <label htmlFor="admin-email">Email</label>
        <input id="admin-email" key={state.email ?? ""} name="email" type="email" required autoComplete="username" placeholder="nama@email.com" defaultValue={state.email} />
      </div>
      <div className="admin-account-field">
        <label htmlFor="admin-password">Kata sandi</label>
        <div className="admin-password-control">
          <input id="admin-password" name="password" type={showPassword ? "text" : "password"}
            minLength={8} autoComplete="current-password" placeholder="Masukkan kata sandi" required
            aria-describedby={capsLock ? "caps-lock-warning" : undefined}
            onKeyUp={(event) => setCapsLock(event.getModifierState("CapsLock"))}
            onBlur={() => setCapsLock(false)} />
          <button type="button" className="admin-password-toggle" onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? "Sembunyikan kata sandi" : "Lihat kata sandi"} aria-pressed={showPassword}>
            {showPassword ? <FiEyeOff aria-hidden="true" /> : <FiEye aria-hidden="true" />}
          </button>
        </div>
        {capsLock && <small id="caps-lock-warning">Caps Lock aktif.</small>}
        <Link className="login-forgot" href="/login/forgot">Lupa kata sandi?</Link>
      </div>
      <button type="submit" disabled={pending}>
        <b>{pending ? "Sedang masuk…" : "Masuk ke dashboard"}</b><FiArrowRight aria-hidden="true" />
      </button>
    </form>
    {/* Only useful when signing in keeps failing because of an old session. */}
    {(error || sessionExpired || sessionReset) && (
      <form action={resetLoginSession} className="login-reset-form">
        <button type="submit" disabled={pending}>Masih gagal? Bersihkan sesi lama di browser ini</button>
        <small>Tidak mengubah kata sandi.</small>
      </form>
    )}
  </>;
}
