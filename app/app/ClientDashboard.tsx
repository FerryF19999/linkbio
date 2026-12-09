"use client";

import Link from "next/link";
import BrandLockup from "../BrandLockup";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import type { IconType } from "react-icons";
import { FaLinkedin } from "react-icons/fa6";
import {
  FiArchive, FiArrowDown, FiArrowUp, FiArrowUpRight, FiBarChart2, FiClock,
  FiCheck, FiCopy, FiEdit3, FiExternalLink, FiEye, FiFolderPlus, FiGlobe, FiGrid,
  FiLink, FiLogOut, FiMail, FiMoreHorizontal, FiPlus, FiRotateCcw, FiShare2,
  FiShoppingBag, FiSliders, FiStar, FiUsers, FiX,
} from "react-icons/fi";
import { destinationLabel } from "@/lib/profile-links";
import { groupNemuLinks } from "@/lib/profile-groups";
import { trackedProfiles } from "@/lib/tracked-profiles";
import styles from "./Editor.module.css";
import QRCode from "react-qr-code";
import {
  SiAppstore,
  SiApplemusic,
  SiFacebook,
  SiInstagram,
  SiPatreon,
  SiPinterest,
  SiSnapchat,
  SiSoundcloud,
  SiSpotify,
  SiThreads,
  SiTiktok,
  SiTwitch,
  SiWhatsapp,
  SiX,
  SiYoutube,
} from "react-icons/si";

let adminRedirectStarted = false;

async function fetchAdminResource(input: string, init?: RequestInit) {
  const response = await fetch(input, {
    ...init,
    cache: init?.cache ?? "no-store",
    credentials: "same-origin",
  });

  if (response.status === 401 || response.status === 403) {
    if (!adminRedirectStarted) {
      adminRedirectStarted = true;
      const destination =
        response.status === 401
          ? "/login?reason=session-expired"
          : "/login?denied=1";
      window.location.replace(destination);
    }
    throw new Error("Admin session expired. Redirecting to login...");
  }

  return response;
}

type Platform = {
  id: string;
  name: string;
  icon: string;
  color: string;
  brandBg?: string;
  placeholder: string;
};

type LinkItem = {
  id: number;
  title: string;
  url: string;
  icon: string;
  color: string;
  enabled: boolean;
  clicks: number;
  image?: string;
  featured?: boolean;
  badge?: string;
  kind?: "link" | "collection";
};

type ProductItem = {
  id: number;
  title: string;
  price: string;
  url: string;
  enabled: boolean;
};

type Subscriber = {
  email: string;
  joined: string;
};

type WaitlistEntry = {
  id: string;
  name: string;
  email: string;
  source: string;
  createdAt: string;
};

type ChallengeEntry = {
  id: string;
  fullName: string;
  whatsapp: string;
  email: string | null;
  domicile: string | null;
  socialUsername: string;
  platform: string;
  contentUrl: string;
  publishedAt: string;
  screenshotUrl: string | null;
  contentConcept: string | null;
  createdAt: string;
};

type TrafficDay = {
  date: string;
  label: string;
  views: number;
};

type ClickDay = {
  date: string;
  label: string;
  clicks: number;
};

type ClickPerformanceRange = "daily" | "weekly" | "monthly";

function clickReportPeriod(dateValue: string, range: ClickPerformanceRange) {
  const date = new Date(`${dateValue}T00:00:00+07:00`);
  const format = (value: Date) => value.toLocaleDateString("id-ID", {
    day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta",
  });
  if (range === "monthly") {
    return date.toLocaleDateString("id-ID", {
      month: "long", year: "numeric", timeZone: "Asia/Jakarta",
    });
  }
  if (range === "weekly") {
    return `${format(date)} – ${format(new Date(date.getTime() + 6 * 86_400_000))}`;
  }
  return format(date);
}

type ClickLinkStats = {
  linkId: string;
  linkType: string;
  title: string;
  url: string;
  clicks: number;
  channels?: Array<{ channel: string; clicks: number }>;
};

type ClickStats = {
  total: number;
  today: number;
  last7Days: number;
  daily: ClickDay[];
  weekly: ClickDay[];
  monthly: ClickDay[];
  links: ClickLinkStats[];
  linkReport?: ClickLinkStats[];
};

type ChannelStats = {
  channel: string;
  label: string;
  views: number;
  clicks: number;
};

type ChannelRange = "daily" | "last7" | "last14" | "monthly" | "all";
type ChannelDay = { date: string; channels: Array<{ channel: string; views: number; clicks: number }> };

type TrafficStats = {
  total: number;
  today: number;
  last7Days: number;
  daily: TrafficDay[];
  channels: ChannelStats[];
  channelDaily?: ChannelDay[];
  clicks: ClickStats;
};

type TrafficResponse = {
  profiles?: Record<string, TrafficStats>;
  channelPeriod?: { range: ChannelRange; dates: string[] };
  error?: string;
};

export type ProfileData = {
  theme: string;
  links: LinkItem[];
  name: string;
  bio: string;
  complete: boolean;
  publicId?: string;
  profileImage?: string;
  archive?: LinkItem[];
  products?: ProductItem[];
  subscribers?: Subscriber[];
  emailCapture?: boolean;
};

type Theme = {
  id: string;
  name: string;
  bg: string;
  text: string;
  button: string;
  buttonText: string;
  pattern?: string;
};

const PUBLIC_PROFILE_ID = "nemu-ai";
const PUBLIC_PROFILE_ORIGIN = "https://linkbio.nemu-ai.com";

const platforms: Platform[] = [
  { id: "instagram", name: "Instagram", icon: "instagram", color: "#e1306c", brandBg: "linear-gradient(135deg,#833ab4,#fd1d1d,#fcb045)", placeholder: "@username" },
  { id: "whatsapp", name: "WhatsApp", icon: "whatsapp", color: "#25d366", placeholder: "+62 812..." },
  { id: "tiktok", name: "TikTok", icon: "tiktok", color: "#111111", placeholder: "@username" },
  { id: "youtube", name: "YouTube", icon: "youtube", color: "#ff0033", placeholder: "youtube.com/..." },
  { id: "website", name: "Website", icon: "website", color: "#111111", placeholder: "https://..." },
  { id: "spotify", name: "Spotify", icon: "spotify", color: "#1ed760", placeholder: "open.spotify.com/..." },
  { id: "threads", name: "Threads", icon: "threads", color: "#111111", placeholder: "@username" },
  { id: "facebook", name: "Facebook", icon: "facebook", color: "#1877f2", placeholder: "facebook.com/..." },
  { id: "linkedin", name: "LinkedIn", icon: "linkedin", color: "#0a66c2", placeholder: "linkedin.com/company/..." },
  { id: "x", name: "X", icon: "x", color: "#111111", placeholder: "@username" },
  { id: "soundcloud", name: "SoundCloud", icon: "soundcloud", color: "#ff5500", placeholder: "soundcloud.com/..." },
  { id: "snapchat", name: "Snapchat", icon: "snapchat", color: "#fffc00", placeholder: "@username" },
  { id: "pinterest", name: "Pinterest", icon: "pinterest", color: "#e60023", placeholder: "pinterest.com/..." },
  { id: "patreon", name: "Patreon", icon: "patreon", color: "#ff424d", placeholder: "patreon.com/..." },
  { id: "twitch", name: "Twitch", icon: "twitch", color: "#9146ff", placeholder: "twitch.tv/..." },
  { id: "apple", name: "Apple Music", icon: "apple", color: "#fa243c", placeholder: "music.apple.com/..." },
];

const iconMap: Record<string, IconType> = {
  appstore: SiAppstore,
  instagram: SiInstagram,
  whatsapp: SiWhatsapp,
  tiktok: SiTiktok,
  youtube: SiYoutube,
  website: FiGlobe,
  spotify: SiSpotify,
  threads: SiThreads,
  facebook: SiFacebook,
  linkedin: FaLinkedin,
  x: SiX,
  soundcloud: SiSoundcloud,
  snapchat: SiSnapchat,
  pinterest: SiPinterest,
  patreon: SiPatreon,
  twitch: SiTwitch,
  apple: SiApplemusic,
  email: FiMail,
  external: FiExternalLink,
};

function resolveIconName(icon: string, title = "") {
  if (iconMap[icon]) return icon;
  const match = platforms.find((platform) => title.toLowerCase().includes(platform.name.toLowerCase()));
  if (match) return match.icon;
  if (title.toLowerCase().includes("mail") || title.toLowerCase().includes("work together")) return "email";
  return "external";
}

function SocialIcon({ name, title }: { name: string; title?: string }) {
  const BrandIcon = iconMap[resolveIconName(name, title)] ?? FiExternalLink;
  return <BrandIcon aria-hidden="true" focusable="false" />;
}

const themes: Theme[] = [
  { id: "classic", name: "Classic", bg: "#f8f8fb", text: "#0b0b0e", button: "#ffffff", buttonText: "#1a1a1f" },
  { id: "midnight", name: "Midnight", bg: "#0a0a0a", text: "#ffffff", button: "#202020", buttonText: "#ffffff" },
  { id: "sunset", name: "Sunset", bg: "linear-gradient(160deg,#bdeef1 0%,#e8d7ef 45%,#f06448 100%)", text: "#251b29", button: "#ffffff", buttonText: "#251b29" },
  { id: "grid", name: "Mulberry", bg: "#5b3034", text: "#fff6de", button: "#fff2d0", buttonText: "#5b3034", pattern: "grid" },
  { id: "cream", name: "Editorial", bg: "#fff7e9", text: "#e12e26", button: "#fff7e9", buttonText: "#e12e26", pattern: "outline" },
  { id: "forest", name: "Forest", bg: "#07352d", text: "#e9ffe6", button: "#e4ffdc", buttonText: "#07352d" },
  { id: "cloud", name: "Cloud", bg: "#eff1f5", text: "#171717", button: "#ffffff", buttonText: "#171717" },
  { id: "earth", name: "Earth", bg: "#6f655d", text: "#fffdf6", button: "#9a8b80", buttonText: "#ffffff", pattern: "waves" },
  { id: "berry", name: "Berry", bg: "linear-gradient(180deg,#5b002a 0%,#7d3565 100%)", text: "#ffffff", button: "transparent", buttonText: "#ffffff", pattern: "outline" },
  { id: "violet", name: "Violet", bg: "#9252c9", text: "#ffffff", button: "#ead6ff", buttonText: "#4b1a70", pattern: "blobs" },
  { id: "mist", name: "Mist", bg: "#c7dbe1", text: "#183038", button: "#dcecef", buttonText: "#183038" },
  { id: "paper", name: "Paper", bg: "#eeeee4", text: "#171717", button: "#ffffff", buttonText: "#171717", pattern: "outline" },
  { id: "aurora", name: "Aurora", bg: "radial-gradient(circle at 75% 22%,#ffac38 0%,#ec5d49 30%,#46d1a0 67%,#134754 100%)", text: "#ffffff", button: "#ffffff", buttonText: "#171717" },
];

const starterLinks: LinkItem[] = [
  { id: 1, title: "Instagram", url: "https://instagram.com/", icon: "instagram", color: "#e1306c", enabled: true, clicks: 24 },
  { id: 2, title: "My latest project", url: "https://example.com/project", icon: "external", color: "#171717", enabled: true, clicks: 11 },
  { id: 3, title: "Let’s work together", url: "mailto:hello@example.com", icon: "email", color: "#7c3aed", enabled: true, clicks: 7 },
];

type NavigationItem = [label: string, icon: IconType];
const navItems: NavigationItem[] = [
  ["Links", FiLink], ["Shop", FiShoppingBag], ["Design", FiSliders], ["Audience", FiUsers],
  ["Waitlist", FiClock], ["Challenge", FiStar], ["Insights", FiBarChart2],
];
const growItems: NavigationItem[] = [
  ["Share", FiShare2], ["Email capture", FiMail], ["QR code", FiGrid],
];
const navGroups: { title: string; items: NavigationItem[] }[] = [
  { title: "My page", items: navItems }, { title: "Grow", items: growItems },
];
const mobileItems = [navItems[0], navItems[2], growItems[0], growItems[2]];
const navLabels: Record<string, string> = {
  Links: "Tautan", Shop: "Produk", Design: "Tampilan", Audience: "Audiens",
  Waitlist: "Daftar akses", Challenge: "Challenge", Insights: "Analytics",
  Share: "Bagikan", "Email capture": "Form email", "QR code": "Kode QR",
};
const sectionDescriptions: Record<string, string> = {
  Links: "Atur profil dan tujuan setiap tautanmu.",
  Design: "Pilih tampilan yang sesuai dengan brand kamu.",
  Insights: "Lihat kunjungan, klik, dan sumber traffic.",
  Waitlist: "Kelola pendaftar akses awal NEMU Link Bio.",
  Challenge: "Lihat peserta dan konten yang didaftarkan.",
  Shop: "Kelola produk yang tampil di profilmu.",
  Audience: "Kelola orang yang mengikuti kabar darimu.",
  Share: "Bagikan profilmu dengan satu tautan.",
  "QR code": "Bawa profilmu ke kemasan, meja, atau kartu nama.",
  "Email capture": "Atur formulir email di halaman profil.",
};

function ThemePreview({ theme, selected, onClick, compact = false }: { theme: Theme; selected?: boolean; onClick?: () => void; compact?: boolean }) {
  return (
    <button
      className={`theme-card ${selected ? "selected" : ""} ${compact ? "compact" : ""}`}
      onClick={onClick}
      aria-label={`Select ${theme.name} theme`}
      aria-pressed={selected}
      type="button"
    >
      <div className={`mini-profile pattern-${theme.pattern ?? "none"}`} style={{ background: theme.bg, color: theme.text }}>
        <div className="mini-avatar" />
        <strong>{theme.name}</strong>
        <span>Creator · Storyteller</span>
        <div className="mini-socials">•　•　•</div>
        {[1, 2, 3].map((n) => (
          <i key={n} style={{ background: theme.button, color: theme.buttonText, borderColor: theme.pattern === "outline" ? theme.text : "transparent" }} />
        ))}
      </div>
      {!compact && <span className="theme-label">{theme.name}</span>}
      {selected && <b className="selected-check">✓</b>}
    </button>
  );
}

function Onboarding({
  onComplete,
}: {
  onComplete: (data: { theme: string; links: LinkItem[]; name: string; bio: string; profileImage: string }) => void;
}) {
  const [step, setStep] = useState(0);
  const [theme, setTheme] = useState("sunset");
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(["instagram"]);
  const [platformValues, setPlatformValues] = useState<Record<string, string>>({});
  const [extraLinks, setExtraLinks] = useState(["", "", ""]);
  const [name, setName] = useState("nemuai");
  const [bio, setBio] = useState("");
  const [profileImage, setProfileImage] = useState("");
  const onboardingFileRef = useRef<HTMLInputElement>(null);

  const loadProfileImage = (file?: File) => {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => setProfileImage(String(reader.result));
    reader.readAsDataURL(file);
  };

  const finish = () => {
    const selectedLinks = selectedPlatforms.map((id, index) => {
      const platform = platforms.find((p) => p.id === id)!;
      const value = platformValues[id] || "";
      const url = value.startsWith("http") ? value : value ? `https://${platform.id}.com/${value.replace("@", "")}` : "#";
      return { id: Date.now() + index, title: platform.name, url, icon: platform.icon, color: platform.color, enabled: true, clicks: 0 };
    });
    const extras = extraLinks
      .filter(Boolean)
      .map((url, index) => ({ id: Date.now() + 100 + index, title: `My link ${index + 1}`, url, icon: "external", color: "#171717", enabled: true, clicks: 0 }));
    onComplete({ theme, links: [...selectedLinks, ...extras], name, bio, profileImage });
  };

  const next = () => {
    if (step < 3) setStep(step + 1);
    else finish();
  };

  return (
    <main className="onboarding">
      <header className="onboarding-top">
        <button className="text-button" onClick={() => step > 0 && setStep(step - 1)} disabled={step === 0}>Back</button>
        <div className="progress-track"><span style={{ width: `${25 * (step + 1)}%` }} /></div>
        <button className="text-button" onClick={step === 3 ? finish : next}>Skip</button>
      </header>

      <section className={`step-panel ${step === 0 ? "theme-step" : ""}`}>
        {step === 0 && (
          <>
            <div className="step-heading">
              <span className="eyebrow">MAKE IT YOURS</span>
              <h1>Select a theme</h1>
              <p>Pick the style that feels right. You can change it any time.</p>
            </div>
            <div className="theme-grid">
              {themes.map((item) => <ThemePreview key={item.id} theme={item} selected={theme === item.id} onClick={() => setTheme(item.id)} />)}
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <div className="step-heading">
              <span className="eyebrow">YOUR CORNERS OF THE INTERNET</span>
              <h1>Which platforms are you on?</h1>
              <p>Pick up to five to get started. You can update these later.</p>
            </div>
            <div className="platform-grid">
              {platforms.map((platform) => {
                const selected = selectedPlatforms.includes(platform.id);
                return (
                  <button
                    type="button"
                    key={platform.id}
                    className={`platform-card ${selected ? "selected" : ""}`}
                    onClick={() => setSelectedPlatforms((items) => selected ? items.filter((i) => i !== platform.id) : items.length < 5 ? [...items, platform.id] : items)}
                  >
                    <span style={{ background: platform.brandBg ?? platform.color }}><SocialIcon name={platform.icon} /></span>
                    <strong>{platform.name}</strong>
                    {selected && <b>✓</b>}
                  </button>
                );
              })}
            </div>
          </>
        )}

        {step === 2 && (
          <div className="form-step">
            <div className="step-heading">
              <span className="eyebrow">THE GOOD STUFF</span>
              <h1>Add your links</h1>
              <p>Connect your selected platforms and add anything else you want to share.</p>
            </div>
            <div className="link-form-group">
              <h3>Your selections</h3>
              {selectedPlatforms.map((id) => {
                const platform = platforms.find((p) => p.id === id)!;
                return (
                  <label className="url-row" key={id}>
                    <span style={{ background: platform.brandBg ?? platform.color }}><SocialIcon name={platform.icon} /></span>
                    <input value={platformValues[id] ?? ""} onChange={(e) => setPlatformValues({ ...platformValues, [id]: e.target.value })} placeholder={platform.placeholder} />
                  </label>
                );
              })}
              <h3>Additional links</h3>
              {extraLinks.map((value, index) => (
                <label className="url-row" key={index}>
                  <span className="generic-icon">↗</span>
                  <input value={value} onChange={(e) => setExtraLinks(extraLinks.map((item, i) => i === index ? e.target.value : item))} placeholder="https://your-link.com" />
                </label>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="form-step profile-step">
            <div className="step-heading">
              <span className="eyebrow">ONE LAST DETAIL</span>
              <h1>Add profile details</h1>
              <p>Add your profile image, display name, and a short bio.</p>
            </div>
            <button type="button" className={`avatar-uploader ${profileImage ? "has-image" : ""}`} style={profileImage ? { backgroundImage: `url(${profileImage})` } : undefined} aria-label="Upload profile image" onClick={() => onboardingFileRef.current?.click()}>
              {profileImage ? "" : <span>NF</span>}<b>+</b>
            </button>
            <input ref={onboardingFileRef} className="visually-hidden" type="file" accept="image/*" onChange={(event) => loadProfileImage(event.target.files?.[0])} />
            <label className="floating-field">
              <span>Display name</span>
              <input value={name} onChange={(e) => setName(e.target.value)} />
            </label>
            <label className="floating-field bio-field">
              <span>Bio</span>
              <textarea maxLength={160} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Creator, builder, and curious human." />
              <small>{bio.length}/160</small>
            </label>
          </div>
        )}
      </section>

      <footer className="onboarding-footer">
        <span>Privacy · Terms</span>
        <button className="primary-button" onClick={next} disabled={step === 1 && selectedPlatforms.length === 0}>
          {step === 3 ? "Build my page" : "Continue"} <b>→</b>
        </button>
        <span>Buatan Indonesia 🇮🇩</span>
      </footer>
    </main>
  );
}

function PublicPreview({
  theme,
  name,
  bio,
  links,
  profileImage,
  products = [],
  emailCapture = false,
  onLinkClick,
  onSubscribe,
  onCopyLink,
}: {
  theme: Theme;
  name: string;
  bio: string;
  links: LinkItem[];
  profileImage?: string;
  products?: ProductItem[];
  emailCapture?: boolean;
  onCopyLink: () => void;
  onLinkClick?: (id: number) => void;
  onSubscribe?: (email: string) => void;
}) {
  const [email, setEmail] = useState("");
  return (
    <div className={`public-preview pattern-${theme.pattern ?? "none"}`} style={{ background: theme.bg, color: theme.text }}>
      <div className={styles.previewBrand}>
        <BrandLockup size="mini" inheritColor />
        <button aria-label="Copy profile link" onClick={onCopyLink}><FiShare2 aria-hidden="true" /></button>
      </div>
      <div className={styles.previewIdentity}>
        <div className={`preview-avatar ${profileImage ? "has-image" : ""}`} style={profileImage ? { backgroundImage: `url(${profileImage})` } : undefined}>{profileImage ? "" : (name || "N").slice(0, 2).toUpperCase()}</div>
        <h2>@{name || "yourname"}</h2>
      </div>
      {bio && <p className={styles.previewBio}>{bio}</p>}
      <div className="preview-socials" hidden>
        {links.filter((link) => link.enabled && link.kind !== "collection" && ["instagram", "tiktok", "linkedin", "youtube", "facebook", "x", "threads", "whatsapp"].includes(link.icon)).slice(0, 6).map((link) => (
          <a key={link.id} href={link.url || "#"} target="_blank" rel="noreferrer" aria-label={link.title || link.icon} onClick={() => onLinkClick?.(link.id)}><SocialIcon name={link.icon} title={link.title} /></a>
        ))}
      </div>
      <div className="preview-links">
        {groupNemuLinks(links.filter((link) => link.enabled)).map((group) => <Fragment key={group.title || "all"}>
          {group.title && <h3 className="preview-collection">{group.title}</h3>}
          {group.links.map((link) => link.kind === "collection" ? (
          <h3 className="preview-collection" key={link.id}>{link.title || "Collection"}</h3>
        ) : (
            <a
              key={link.id}
              className={link.featured ? "is-featured" : undefined}
              href={link.url || "#"}
              target={link.url?.startsWith("http") ? "_blank" : undefined}
              rel="noreferrer"
              style={{ background: theme.button, color: theme.buttonText, borderColor: theme.pattern === "outline" ? theme.text : "transparent" }}
              onClick={(event) => {
                if (!link.url || link.url === "https://" || link.url === "#") event.preventDefault();
                onLinkClick?.(link.id);
              }}
            >
              <span
                className={link.image ? "preview-link-image" : undefined}
                style={link.image ? { backgroundImage: `url(${link.image})` } : undefined}
              >
                {link.image ? null : <SocialIcon name={link.icon} title={link.title} />}
              </span>
              <strong>{link.featured && <small className="featured-badge">{link.badge || "Fitur Baru"}</small>}{link.title || destinationLabel(link.url) || "Buka tautan"}{!link.featured && link.title && <small>{destinationLabel(link.url)}</small>}</strong><FiArrowUpRight aria-hidden="true" />
            </a>
          ))}</Fragment>)}
        {products.filter((product) => product.enabled).map((product) => (
          <a key={product.id} href={product.url || "#"} target="_blank" rel="noreferrer" className="product-preview-link" style={{ background: theme.button, color: theme.buttonText, borderColor: theme.pattern === "outline" ? theme.text : "transparent" }}>
            <span><FiShoppingBag aria-hidden="true" /></span><strong>{product.title}<small>{product.price}</small></strong><FiArrowUpRight aria-hidden="true" />
          </a>
        ))}
      </div>
      {emailCapture && (
        <form className="preview-email" onSubmit={(event) => { event.preventDefault(); if (email.includes("@")) { onSubscribe?.(email); setEmail(""); } }}>
          <strong>Stay in the loop</strong>
          <div><input aria-label="Email address" value={email} onChange={(event) => setEmail(event.target.value)} type="email" required placeholder="you@email.com" /><button type="submit">Join</button></div>
        </form>
      )}

    </div>
  );
}

function Dashboard({
  initial,
  onReset,
}: {
  initial: Omit<ProfileData, "complete">;
  onReset: () => void;
}) {
  const [activeNav, setActiveNav] = useState("Links");
  const [themeId, setThemeId] = useState(initial.theme);
  const [links, setLinks] = useState<LinkItem[]>(initial.links ?? starterLinks);
  const [name, setName] = useState(initial.name || "nemuai");
  const [bio, setBio] = useState(initial.bio);
  const [profileImage, setProfileImage] = useState(initial.profileImage ?? "");
  const [archive, setArchive] = useState<LinkItem[]>(initial.archive ?? []);
  const [products, setProducts] = useState<ProductItem[]>(initial.products ?? [
    { id: 101, title: "Creator Starter Pack", price: "Rp99.000", url: "https://example.com", enabled: true },
  ]);
  const [subscribers, setSubscribers] = useState<Subscriber[]>(initial.subscribers ?? []);
  const [emailCapture, setEmailCapture] = useState(initial.emailCapture ?? false);
  const [publicId, setPublicId] = useState(PUBLIC_PROFILE_ID);
  const [showArchive, setShowArchive] = useState(false);
  const [mobilePreview, setMobilePreview] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [saveState, setSaveState] = useState<"waiting" | "saving" | "saved" | "error">("waiting");
  const [saveVersion, setSaveVersion] = useState(0);
  const [waitlistEntries, setWaitlistEntries] = useState<WaitlistEntry[]>([]);
  const [waitlistLoading, setWaitlistLoading] = useState(false);
  const [waitlistError, setWaitlistError] = useState("");
  const [waitlistVersion, setWaitlistVersion] = useState(0);
  const [challengeEntries, setChallengeEntries] = useState<ChallengeEntry[]>([]);
  const [challengeLoading, setChallengeLoading] = useState(false);
  const [challengeError, setChallengeError] = useState("");
  const [challengeVersion, setChallengeVersion] = useState(0);
  const [trafficProfiles, setTrafficProfiles] = useState<Record<string, TrafficStats>>({});
  const [trafficLoading, setTrafficLoading] = useState(false);
  const [trafficError, setTrafficError] = useState("");
  const [trafficUpdatedAt, setTrafficUpdatedAt] = useState<Date | null>(null);
  const [trafficVersion, setTrafficVersion] = useState(0);
  const [clickPerformanceRange, setClickPerformanceRange] = useState<ClickPerformanceRange>("daily");
  const [channelRange, setChannelRange] = useState<ChannelRange>("last7");
  const [channelDate, setChannelDate] = useState("");
  const [channelMonth, setChannelMonth] = useState("");
  const [channelDetail, setChannelDetail] = useState("all");
  const [linkSource, setLinkSource] = useState("all");
  const [channelDates, setChannelDates] = useState<string[]>([]);
  const nextId = useRef(Math.max(10_000, ...[...(initial.links ?? []), ...(initial.archive ?? []), ...(initial.products ?? [])].map((item) => item.id)));
  const newTitleToFocus = useRef<number | null>(null);
  const toolsDialog = useRef<HTMLDialogElement>(null);
  const previewTrigger = useRef<HTMLButtonElement>(null);
  const closePreviewButton = useRef<HTMLButtonElement>(null);
  const editorPanel = useRef<HTMLElement>(null);
  const profileFileRef = useRef<HTMLInputElement>(null);
  const theme = themes.find((item) => item.id === themeId) ?? themes[1];
  const publicUrl = `${PUBLIC_PROFILE_ORIGIN}/${PUBLIC_PROFILE_ID}`;
  const selectSection = (section: string) => {
    setActiveNav(section);
    toolsDialog.current?.close();
    editorPanel.current?.scrollTo(0, 0);
    if (window.matchMedia("(max-width: 820px)").matches) window.scrollTo(0, 0);
  };
  useEffect(() => {
    if (!mobilePreview) return;
    closePreviewButton.current?.focus();
    const desktop = window.matchMedia("(min-width: 1181px)");
    const closeOnDesktop = () => { if (desktop.matches) setMobilePreview(false); };
    desktop.addEventListener("change", closeOnDesktop);
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobilePreview(false);
        requestAnimationFrame(() => previewTrigger.current?.focus());
      }
    };
    window.addEventListener("keydown", onEscape);
    return () => {
      window.removeEventListener("keydown", onEscape);
      desktop.removeEventListener("change", closeOnDesktop);
    };
  }, [mobilePreview]);

  const emptyTraffic: TrafficStats = {
    total: 0,
    today: 0,
    last7Days: 0,
    daily: [],
    channels: [],
    clicks: { total: 0, today: 0, last7Days: 0, daily: [], weekly: [], monthly: [], links: [] },
  };
  const reportProfiles = trackedProfiles.map((profile) => ({
    ...profile,
    stats: trafficProfiles[profile.slug] ?? emptyTraffic,
  }));
  const totals = reportProfiles.reduce((sum, { stats }) => ({
    views: sum.views + stats.total,
    todayViews: sum.todayViews + stats.today,
    clicks: sum.clicks + stats.clicks.total,
    todayClicks: sum.todayClicks + stats.clicks.today,
  }), { views: 0, todayViews: 0, clicks: 0, todayClicks: 0 });
  const nemuTraffic = trafficProfiles["nemu-ai"] ?? emptyTraffic;
  const nemuLinkClickCounts = new Map(
    nemuTraffic.clicks.links
      .filter((entry) => entry.linkType === "link")
      .map((entry) => [entry.linkId, entry.clicks]),
  );
  const combinedDaily = Array.from({ length: 7 }, (_, index) => ({
    label: reportProfiles.find(({ stats }) => stats.daily[index])?.stats.daily[index].label ?? "",
    views: reportProfiles.reduce((sum, { stats }) => sum + (stats.daily[index]?.views ?? 0), 0),
  }));
  const maxDailyViews = Math.max(1, ...combinedDaily.map((day) => day.views));
  const channelOrder = ["instagram", "tiktok", "youtube", "facebook", "x", "threads", "direct", "other"];
  const channelLabels: Record<string, string> = {
    instagram: "Instagram",
    tiktok: "TikTok",
    youtube: "YouTube",
    facebook: "Facebook",
    x: "X",
    threads: "Threads",
    direct: "Direct",
    other: "Lainnya",
  };
  const channelRows = channelOrder.map((channel) => ({
    channel,
    label: channelLabels[channel],
    values: reportProfiles.map(({ stats }) => stats.channels.find((entry) => entry.channel === channel) ?? { views: 0, clicks: 0 }),
  }));
  const linkReportProfiles = reportProfiles.map(({ label, stats }) => ({
    label,
    links: (stats.clicks.linkReport ?? []).map((item) => ({
      ...item,
      selectedClicks: linkSource === "all" ? item.clicks :
        (item.channels ?? []).find((entry) => entry.channel === linkSource)?.clicks ?? 0,
    })).filter((item) => item.selectedClicks > 0).sort((a, b) => b.selectedClicks - a.selectedClicks),
  }));
  const channelTotals = reportProfiles.map((_, index) => channelRows.reduce((sum, row) => ({
    views: sum.views + row.values[index].views,
    clicks: sum.clicks + row.values[index].clicks,
  }), { views: 0, clicks: 0 }));
  const channelDailyRows = channelDates.map((date) => ({
    date,
    values: reportProfiles.map(({ stats }) => (stats.channelDaily?.find((day) => day.date === date)?.channels ?? [])
      .filter((entry) => channelDetail === "all" || entry.channel === channelDetail)
      .reduce((sum, entry) => ({ views: sum.views + entry.views, clicks: sum.clicks + entry.clicks }), { views: 0, clicks: 0 })),
  })).reverse();
  const clickSeries = reportProfiles.map(({ stats }) => stats.clicks[clickPerformanceRange] ?? []);
  const periods = new Map(clickSeries.flat().map((entry) => [entry.date, entry.label]));
  const clickPerformanceRows = Array.from(periods.keys()).sort().map((date) => {
    const counts = clickSeries.map((series) => series.find((entry) => entry.date === date)?.clicks ?? 0);
    return { date, label: periods.get(date), counts, total: counts.reduce((sum, clicks) => sum + clicks, 0) };
  });
  const maxClickPerformance = Math.max(1, ...clickPerformanceRows.flatMap((entry) => entry.counts));
  const clickPerformanceTotals = clickSeries.map((series) => series.reduce((sum, row) => sum + row.clicks, 0));
  const periodClicks = clickPerformanceTotals.reduce((sum, clicks) => sum + clicks, 0);

  useEffect(() => {
    queueMicrotask(() => {
      localStorage.setItem("linkspark-public-id", PUBLIC_PROFILE_ID);
      localStorage.removeItem("linkspark-edit-token");
      setPublicId(PUBLIC_PROFILE_ID);
    });
  }, []);

  useEffect(() => {
    const savedProfile = {
      theme: themeId,
      links,
      name,
      bio,
      profileImage,
      archive,
      products,
      subscribers,
      emailCapture,
      publicId,
      complete: true,
    };
    localStorage.setItem("linkspark-profile", JSON.stringify(savedProfile));
    if (!publicId) return;
    queueMicrotask(() => setSaveState("waiting"));
    let cancelled = false;
    const syncTimer = window.setTimeout(() => {
      setSaveState("saving");
      void fetchAdminResource("/api/profile", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ publicId, profile: savedProfile }),
      }).then((response) => {
        if (!response.ok) throw new Error("Save failed");
        if (!cancelled) setSaveState("saved");
      }).catch(() => { if (!cancelled) setSaveState("error"); });
    }, 700);
    return () => { cancelled = true; window.clearTimeout(syncTimer); };
  }, [themeId, links, name, bio, profileImage, archive, products, subscribers, emailCapture, publicId, saveVersion]);

  useEffect(() => {
    if (activeNav !== "Waitlist") return;
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      setWaitlistLoading(true);
      setWaitlistError("");

      void fetchAdminResource("/api/waitlist")
        .then(async (response) => {
          const result = (await response.json()) as { entries?: WaitlistEntry[]; error?: string };
          if (!response.ok) throw new Error(result.error || "Unable to load waitlist.");
          if (!cancelled) setWaitlistEntries(result.entries ?? []);
        })
        .catch((error) => {
          if (!cancelled) setWaitlistError(error instanceof Error ? error.message : "Unable to load waitlist.");
        })
        .finally(() => {
          if (!cancelled) setWaitlistLoading(false);
        });
    });

    return () => {
      cancelled = true;
    };
  }, [activeNav, waitlistVersion]);

  useEffect(() => {
    if (activeNav !== "Challenge") return;
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      setChallengeLoading(true);
      setChallengeError("");

      void fetchAdminResource("/api/challenge")
        .then(async (response) => {
          const result = (await response.json()) as { entries?: ChallengeEntry[]; error?: string };
          if (!response.ok) throw new Error(result.error || "Unable to load challenge submissions.");
          if (!cancelled) setChallengeEntries(result.entries ?? []);
        })
        .catch((error) => {
          if (!cancelled) setChallengeError(error instanceof Error ? error.message : "Unable to load challenge submissions.");
        })
        .finally(() => {
          if (!cancelled) setChallengeLoading(false);
        });
    });

    return () => {
      cancelled = true;
    };
  }, [activeNav, challengeVersion]);

  useEffect(() => {
    if (activeNav !== "Insights") return;
    let cancelled = false;
    let inFlight = false;
    let activeController: AbortController | null = null;

    const loadTraffic = async (showLoading: boolean) => {
      if (cancelled || inFlight) return;
      inFlight = true;
      activeController = new AbortController();
      if (showLoading) setTrafficLoading(true);
      setTrafficError("");

      try {
        const query = new URLSearchParams({ channelRange, channelDate, channelMonth });
        const response = await fetchAdminResource(`/api/analytics?${query}`, {
          signal: activeController.signal,
        });
        const result = (await response.json()) as TrafficResponse;
        if (!response.ok) throw new Error(result.error || "Unable to load traffic.");
        if (!cancelled) {
          setTrafficProfiles(result.profiles ?? {});
          setChannelDates(result.channelPeriod?.dates ?? []);
          setTrafficUpdatedAt(new Date());
        }
      } catch (error) {
        if (!cancelled && !(error instanceof DOMException && error.name === "AbortError")) {
          setTrafficError(error instanceof Error ? error.message : "Unable to load traffic.");
        }
      } finally {
        inFlight = false;
        if (!cancelled && showLoading) setTrafficLoading(false);
      }
    };

    const refreshVisibleTraffic = () => {
      if (document.visibilityState === "visible") void loadTraffic(false);
    };

    queueMicrotask(() => void loadTraffic(true));
    const refreshTimer = window.setInterval(refreshVisibleTraffic, 30_000);
    window.addEventListener("focus", refreshVisibleTraffic);
    document.addEventListener("visibilitychange", refreshVisibleTraffic);

    return () => {
      cancelled = true;
      activeController?.abort();
      window.clearInterval(refreshTimer);
      window.removeEventListener("focus", refreshVisibleTraffic);
      document.removeEventListener("visibilitychange", refreshVisibleTraffic);
    };
  }, [activeNav, trafficVersion, channelRange, channelDate, channelMonth]);

  const addLink = () => {
    const id = ++nextId.current;
    newTitleToFocus.current = id;
    setLinks((items) => [{ id, title: "New link", url: "https://", icon: "external", color: "#171717", enabled: true, clicks: 0 }, ...items]);
  };

  const updateLink = (id: number, update: Partial<LinkItem>) => {
    setLinks((items) => items.map((item) => item.id === id ? { ...item, ...update } : item));
  };

  const addCollection = () => {
    const id = ++nextId.current;
    newTitleToFocus.current = id;
    setLinks((items) => [...items, { id, title: "New collection", url: "#", icon: "external", color: "#7c2cff", enabled: true, clicks: 0, kind: "collection" }]);
  };

  const archiveLink = (id: number) => {
    const item = links.find((link) => link.id === id);
    if (!item) return;
    setArchive((items) => [item, ...items]);
    setLinks((items) => items.filter((link) => link.id !== id));
    setToast("Link moved to archive");
    setTimeout(() => setToast(""), 1800);
  };

  const moveLink = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= links.length) return;
    setLinks((items) => {
      const next = [...items];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const uploadProfileImage = (file?: File) => {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => setProfileImage(String(reader.result));
    reader.readAsDataURL(file);
  };

  const recordClick = (id: number) => {
    setLinks((items) => items.map((item) => item.id === id ? { ...item, clicks: item.clicks + 1 } : item));
  };

  const addSubscriber = (email: string) => {
    if (subscribers.some((subscriber) => subscriber.email.toLowerCase() === email.toLowerCase())) {
      setToast("Email already subscribed");
    } else {
      setSubscribers((items) => [{ email, joined: new Date().toLocaleDateString("en-GB") }, ...items]);
      setToast("Subscriber added");
    }
    setTimeout(() => setToast(""), 1800);
  };

  const copyProfile = async () => {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setToast("Profile link copied");
    } catch {
      setToast("Copy unavailable. Select your URL in Share.");
    }
    setTimeout(() => setToast(""), 1800);
  };

  const downloadQr = () => {
    const svg = document.getElementById("profile-qr");
    if (!svg) return;
    const blob = new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml" });
    const anchor = document.createElement("a");
    anchor.href = URL.createObjectURL(blob);
    anchor.download = `${name || "nemu-link-bio"}-qr.svg`;
    anchor.click();
    URL.revokeObjectURL(anchor.href);
  };

  const downloadWaitlist = () => {
    const escapeCell = (value: string) => `"${value.replaceAll('"', '""')}"`;
    const rows = [
      ["Name", "Email", "Joined", "Source"],
      ...waitlistEntries.map((entry) => [
        entry.name,
        entry.email,
        new Date(entry.createdAt).toLocaleString("id-ID"),
        entry.source,
      ]),
    ];
    const csv = rows.map((row) => row.map(escapeCell).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const anchor = document.createElement("a");
    anchor.href = URL.createObjectURL(blob);
    anchor.download = `nemu-waitlist-${new Date().toISOString().slice(0, 10)}.csv`;
    anchor.click();
    URL.revokeObjectURL(anchor.href);
  };

  const downloadChallenge = () => {
    const escapeCell = (value: string) => `"${value.replaceAll('"', '""')}"`;
    const rows = [
      ["Nama", "WhatsApp", "Email", "Domisili", "Username", "Platform", "Link Konten", "Tanggal Publikasi", "Konsep", "Tanggal Daftar"],
      ...challengeEntries.map((entry) => [
        entry.fullName,
        entry.whatsapp,
        entry.email ?? "",
        entry.domicile ?? "",
        entry.socialUsername,
        entry.platform,
        entry.contentUrl,
        entry.publishedAt,
        entry.contentConcept ?? "",
        new Date(entry.createdAt).toLocaleString("id-ID"),
      ]),
    ];
    const csv = rows.map((row) => row.map(escapeCell).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const anchor = document.createElement("a");
    anchor.href = URL.createObjectURL(blob);
    anchor.download = `nemu-challenge-${new Date().toISOString().slice(0, 10)}.csv`;
    anchor.click();
    URL.revokeObjectURL(anchor.href);
  };

  return (
    <main className={`dashboard ${styles.workspace}`} data-section={activeNav}>
      <aside className="sidebar" inert={mobilePreview}>
        <Link href="/" className={styles.brand}>
          <BrandLockup size="compact" />
        </Link>
        <nav aria-label="Workspace">
          {navGroups.map(({ title, items }) => (
            <div key={title}>
              <p>{title === "My page" ? "HALAMAN SAYA" : "BAGIKAN & TUMBUH"}</p>
              {items.map(([label, Icon]) => (
                <button key={label} className={activeNav === label ? "active" : ""} aria-current={activeNav === label ? "page" : undefined} onClick={() => selectSection(label)}>
                  <Icon aria-hidden="true" />{navLabels[label] || label}
                </button>
              ))}
            </div>
          ))}
        </nav>
        <footer className={styles.sidebarFooter}>
          <button onClick={onReset}><FiRotateCcw aria-hidden="true" />Atur ulang profil</button>
          <Link href="/auth/signout"><FiLogOut aria-hidden="true" />Keluar</Link>
        </footer>
      </aside>

      <nav className="mobile-bottom-nav" aria-label="Mobile navigation" inert={mobilePreview}>
        {mobileItems.map(([item, Icon]) => (
          <button key={item} className={activeNav === item ? "active" : ""} aria-current={activeNav === item ? "page" : undefined} onClick={() => selectSection(item)}>
            <Icon aria-hidden="true" /><b>{navLabels[item] || item}</b>
          </button>
        ))}
        <button className={mobileMenuOpen || !mobileItems.some(([label]) => label === activeNav) ? "active" : ""} onClick={() => { toolsDialog.current?.showModal(); setMobileMenuOpen(true); }} aria-haspopup="dialog" aria-expanded={mobileMenuOpen} aria-controls="editor-tools">
          <FiMoreHorizontal aria-hidden="true" /><b>Lainnya</b>
        </button>
      </nav>

      <dialog id="editor-tools" ref={toolsDialog} className={styles.toolsDialog} onClose={() => setMobileMenuOpen(false)} onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }} aria-labelledby="editor-tools-title">
        <section className="mobile-menu-sheet">
          <div><strong id="editor-tools-title">Semua menu</strong><button onClick={() => toolsDialog.current?.close()} aria-label="Close menu"><FiX /></button></div>
          <nav>
            {[...navItems, ...growItems].map(([item, Icon]) => (
              <button key={item} className={activeNav === item ? "active" : ""} aria-current={activeNav === item ? "page" : undefined} onClick={() => selectSection(item)}>
                <Icon aria-hidden="true" /><b>{navLabels[item] || item}</b>
              </button>
            ))}
          </nav>
          <button className="mobile-reset" onClick={() => { toolsDialog.current?.close(); onReset(); }}>Restart onboarding</button>
          <Link className="mobile-signout" href="/auth/signout">Sign out</Link>
        </section>
      </dialog>

      <section className="editor" ref={editorPanel} inert={mobilePreview}>
        <header className="editor-header">
          <div className={styles.headerTitle}><h1>{navLabels[activeNav] || activeNav}</h1><p>{sectionDescriptions[activeNav]}</p></div>
          <div className="header-actions">
            <span className={styles.saveStatus} data-state={saveState} role="status">{saveState === "saved" ? <FiCheck aria-hidden="true" /> : <i aria-hidden="true" />}<span>{saveState === "saved" ? "Tersimpan" : saveState === "error" ? "Gagal menyimpan" : saveState === "saving" ? "Menyimpan…" : "Menyiapkan…"}</span>{saveState === "error" && <button onClick={() => setSaveVersion((value) => value + 1)}>Coba lagi</button>}</span>
            <button className={styles.previewTrigger} ref={previewTrigger} aria-label="Preview page" aria-expanded={mobilePreview} aria-controls="page-preview" onClick={() => setMobilePreview(true)}><FiEye aria-hidden="true" /><b>Pratinjau</b></button>
            <button onClick={copyProfile} aria-label="Copy profile link"><FiCopy aria-hidden="true" /><b>Salin link</b></button>
          </div>
        </header>

        {activeNav === "Links" && (
          <div className="links-editor">
            <div className={styles.publicAddress}><span><FiGlobe aria-hidden="true" />HALAMAN PUBLIK KAMU</span><a href={publicUrl} target="_blank" rel="noreferrer">{publicUrl.replace("https://", "")}<FiArrowUpRight aria-hidden="true" /></a></div>
            <section className={styles.profile} aria-label="Edit profile">
              <button className={`profile-thumb ${profileImage ? "has-image" : ""}`} style={profileImage ? { backgroundImage: `url(${profileImage})` } : undefined} onClick={() => profileFileRef.current?.click()} aria-label="Change profile image">{profileImage ? "" : (name || "N").slice(0, 2).toUpperCase()}<i><FiEdit3 aria-hidden="true" /></i></button>
              <input ref={profileFileRef} hidden type="file" accept="image/*" onChange={(event) => uploadProfileImage(event.target.files?.[0])} />
              <div>
                <label>Nama profil<input value={name} onChange={(e) => setName(e.target.value.replace(/\s/g, "").slice(0, 24))} aria-label="Profile username" /></label>
                <label>Bio<textarea value={bio} onChange={(e) => setBio(e.target.value.slice(0, 160))} maxLength={160} rows={3} placeholder="Ceritakan profilmu secara singkat" aria-label="Profile bio" /></label>
              </div>
            </section>

            <div className={styles.linkHeading}>
              <div><h2>Tautanmu</h2><p className={styles.linkHint}>Ubah judul, tujuan, dan urutannya di sini.</p></div>
              <button className={styles.addLink} onClick={addLink}><FiPlus aria-hidden="true" />Tambah tautan</button>
            </div>
            <div className={styles.secondaryActions}>
              <button onClick={addCollection}><FiFolderPlus aria-hidden="true" />Tambah kategori</button>
              <button onClick={() => setShowArchive((open) => !open)} aria-expanded={showArchive}><FiArchive aria-hidden="true" />Arsip ({archive.length})</button>
            </div>

            {showArchive && (
              <div className="archive-panel">
                <div className="section-title"><div><h2>Arsip tautan</h2><p>Pulihkan tautan yang ingin ditampilkan kembali.</p></div><button onClick={() => setShowArchive(false)} aria-label="Close archive"><FiX /></button></div>
                {archive.length === 0 ? <p className="archive-empty">Belum ada tautan di arsip.</p> : archive.map((item) => (
                  <div className="archive-item" key={item.id}>
                    <SocialIcon name={item.icon} title={item.title} /><strong>{item.title}</strong>
                    <button onClick={() => { setLinks((linksNow) => [...linksNow, item]); setArchive((items) => items.filter((entry) => entry.id !== item.id)); }}>Pulihkan</button>
                    <button onClick={() => setArchive((items) => items.filter((entry) => entry.id !== item.id))}>Hapus permanen</button>
                  </div>
                ))}
              </div>
            )}

            <div className="link-stack">
              {links.length === 0 && <p className={styles.emptyLinks}>Tambahkan tautan pertamamu agar tampil di halaman profil.</p>}
              {links.map((link, index) => (
                <article className={styles.linkCard} key={link.id}>
                  <div className={styles.cardFields}>
                    <span className={styles.platform} style={{ color: link.color }}>{link.kind === "collection" ? <FiFolderPlus aria-hidden="true" /> : <SocialIcon name={link.icon} title={link.title} />}</span>
                    <div>
                      <label>Judul tautan<input ref={(input) => {
                        if (input && newTitleToFocus.current === link.id) {
                          newTitleToFocus.current = null;
                          input.focus();
                          input.select();
                        }
                      }} value={link.title} onChange={(e) => updateLink(link.id, { title: e.target.value })} /></label>
                      {link.kind !== "collection" && <label>URL<input inputMode="url" value={link.url} onChange={(e) => updateLink(link.id, { url: e.target.value })} /></label>}
                    </div>
                  </div>
                  <div className={styles.cardTools}>
                    <button className={styles.visibility} role="switch" aria-checked={link.enabled} aria-label={`Show ${link.title} on profile`} onClick={() => updateLink(link.id, { enabled: !link.enabled })}>
                      <i aria-hidden="true" />{link.enabled ? "Tampil" : "Tersembunyi"}
                    </button>
                    {trafficUpdatedAt && link.kind !== "collection" && <span className={styles.clickCount}>{nemuLinkClickCounts.get(String(link.id)) ?? 0} clicks</span>}
                    <div>
                      {link.kind !== "collection" && <button aria-pressed={Boolean(link.featured)} aria-label={`Feature ${link.title}`} title="Feature link" onClick={() => updateLink(link.id, { featured: !link.featured })}><FiStar /></button>}
                      <button onClick={() => moveLink(index, -1)} disabled={index === 0} aria-label={`Move ${link.title} up`} title="Move up"><FiArrowUp /></button>
                      <button onClick={() => moveLink(index, 1)} disabled={index === links.length - 1} aria-label={`Move ${link.title} down`} title="Move down"><FiArrowDown /></button>
                      <button onClick={() => archiveLink(link.id)} aria-label={`Archive ${link.title}`} title="Archive"><FiArchive /></button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {activeNav === "Design" && (
          <div className="design-editor">
            <div className="section-title"><div><h2>Pilih tampilanmu</h2><p>Warna dan tema yang sesuai dengan brand kamu.</p></div><span>{themes.length} tema</span></div>
            <div className="dashboard-theme-grid">
              {themes.map((item) => <ThemePreview key={item.id} theme={item} compact selected={themeId === item.id} onClick={() => setThemeId(item.id)} />)}
            </div>
          </div>
        )}

        {activeNav === "Insights" && (
          <div className="insights-panel">
            <div className="insights-live-bar">
              <span><i /> DATA LIVE</span>
              <small>
                {trafficUpdatedAt
                  ? `Diperbarui ${trafficUpdatedAt.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: "Asia/Jakarta" })} WIB`
                  : "Menunggu pembaruan pertama"}
              </small>
              <button
                type="button"
                onClick={() => setTrafficVersion((version) => version + 1)}
                disabled={trafficLoading}
              >
                {trafficLoading ? "Memperbarui…" : "↻ Refresh sekarang"}
              </button>
            </div>
            <div className="metric-card">
              <span>TOTAL TRAFFIC</span>
              <strong>{totals.views.toLocaleString("id-ID")}</strong>
              <small>{totals.todayViews} kunjungan hari ini</small>
            </div>
            <div className="metric-card">
              <span>TOTAL LINK CLICKS</span>
              <strong>{totals.clicks.toLocaleString("id-ID")}</strong>
              <small>{totals.todayClicks} klik hari ini</small>
            </div>
            {reportProfiles.map(({ slug, label, stats }) => (
              <div className="metric-card" key={slug}>
                <span>{label}</span>
                <strong>{stats.total.toLocaleString("id-ID")} <em>views</em></strong>
                <small>{stats.clicks.total} klik tautan</small>
              </div>
            ))}
            <div className="chart-card">
              <div className="section-title">
                <div><h2>Traffic 7 Hari</h2><p>Gabungan kunjungan seluruh profil.</p></div>
              </div>
              {trafficLoading ? (
                <p className="analytics-state">Memuat traffic…</p>
              ) : trafficError ? (
                <p className="analytics-state error">{trafficError}</p>
              ) : (
                <div className="fake-chart">
                  {combinedDaily.map((day, index) => (
                    <i key={`${day.label}-${index}`} style={{ height: `${Math.max(5, (day.views / maxDailyViews) * 100)}%` }}>
                      <b>{day.views}</b>
                      <span>{day.label}</span>
                    </i>
                  ))}
                </div>
              )}
            </div>
            <div className="chart-card click-trend-card">
              <div className="section-title click-trend-title">
                <div>
                  <h2>Performa Klik</h2>
                  <p>Perbandingan klik tiap profil dalam zona waktu WIB.</p>
                </div>
                <div className="click-range-toggle" aria-label="Rentang performa klik">
                  {([
                    ["daily", "Harian"],
                    ["weekly", "Mingguan"],
                    ["monthly", "Bulanan"],
                  ] as Array<[ClickPerformanceRange, string]>).map(([range, label]) => (
                    <button
                      type="button"
                      key={range}
                      className={clickPerformanceRange === range ? "active" : ""}
                      aria-pressed={clickPerformanceRange === range}
                      onClick={() => setClickPerformanceRange(range)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              {trafficLoading ? (
                <p className="analytics-state">Memuat performa klik…</p>
              ) : trafficError ? (
                <p className="analytics-state error">{trafficError}</p>
              ) : (
                <>
                  <div className="click-trend-summary">
                    {trackedProfiles.map(({ slug, shortLabel }, index) => (
                      <span key={slug}><i className={slug} /> {shortLabel} <b>{clickPerformanceTotals[index].toLocaleString("id-ID")}</b></span>
                    ))}
                    <strong>{periodClicks.toLocaleString("id-ID")} klik</strong>
                  </div>
                  <div className="click-trend-scroll">
                    <div className={`click-trend-chart is-${clickPerformanceRange}`}>
                      {clickPerformanceRows.map((entry) => (
                        <div className="click-trend-column" key={entry.date}>
                          <b>{entry.total}</b>
                          <div className="click-trend-bars">
                            {entry.counts.map((clicks, index) => (
                              <i key={trackedProfiles[index].slug}
                                className={`${trackedProfiles[index].slug}${clicks === 0 ? " zero" : ""}`}
                                style={{ height: `${Math.max(2, (clicks / maxClickPerformance) * 100)}%` }}
                                title={`${trackedProfiles[index].shortLabel}: ${clicks} klik`}
                              />
                            ))}
                          </div>
                          <span>{entry.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="click-report-heading">
                    <h3>Laporan Klik {clickPerformanceRange === "daily" ? "Harian" : clickPerformanceRange === "weekly" ? "Mingguan" : "Bulanan"}</h3>
                    <p>Periode terbaru di atas. Minggu dihitung Senin–Minggu, bulan mengikuti kalender. Semua waktu dalam WIB.</p>
                  </div>
                  <div className="click-report-scroll" role="region" aria-label="Tabel laporan klik" tabIndex={0}>
                    <table className="click-report-table">
                      <caption>Jumlah klik per profil dan periode</caption>
                      <thead>
                        <tr><th scope="col">Periode</th>{trackedProfiles.map(({ slug, shortLabel }) => <th scope="col" key={slug}>{shortLabel}</th>)}<th scope="col">Total klik</th></tr>
                      </thead>
                      <tbody>
                        {[...clickPerformanceRows].reverse().map((entry, index) => (
                          <tr key={entry.date}>
                            <th scope="row">
                              {clickReportPeriod(entry.date, clickPerformanceRange)}
                              {index === 0 && <small>Berjalan · sampai pembaruan terakhir</small>}
                            </th>
                            {entry.counts.map((value, index) => <td key={trackedProfiles[index].slug}>{value.toLocaleString("id-ID")}</td>)}
                            <td><strong>{entry.total.toLocaleString("id-ID")}</strong></td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr>
                          <th scope="row">Total periode ditampilkan</th>
                          {clickPerformanceTotals.map((value, index) => <td key={trackedProfiles[index].slug}>{value.toLocaleString("id-ID")}</td>)}
                          <td>{periodClicks.toLocaleString("id-ID")}</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </>
              )}
            </div>
            <div className="chart-card click-performance-card">
              <div className="section-title">
                <div><h2>Klik per Tautan &amp; Sumber Channel</h2><p>Lihat channel asal pengunjung dan tautan yang mereka klik. Buka setiap tautan untuk rinciannya.</p></div>
              </div>
              <div className="channel-period-controls">
                <div className="channel-period-tabs" role="group" aria-label="Periode klik tautan">
                  {([
                    ["daily", "Harian"], ["last7", "Last 7 days"], ["last14", "Last 14 days"],
                    ["monthly", "Bulanan"], ["all", "Semua waktu"],
                  ] as Array<[ChannelRange, string]>).map(([range, label]) => (
                    <button type="button" key={range} aria-pressed={channelRange === range}
                      className={channelRange === range ? "active" : ""} onClick={() => setChannelRange(range)}>{label}</button>
                  ))}
                </div>
                {channelRange === "daily" && <label>Tanggal (WIB)<input type="date" aria-label="Tanggal klik tautan"
                  value={channelDate || channelDates[0] || ""} onChange={(event) => setChannelDate(event.target.value)} /></label>}
                {channelRange === "monthly" && <label>Bulan<input type="month" aria-label="Bulan klik tautan"
                  value={channelMonth || channelDates[0]?.slice(0, 7) || ""} onChange={(event) => setChannelMonth(event.target.value)} /></label>}
                <label>Sumber traffic<select aria-label="Sumber channel klik tautan" value={linkSource} onChange={(event) => setLinkSource(event.target.value)}>
                  <option value="all">Semua channel</option>{channelOrder.map((channel) => <option key={channel} value={channel}>{channelLabels[channel]}</option>)}
                </select></label>
              </div>
              <p className="channel-period-caption">
                {trafficLoading ? "Memperbarui periode…" : channelRange === "all" ? "Semua waktu" :
                  channelDates.length ? `${clickReportPeriod(channelDates[0], "daily")} – ${clickReportPeriod(channelDates.at(-1)!, "daily")} · WIB` : ""}
                {" · Periode mengikuti Analytics per Channel. Bot tersaring."}
              </p>
              {trafficLoading ? (
                <p className="analytics-state compact">Memuat klik…</p>
              ) : trafficError ? (
                <p className="analytics-state compact error">{trafficError}</p>
              ) : (
                <div className="click-profile-grid">
                  {linkReportProfiles.map(({ label: profileLabel, links: clickLinks }) => (
                    <section className="click-profile-list" key={profileLabel}>
                      <header>
                        <strong>{profileLabel}</strong>
                        <span>{clickLinks.reduce((sum, item) => sum + item.selectedClicks, 0).toLocaleString("id-ID")} klik</span>
                      </header>
                      {clickLinks.length === 0 ? (
                        <p>Belum ada klik untuk periode dan channel ini.</p>
                      ) : (
                        clickLinks.map((item) => (
                          <details className="link-source-detail" key={`${item.linkType}-${item.linkId}`}>
                            <summary>
                              <span className="link-source-title"><strong>{item.title}</strong><small title={item.url}>{item.url}</small>
                                <em>{linkSource === "all"
                                  ? (item.channels ?? []).slice(0, 3).map((entry) => `${channelLabels[entry.channel] ?? entry.channel}: ${entry.clicks}`).join(" · ")
                                  : `${channelLabels[linkSource]} · ${item.selectedClicks} klik`}</em>
                              </span>
                              <b>{item.selectedClicks.toLocaleString("id-ID")}</b><span className="link-source-chevron" aria-hidden="true">⌄</span>
                            </summary>
                            <div className="link-source-breakdown">
                              <p>Channel asal → tautan ini <span>{linkSource === "all" ? "Semua channel" : channelLabels[linkSource]}</span></p>
                              {(item.channels ?? []).filter((entry) => linkSource === "all" || entry.channel === linkSource).map((entry) => (
                                <div className="link-source-channel" key={entry.channel}>
                                  <span>{channelLabels[entry.channel] ?? entry.channel}</span>
                                  <strong>{entry.clicks.toLocaleString("id-ID")} klik</strong>
                                  <small>{(entry.clicks / item.clicks * 100).toLocaleString("id-ID", { maximumFractionDigits: 1 })}%</small>
                                </div>
                              ))}
                              <small className="link-source-note">Persentase dari {item.clicks.toLocaleString("id-ID")} klik ke tautan ini pada periode terpilih. Direct berarti sumber tidak terdeteksi.</small>
                            </div>
                          </details>
                        ))
                      )}
                    </section>
                  ))}
                </div>
              )}
            </div>
            <div className="chart-card channel-performance-card">
              <div className="section-title">
                <div>
                  <h2>Analytics per Channel</h2>
                  <p>Sumber kunjungan dan klik dari Instagram, TikTok, YouTube, Facebook, X, dan Threads.</p>
                </div>
              </div>
              <div className="channel-period-controls">
                <div className="channel-period-tabs" role="group" aria-label="Periode analytics channel">
                  {([
                    ["daily", "Harian"], ["last7", "Last 7 days"], ["last14", "Last 14 days"],
                    ["monthly", "Bulanan"], ["all", "Semua waktu"],
                  ] as Array<[ChannelRange, string]>).map(([range, label]) => (
                    <button type="button" key={range} aria-pressed={channelRange === range}
                      className={channelRange === range ? "active" : ""} onClick={() => setChannelRange(range)}>{label}</button>
                  ))}
                </div>
                {channelRange === "daily" && <label>Tanggal (WIB)<input type="date" aria-label="Tanggal analytics"
                  value={channelDate || channelDates[0] || ""} onChange={(event) => setChannelDate(event.target.value)} /></label>}
                {channelRange === "monthly" && <label>Bulan<input type="month" aria-label="Bulan analytics"
                  value={channelMonth || channelDates[0]?.slice(0, 7) || ""} onChange={(event) => setChannelMonth(event.target.value)} /></label>}
              </div>
              <p className="channel-period-caption">
                {trafficLoading ? "Memperbarui periode…" : channelRange === "all" ? "Semua waktu · total sepanjang waktu" :
                  channelDates.length ? `${clickReportPeriod(channelDates[0], "daily")} – ${clickReportPeriod(channelDates.at(-1)!, "daily")} · WIB` : ""}
                {" · Bot tersaring. Periode berjalan dihitung sampai pembaruan terakhir."}
              </p>
              {trafficLoading ? (
                <p className="analytics-state compact">Memuat channel…</p>
              ) : trafficError ? (
                <p className="analytics-state compact error">{trafficError}</p>
              ) : (
                <>
                <div className="channel-table" role="region" aria-label="Ringkasan analytics per channel" tabIndex={0}>
                  <div className="channel-table-head">
                    <span>CHANNEL</span>
                    {trackedProfiles.map(({ slug, shortLabel }) => (
                      <Fragment key={slug}><span>{shortLabel} views</span><span>{shortLabel} klik</span></Fragment>
                    ))}
                  </div>
                  {[...channelRows, { channel: "total", label: "Total periode", values: channelTotals }].map((row) => (
                    <div className={`channel-table-row${row.channel === "total" ? " channel-table-total" : ""}`} key={row.channel}>
                      <strong>{row.label}</strong>
                      {row.values.map((value, index) => (
                        <Fragment key={trackedProfiles[index].slug}>
                          <span data-label={`${trackedProfiles[index].shortLabel} views`}>{value.views.toLocaleString("id-ID")}</span>
                          <span data-label={`${trackedProfiles[index].shortLabel} klik`}>{value.clicks.toLocaleString("id-ID")}</span>
                        </Fragment>
                      ))}
                    </div>
                  ))}
                </div>
                {channelRange !== "all" && <>
                  <div className="channel-detail-heading"><h3>Detail Harian</h3>
                    <label>Channel<select aria-label="Channel detail harian" value={channelDetail} onChange={(event) => setChannelDetail(event.target.value)}>
                      <option value="all">Semua channel</option>{channelOrder.map((channel) => <option key={channel} value={channel}>{channelLabels[channel]}</option>)}
                    </select></label>
                  </div>
                  <div className="click-report-scroll" role="region" aria-label="Detail harian per channel" tabIndex={0}>
                    <table className="click-report-table channel-daily-table">
                      <thead><tr><th scope="col">Tanggal (WIB)</th>
                        {trackedProfiles.map(({ slug, shortLabel }) => (
                          <Fragment key={slug}><th scope="col">{shortLabel} views</th><th scope="col">{shortLabel} klik</th></Fragment>
                        ))}
                      </tr></thead>
                      <tbody>{channelDailyRows.map((row) => <tr key={row.date}>
                        <th scope="row">{clickReportPeriod(row.date, "daily")}</th>
                        {row.values.map((value, index) => (
                          <Fragment key={trackedProfiles[index].slug}><td>{value.views.toLocaleString("id-ID")}</td><td>{value.clicks.toLocaleString("id-ID")}</td></Fragment>
                        ))}
                      </tr>)}</tbody>
                    </table>
                  </div>
                  <p className="channel-hint">Geser tabel detail ke kanan untuk melihat semua kolom pada layar kecil.</p>
                </>}
                </>
              )}
              <p className="channel-hint">
                Gunakan <code>?utm_source=instagram</code> (ganti nama channel sesuai platform) agar atribusi tetap akurat saat aplikasi sosial menyembunyikan referrer.
              </p>
            </div>
          </div>
        )}

        {activeNav === "Shop" && (
          <div className="utility-panel">
            <div className="section-title"><div><h2>Your products</h2><p>Add products or paid resources to your page.</p></div><button onClick={() => setProducts((items) => [...items, { id: ++nextId.current, title: "New product", price: "Rp0", url: "https://", enabled: true }])}>＋ Add product</button></div>
            <div className="product-list">
              {products.map((product) => (
                <article className="product-card" key={product.id}>
                  <div className="product-art">▣</div>
                  <div>
                    <label><span>Product</span><input value={product.title} onChange={(event) => setProducts((items) => items.map((item) => item.id === product.id ? { ...item, title: event.target.value } : item))} /></label>
                    <label><span>Price</span><input value={product.price} onChange={(event) => setProducts((items) => items.map((item) => item.id === product.id ? { ...item, price: event.target.value } : item))} /></label>
                    <label><span>URL</span><input value={product.url} onChange={(event) => setProducts((items) => items.map((item) => item.id === product.id ? { ...item, url: event.target.value } : item))} /></label>
                  </div>
                  <div className="product-actions">
                    <button role="switch" aria-checked={product.enabled} aria-label={`Show ${product.title} on profile`} className={`switch ${product.enabled ? "on" : ""}`} onClick={() => setProducts((items) => items.map((item) => item.id === product.id ? { ...item, enabled: !item.enabled } : item))}><i /></button>
                    <button onClick={() => setProducts((items) => items.filter((item) => item.id !== product.id))}>Delete</button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {activeNav === "Audience" && (
          <div className="utility-panel">
            <div className="section-title"><div><h2>Your audience</h2><p>People who joined through your page.</p></div><span>{subscribers.length} subscribers</span></div>
            <form className="manual-subscriber" onSubmit={(event) => { event.preventDefault(); const form = event.currentTarget; const input = form.elements.namedItem("email") as HTMLInputElement; addSubscriber(input.value); input.value = ""; }}>
              <input name="email" type="email" required placeholder="Add subscriber email" /><button type="submit">Add</button>
            </form>
            <div className="audience-table">
              <div><strong>Email</strong><strong>Joined</strong><span /></div>
              {subscribers.map((subscriber) => <div key={subscriber.email}><span>{subscriber.email}</span><span>{subscriber.joined}</span><button onClick={() => setSubscribers((items) => items.filter((item) => item.email !== subscriber.email))}>×</button></div>)}
              {subscribers.length === 0 && <p>No subscribers yet. Turn on email capture to start collecting emails.</p>}
            </div>
          </div>
        )}

        {activeNav === "Waitlist" && (
          <div className="utility-panel">
            <div className="section-title">
              <div><h2>Early-access waitlist</h2><p>People who submitted the form on your landing page.</p></div>
              <span>{waitlistEntries.length} submissions</span>
            </div>
            <div className="waitlist-actions">
              <button onClick={() => setWaitlistVersion((value) => value + 1)} disabled={waitlistLoading}>
                {waitlistLoading ? "Refreshing..." : "Refresh"}
              </button>
              <button onClick={downloadWaitlist} disabled={waitlistEntries.length === 0}>Download CSV</button>
            </div>
            {waitlistError && <p className="waitlist-admin-error">{waitlistError}</p>}
            <div className="waitlist-table">
              <div><strong>Name</strong><strong>Email</strong><strong>Joined</strong><strong>Source</strong></div>
              {waitlistEntries.map((entry) => (
                <div key={entry.id}>
                  <strong>{entry.name}</strong>
                  <span>{entry.email}</span>
                  <span>{new Date(entry.createdAt).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })}</span>
                  <span>{entry.source}</span>
                </div>
              ))}
              {!waitlistLoading && waitlistEntries.length === 0 && !waitlistError && <p>No waitlist submissions yet.</p>}
              {waitlistLoading && waitlistEntries.length === 0 && <p>Loading submissions...</p>}
            </div>
          </div>
        )}

        {activeNav === "Challenge" && (
          <div className="utility-panel">
            <div className="section-title">
              <div><h2>NEMU 1 Juta Views Challenge</h2><p>Peserta dan konten yang didaftarkan melalui halaman challenge.</p></div>
              <span>{challengeEntries.length} submissions</span>
            </div>
            <div className="waitlist-actions">
              <a className="challenge-admin-open" href="/challenge" target="_blank" rel="noreferrer">Buka form ↗</a>
              <button onClick={() => setChallengeVersion((value) => value + 1)} disabled={challengeLoading}>
                {challengeLoading ? "Refreshing..." : "Refresh"}
              </button>
              <button onClick={downloadChallenge} disabled={challengeEntries.length === 0}>Download CSV</button>
            </div>
            {challengeError && <p className="waitlist-admin-error">{challengeError}</p>}
            <div className="challenge-admin-list">
              {challengeEntries.map((entry) => (
                <article key={entry.id}>
                  <header>
                    <div><strong>{entry.fullName}</strong><span>{entry.platform} · @{entry.socialUsername.replace(/^@/, "")}</span></div>
                    <time>{new Date(entry.createdAt).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })}</time>
                  </header>
                  <div className="challenge-admin-meta">
                    <a href={`https://wa.me/${entry.whatsapp.replace(/\D/g, "").replace(/^0/, "62")}`} target="_blank" rel="noreferrer">WhatsApp</a>
                    {entry.email && <a href={`mailto:${entry.email}`}>Email</a>}
                    <a href={entry.contentUrl} target="_blank" rel="noreferrer">Lihat konten ↗</a>
                    {entry.screenshotUrl && <a href={entry.screenshotUrl} target="_blank" rel="noreferrer">Insight awal ↗</a>}
                  </div>
                  <small>Dipublikasikan {new Date(`${entry.publishedAt}T00:00:00`).toLocaleDateString("id-ID", { dateStyle: "long" })}{entry.domicile ? ` · ${entry.domicile}` : ""}</small>
                  {entry.contentConcept && <p>{entry.contentConcept}</p>}
                </article>
              ))}
              {!challengeLoading && challengeEntries.length === 0 && !challengeError && <p>Belum ada pendaftar challenge.</p>}
            </div>
          </div>
        )}

        {activeNav === "Email capture" && (
          <div className="utility-panel email-panel">
            <div className="feature-toggle">
              <div><span>✉</span><div><h2>Email capture</h2><p>Let visitors join your list directly from your page.</p></div></div>
              <button role="switch" aria-checked={emailCapture} aria-label="Capture emails" className={`switch ${emailCapture ? "on" : ""}`} onClick={() => setEmailCapture((value) => !value)}><i /></button>
            </div>
            <div className="email-preview-card">
              <span>LIVE PREVIEW</span><h3>Stay in the loop</h3><p>Updates, new projects, and useful things—straight to your inbox.</p>
              <div><input disabled placeholder="you@email.com" /><button disabled>Join</button></div>
            </div>
          </div>
        )}

        {(activeNav === "Share" || activeNav === "QR code") && (
          <div className="utility-panel share-panel">
            <div className="section-title"><div><h2>Bagikan halamanmu</h2><p>Salin tautan atau unduh kode QR profil.</p></div></div>
            <div className="share-card">
              <div className="qr-box"><QRCode id="profile-qr" value={publicUrl} size={190} bgColor="#ffffff" fgColor="#111111" /></div>
              <div className="share-details">
                <span>YOUR PUBLIC LINK</span><strong>{publicUrl}</strong>
                <div><button onClick={copyProfile}>Copy link</button><button onClick={downloadQr}>Download QR</button></div>
              </div>
            </div>
          </div>
        )}

        {!["Links", "Design", "Insights", "Shop", "Audience", "Waitlist", "Challenge", "Email capture", "Share", "QR code"].includes(activeNav) && (
          <div className="empty-panel"><span>✦</span><h2>{activeNav} is ready for your next idea.</h2><p>This demo focuses on onboarding, link management, themes, and live preview.</p><button onClick={() => setActiveNav("Links")}>Back to links</button></div>
        )}
      </section>

      <aside aria-label="Page preview" role={mobilePreview ? "dialog" : undefined} aria-modal={mobilePreview || undefined} id="page-preview" className={`preview-pane ${mobilePreview ? "open" : ""}`}>
        <div className="preview-pane-top">
          <strong>Pratinjau halaman</strong>
          <a href={publicUrl} target="_blank" rel="noreferrer" aria-label="Open public profile" title="Open public profile"><FiArrowUpRight /></a>
          <button className="close-preview" ref={closePreviewButton} onClick={() => { setMobilePreview(false); requestAnimationFrame(() => previewTrigger.current?.focus()); }} aria-label="Close preview"><FiX /></button>
        </div>
        <div className="phone-shell"><PublicPreview theme={theme} name={name} bio={bio} links={links} profileImage={profileImage} products={products} emailCapture={emailCapture} onLinkClick={recordClick} onSubscribe={addSubscriber} onCopyLink={copyProfile} /></div>
      </aside>
      {toast && <div className="toast" role="status">{toast}</div>}
    </main>
  );
}

export default function ClientDashboard({ initialProfile }: { initialProfile?: ProfileData | null }) {
  const [ready, setReady] = useState(false);
  const [profile, setProfile] = useState<ProfileData | null>(null);

  useEffect(() => {
    queueMicrotask(() => {
      if (initialProfile?.complete) {
        localStorage.setItem("linkspark-profile", JSON.stringify(initialProfile));
        setProfile(initialProfile);
        setReady(true);
        return;
      }
      try {
        const saved = localStorage.getItem("linkspark-profile");
        setProfile(saved ? JSON.parse(saved) : null);
      } catch {
        setProfile(null);
      }
      setReady(true);
    });
  }, [initialProfile]);

  const dashboardData = useMemo(() => profile ? {
    theme: profile.theme,
    links: profile.links,
    name: profile.name,
    bio: profile.bio,
    profileImage: profile.profileImage,
    archive: profile.archive,
    products: profile.products,
    subscribers: profile.subscribers,
    emailCapture: profile.emailCapture,
    publicId: profile.publicId,
  } : null, [profile]);

  if (!ready) return <div className="loading-screen"><span>✦</span></div>;
  if (!profile?.complete || !dashboardData) {
    return <Onboarding onComplete={(data) => {
      const next = { ...data, complete: true };
      localStorage.setItem("linkspark-profile", JSON.stringify(next));
      setProfile(next);
    }} />;
  }
  return <Dashboard initial={dashboardData} onReset={() => { localStorage.removeItem("linkspark-profile"); setProfile(null); }} />;
}
