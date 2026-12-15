"use client";

import Link from "next/link";
import { useActionState, useEffect, useMemo, useRef, useState, type ComponentType, type MouseEvent } from "react";
import {
  FiArrowDown, FiArrowUp, FiArrowUpRight, FiBarChart2, FiCheck, FiCopy, FiDownload, FiEye, FiGlobe, FiGrid, FiLink, FiLock, FiLogOut, FiPlus, FiSliders, FiTrash2, FiX,
} from "react-icons/fi";
import BrandLockup from "../BrandLockup";
import QRCode from "react-qr-code";
import PublicProfileClient, { themeStyles, type PublicLink, type PublicProfile } from "../[slug]/PublicProfileClient";
import { iconForUrl, OWNER_THEMES } from "@/lib/owner-profile";
import { changePassword, type PasswordState } from "./actions";
import OwnerEmailForm from "./OwnerEmailForm";
import OwnerAnalytics from "./OwnerAnalytics";
import editor from "./Editor.module.css";
import styles from "./OwnerDashboard.module.css";

export type OwnerLinkDraft = { id: number; title: string; url: string; enabled: boolean };

type Section = "links" | "design" | "analytics" | "qr" | "account";
type SaveState = "idle" | "dirty" | "saving" | "saved" | "error";

const sections: Array<{ id: Section; label: string; description: string; Icon: ComponentType<{ "aria-hidden"?: boolean }> }> = [
  { id: "links", label: "Tautan", description: "Atur profil dan tujuan setiap tautanmu.", Icon: FiLink },
  { id: "design", label: "Tampilan", description: "Pilih tampilan yang sesuai dengan brand kamu.", Icon: FiSliders },
  { id: "analytics", label: "Analytics", description: "Pengunjung dan klik halamanmu.", Icon: FiBarChart2 },
  { id: "qr", label: "Kode QR", description: "Bawa halamanmu ke meja, kemasan, atau kartu nama.", Icon: FiGrid },
  { id: "account", label: "Akun", description: "Kelola akses ke dashboard.", Icon: FiLock },
];

// Background patterns of the theme cards, as in the admin dashboard.
const themePatterns: Record<string, string> = { grid: "grid", cream: "outline", earth: "waves", berry: "outline", violet: "blobs", paper: "outline" };

export default function OwnerDashboard({
  slug,
  email,
  profile,
  accountOpen,
  emailChange,
}: {
  slug: string;
  email: string;
  profile: PublicProfile;
  accountOpen: boolean;
  emailChange: { pending: string | null } | null;
}) {
  const [section, setSection] = useState<Section>(accountOpen ? "account" : "links");
  const [name, setName] = useState(profile.name ?? slug);
  const [bio, setBio] = useState(profile.bio ?? "");
  const [theme, setTheme] = useState(profile.theme);
  const [stored, setStored] = useState<PublicLink[]>(profile.links ?? []);
  const [links, setLinks] = useState<OwnerLinkDraft[]>(
    (profile.links ?? []).map(({ id, title, url, enabled }) => ({ id, title, url, enabled: enabled !== false })),
  );
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [saveError, setSaveError] = useState("");
  // The last removed link, restorable until the next save (nothing is saved yet).
  const [removed, setRemoved] = useState<{ link: OwnerLinkDraft; index: number } | null>(null);
  const [invalidId, setInvalidId] = useState<number | null>(null);
  const [mobilePreview, setMobilePreview] = useState(false);
  const [copied, setCopied] = useState(false);
  const previewTrigger = useRef<HTMLButtonElement>(null);
  const [passwordState, passwordAction, passwordPending] = useActionState<PasswordState, FormData>(
    changePassword,
    { status: "idle", message: "" },
  );

  const publicUrl = `https://linkbio.nemu-ai.com/${slug}`;
  const current = sections.find((item) => item.id === section)!;

  // Live preview of unsaved edits, keeping each link's original icon and logo.
  const previewProfile = useMemo<PublicProfile>(() => {
    const byId = new Map(stored.map((link) => [link.id, link]));
    return {
      ...profile,
      theme,
      name,
      bio,
      links: links.map((draft) => {
        const before = byId.get(draft.id);
        const sameUrl = before?.url === draft.url;
        return {
          id: draft.id,
          title: draft.title,
          url: draft.url,
          enabled: draft.enabled,
          color: before?.color ?? "#1d1b0a",
          icon: sameUrl && before ? before.icon : iconForUrl(draft.url),
          ...(sameUrl && before?.image ? { image: before.image } : {}),
        };
      }),
    };
  }, [profile, stored, theme, name, bio, links]);

  const markDirty = () => {
    setSaveState((state) => (state === "saving" ? state : "dirty"));
    setSaveError("");
  };
  const updateLink = (id: number, patch: Partial<OwnerLinkDraft>) => {
    setLinks((list) => list.map((link) => (link.id === id ? { ...link, ...patch } : link)));
    if (id === invalidId) setInvalidId(null);
    markDirty();
  };
  const move = (index: number, step: -1 | 1) => {
    setLinks((list) => {
      const target = index + step;
      if (target < 0 || target >= list.length) return list;
      const next = [...list];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
    markDirty();
  };
  // Removing is reversible until Save, so act immediately and offer undo.
  const remove = (link: OwnerLinkDraft, index: number) => {
    setLinks((list) => list.filter((item) => item.id !== link.id));
    setRemoved({ link, index });
    if (link.id === invalidId) setInvalidId(null);
    markDirty();
  };
  const undoRemove = () => {
    if (!removed) return;
    setLinks((list) => {
      const next = [...list];
      next.splice(Math.min(removed.index, next.length), 0, removed.link);
      return next;
    });
    setRemoved(null);
    markDirty();
  };

  const hasUnsaved = saveState === "dirty" || saveState === "error";
  // Warn before closing or reloading the tab with unsaved changes.
  useEffect(() => {
    if (!hasUnsaved) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [hasUnsaved]);
  const confirmLeave = (event: MouseEvent) => {
    if (hasUnsaved && !window.confirm("Perubahan yang belum disimpan akan hilang. Tetap keluar?")) event.preventDefault();
  };
  const add = () => {
    const id = Date.now();
    setLinks((list) => [...list, { id, title: "", url: "", enabled: true }]);
    markDirty();
    window.setTimeout(() => document.getElementById(`title-${id}`)?.focus(), 0);
  };

  async function save() {
    // Point at the first incomplete link instead of only describing it.
    const incomplete = links.findIndex((link) => !link.title.trim() || !link.url.trim());
    if (incomplete >= 0) {
      const link = links[incomplete];
      setSection("links");
      setInvalidId(link.id);
      setSaveState("error");
      setSaveError(`Tautan nomor ${incomplete + 1} belum lengkap. Isi ${!link.title.trim() ? "judul" : "alamat"}nya, lalu simpan lagi.`);
      window.setTimeout(() => {
        const field = document.getElementById(!link.title.trim() ? `title-${link.id}` : `url-${link.id}`);
        field?.scrollIntoView({ block: "center" });
        field?.focus();
      }, 0);
      return;
    }
    setSaveState("saving");
    setSaveError("");
    try {
      const response = await fetch("/api/profile", {
        method: "POST",
        headers: { "content-type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ publicId: slug, edit: { name, bio, links, theme } }),
      });
      if (response.status === 401) {
        window.location.replace("/login?reason=session-expired");
        return;
      }
      const result = (await response.json()) as { error?: string; profile?: { links?: PublicLink[] } };
      if (!response.ok) {
        setSaveState("error");
        setSaveError(result.error ?? "Belum tersimpan. Coba lagi sebentar.");
        return;
      }
      if (result.profile?.links) {
        setStored(result.profile.links);
        setLinks(result.profile.links.map(({ id, title, url, enabled }) => ({ id, title, url, enabled })));
      }
      setSaveState("saved");
      setRemoved(null);
    } catch {
      setSaveState("error");
      setSaveError("Koneksi terputus. Perubahan belum tersimpan.");
    }
  }

  function downloadQr() {
    const svg = document.getElementById("owner-profile-qr");
    if (!svg) return;
    const size = 1024;
    const margin = 64;
    const image = new Image();
    const source = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml" }));
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const context = canvas.getContext("2d");
      if (!context) return;
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, size, size);
      context.imageSmoothingEnabled = false;
      context.drawImage(image, margin, margin, size - margin * 2, size - margin * 2);
      URL.revokeObjectURL(source);
      const anchor = document.createElement("a");
      anchor.href = canvas.toDataURL("image/png");
      anchor.download = `${slug}-qr.png`;
      anchor.click();
    };
    image.src = source;
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt("Salin alamat halamanmu:", publicUrl);
    }
  }

  const statusText = {
    idle: "Tersimpan",
    dirty: "Belum disimpan",
    saving: "Menyimpan…",
    saved: "Tersimpan",
    error: "Gagal menyimpan",
  }[saveState];

  return (
    <main className={`dashboard ${editor.workspace} ${styles.owner}`} data-section="Links">
      <aside className="sidebar" inert={mobilePreview}>
        <Link href={`/${slug}`} className={editor.brand} target="_blank">
          <BrandLockup size="compact" />
        </Link>
        <nav aria-label="Dashboard">
          <div>
            <p>HALAMAN SAYA</p>
            {sections.map(({ id, label, Icon }) => (
              <button key={id} className={section === id ? "active" : ""} aria-current={section === id ? "page" : undefined} onClick={() => setSection(id)}>
                <Icon aria-hidden={true} />{label}
              </button>
            ))}
          </div>
        </nav>
        <footer className={editor.sidebarFooter}>
          <Link href="/auth/signout" prefetch={false} onClick={confirmLeave}><FiLogOut aria-hidden="true" />Keluar</Link>
        </footer>
      </aside>

      <nav className={`mobile-bottom-nav ${styles.bottomNav}`} aria-label="Menu" inert={mobilePreview}>
        {sections.map(({ id, label, Icon }) => (
          <button key={id} className={section === id ? "active" : ""} aria-current={section === id ? "page" : undefined} onClick={() => setSection(id)}>
            <Icon aria-hidden={true} /><b>{label}</b>
          </button>
        ))}
      </nav>

      <section className="editor" inert={mobilePreview}>
        <header className="editor-header">
          <div className={editor.headerTitle}><h1>{current.label}</h1><p>{current.description}</p></div>
          <div className="header-actions">
            {(section === "links" || section === "design") && (
              <>
                <span className={editor.saveStatus} data-state={saveState === "idle" ? "saved" : saveState} role="status" title={saveError || undefined}>
                  {saveState === "saved" || saveState === "idle" ? <FiCheck aria-hidden="true" /> : <i aria-hidden="true" />}<span>{statusText}</span>
                </span>
                <button type="button" className={styles.saveButton} onClick={save} disabled={saveState !== "dirty" && saveState !== "error"} aria-busy={saveState === "saving"}>
                  Simpan
                </button>
              </>
            )}
            <button className={editor.previewTrigger} ref={previewTrigger} aria-label="Pratinjau halaman" aria-expanded={mobilePreview} aria-controls="page-preview" onClick={() => setMobilePreview(true)}>
              <FiEye aria-hidden="true" /><b>Pratinjau</b>
            </button>
            <button onClick={copyLink} aria-label={copied ? "Link tersalin" : "Salin link halaman"}>{copied ? <FiCheck aria-hidden="true" /> : <FiCopy aria-hidden="true" />}<b>{copied ? "Tersalin" : "Salin link"}</b></button>
          </div>
        </header>
        {(section === "links" || section === "design") && saveState === "error" && <p className={styles.errorBar} role="alert">{saveError}</p>}

        {section === "links" && (
          <div className={styles.sectionBody}>
            <a className={styles.address} href={`/${slug}`} target="_blank" rel="noreferrer">
              <FiGlobe aria-hidden="true" />{publicUrl.replace("https://", "")}<FiArrowUpRight aria-hidden="true" />
            </a>

            <section className={styles.simpleCard} aria-label="Profil">
              <div className={styles.profileRow}>
                <span className={styles.avatar} style={profile.profileImage ? { backgroundImage: `url(${profile.profileImage})` } : undefined} aria-hidden="true">
                  {profile.profileImage ? "" : (name || "N").slice(0, 2).toUpperCase()}
                </span>
                <div className={styles.profileFields}>
                  <label><span>Nama</span><input value={name} maxLength={60} onChange={(event) => { setName(event.target.value); markDirty(); }} /></label>
                  <label><span>Bio</span><textarea value={bio} maxLength={300} rows={2} onChange={(event) => { setBio(event.target.value); markDirty(); }} /></label>
                </div>
              </div>
            </section>

            <div className={styles.listHead}>
              <div>
                <h2>Tautan</h2>
                <p>{links.length} tautan, {links.filter((link) => link.enabled).length} tampil. Klik teks untuk mengubah.</p>
              </div>
              <button type="button" className={styles.addButton} onClick={add}><FiPlus aria-hidden="true" />Tambah</button>
            </div>

            {links.length === 0 ? (
              <p className={styles.hint}>Belum ada tautan. Klik Tambah untuk membuat yang pertama.</p>
            ) : (
              <ol className={styles.simpleList}>
                {links.map((link, index) => (
                  <li key={link.id} className={styles.item} data-off={!link.enabled || undefined} data-invalid={invalidId === link.id || undefined}>
                    <span className={styles.itemNumber} aria-hidden="true">{index + 1}</span>
                    <div className={styles.itemText}>
                      <input id={`title-${link.id}`} className={styles.titleInput} aria-label="Judul tautan" aria-invalid={invalidId === link.id && !link.title.trim() ? true : undefined} value={link.title} maxLength={80}
                        placeholder="Judul tautan" onChange={(event) => updateLink(link.id, { title: event.target.value })} />
                      <input id={`url-${link.id}`} className={styles.urlInput} aria-label={`Alamat ${link.title}`} aria-invalid={invalidId === link.id && !link.url.trim() ? true : undefined} inputMode="url" value={link.url}
                        placeholder="https://…" onChange={(event) => updateLink(link.id, { url: event.target.value })} />
                    </div>
                    <label className={styles.switch} title={link.enabled ? "Tampil di halaman" : "Disembunyikan"}>
                      <input type="checkbox" role="switch" checked={link.enabled} aria-label={`Tampilkan ${link.title}`}
                        onChange={(event) => updateLink(link.id, { enabled: event.target.checked })} />
                      <span aria-hidden="true" />
                    </label>
                    <div className={styles.itemTools}>
                      <button type="button" onClick={() => move(index, -1)} disabled={index === 0} aria-label={`Naikkan ${link.title}`} title="Naikkan"><FiArrowUp /></button>
                      <button type="button" onClick={() => move(index, 1)} disabled={index === links.length - 1} aria-label={`Turunkan ${link.title}`} title="Turunkan"><FiArrowDown /></button>
                      <button type="button" className={styles.danger} onClick={() => remove(link, index)} aria-label={`Hapus ${link.title}`} title="Hapus"><FiTrash2 /></button>
                    </div>
                  </li>
                ))}
              </ol>
            )}
            {removed && (
              <div className={styles.undoBar} role="status">
                <span>“{removed.link.title || "Tautan tanpa judul"}” dihapus. Belum tersimpan sampai kamu klik Simpan.</span>
                <button type="button" onClick={undoRemove}>Urungkan</button>
              </div>
            )}
          </div>
        )}

        {section === "design" && (
          <div className={styles.sectionBody}>
            <div className={styles.listHead}>
              <div><h2>Pilih tampilanmu</h2><p>Klik salah satu, lihat hasilnya di pratinjau, lalu tekan Simpan.</p></div>
              <span className={styles.countChip}>{OWNER_THEMES.length} tema</span>
            </div>
            <div className="dashboard-theme-grid">
              {OWNER_THEMES.map((option) => {
                const look = themeStyles[option.id];
                const selected = theme === option.id;
                const pattern = themePatterns[option.id] ?? "none";
                return (
                  <button key={option.id} type="button" className={`theme-card compact ${selected ? "selected" : ""}`} aria-pressed={selected}
                    aria-label={`Pilih tema ${option.name}`} onClick={() => { setTheme(option.id); markDirty(); }}>
                    <div className={`mini-profile pattern-${pattern}`} style={{ background: look.bg, color: look.text }}>
                      <div className="mini-avatar" />
                      <strong>{option.name}</strong>
                      <span>{name || slug}</span>
                      <div className="mini-socials">•　•　•</div>
                      {[1, 2, 3].map((n) => (
                        <i key={n} style={{ background: look.button, color: look.buttonText, borderColor: pattern === "outline" ? look.text : "transparent" }} />
                      ))}
                    </div>
                    {selected && <b className="selected-check">✓</b>}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {section === "qr" && (
          <div className={styles.sectionBody}>
            <div className={styles.listHead}>
              <div><h2>Bagikan halamanmu</h2><p>Cetak kode QR ini untuk meja, kemasan, struk, atau kartu nama.</p></div>
            </div>
            <section className={styles.qrCard} aria-label="Kode QR halaman">
              <div className={styles.qrBox}><QRCode id="owner-profile-qr" value={publicUrl} size={200} bgColor="#ffffff" fgColor="#111111" title={`Kode QR ${publicUrl}`} /></div>
              <div className={styles.qrDetails}>
                <span>ALAMAT HALAMANMU</span>
                <strong>{publicUrl.replace("https://", "")}</strong>
                <div className={styles.qrActions}>
                  <button type="button" className={styles.qrSecondary} onClick={copyLink}>{copied ? <FiCheck aria-hidden="true" /> : <FiCopy aria-hidden="true" />}{copied ? "Tersalin" : "Salin link"}</button>
                  <button type="button" className={styles.qrPrimary} onClick={downloadQr}><FiDownload aria-hidden="true" />Unduh QR (PNG)</button>
                </div>
                <p>Gambar 1024 × 1024 piksel, cukup tajam untuk dicetak sampai ukuran A5.</p>
              </div>
            </section>
          </div>
        )}

        {section === "analytics" && <div className={styles.sectionBody}><OwnerAnalytics slug={slug} /></div>}

        {section === "account" && (
          <div className={styles.sectionBody}>
            {emailChange && <OwnerEmailForm email={email} pendingEmail={emailChange.pending} />}
            <section className={styles.card} aria-labelledby="password-heading">
              <h2 id="password-heading">Ganti kata sandi</h2>
              {!emailChange && <p className={styles.hint}>Akun: {email}</p>}
              <form action={passwordAction} className={styles.passwordForm}>
                <input type="email" name="username" value={email} autoComplete="username" readOnly hidden />
                <label className={styles.field}><span>Kata sandi saat ini</span><input type="password" name="currentPassword" autoComplete="current-password" required /></label>
                <label className={styles.field}><span>Kata sandi baru</span><input type="password" name="newPassword" autoComplete="new-password" minLength={8} required /></label>
                <label className={styles.field}><span>Ulangi kata sandi baru</span><input type="password" name="confirmPassword" autoComplete="new-password" minLength={8} required /></label>
                {passwordState.message && <p className={styles.notice} role="status" data-status={passwordState.status}>{passwordState.message}</p>}
                <button type="submit" disabled={passwordPending}>{passwordPending ? "Mengganti…" : "Ganti kata sandi"}</button>
              </form>
            </section>
            <Link href="/auth/signout" prefetch={false} className={styles.signoutLink} onClick={confirmLeave}><FiLogOut aria-hidden="true" />Keluar dari akun</Link>
          </div>
        )}
      </section>

      <aside aria-label="Pratinjau halaman" role={mobilePreview ? "dialog" : undefined} aria-modal={mobilePreview || undefined} id="page-preview" className={`preview-pane ${mobilePreview ? "open" : ""}`}>
        <div className="preview-pane-top">
          <strong>Pratinjau halaman</strong>
          <a href={`/${slug}`} target="_blank" rel="noreferrer" aria-label="Buka halaman publik" title="Buka halaman publik"><FiArrowUpRight /></a>
          <button className="close-preview" onClick={() => { setMobilePreview(false); requestAnimationFrame(() => previewTrigger.current?.focus()); }} aria-label="Tutup pratinjau"><FiX /></button>
        </div>
        <div className="phone-shell">
          <div className={styles.phoneScreen}>
            <PublicProfileClient initialProfile={previewProfile} slug={slug} preview />
          </div>
        </div>
      </aside>
    </main>
  );
}
