"use client";

import { useCallback, useEffect, useState, type ComponentType } from "react";
import { FiExternalLink, FiEye, FiMousePointer, FiRefreshCw, FiTrendingUp, FiUsers } from "react-icons/fi";
import { SiFacebook, SiInstagram, SiThreads, SiTiktok, SiX, SiYoutube } from "react-icons/si";
import styles from "./OwnerDashboard.module.css";

type Stats = {
  total: number;
  today: number;
  last7Days: number;
  daily: Array<{ date: string; label: string; views: number }>;
  channels: Array<{ channel: string; label: string; views: number; clicks: number }>;
  clicks: {
    total: number;
    today: number;
    last7Days: number;
    linkReport?: Array<{ linkId: string; title: string; url?: string; clicks: number }>;
  };
};

const channelIcons: Record<string, ComponentType<{ "aria-hidden"?: boolean }>> = {
  instagram: SiInstagram,
  tiktok: SiTiktok,
  youtube: SiYoutube,
  facebook: SiFacebook,
  x: SiX,
  threads: SiThreads,
  direct: FiExternalLink,
};

type Period = "today" | "7" | "30" | "all";

// channelRange picks the period for clicks and sources; days is the chart length.
const periods: Record<Period, { label: string; range: string; days: number; chartTitle: string; scope: string }> = {
  today: { label: "Hari ini", range: "daily", days: 7, chartTitle: "Pengunjung per hari, 7 hari terakhir", scope: "hari ini" },
  "7": { label: "7 hari", range: "last7", days: 7, chartTitle: "Pengunjung per hari", scope: "7 hari terakhir" },
  "30": { label: "30 hari", range: "last30", days: 30, chartTitle: "Pengunjung per hari", scope: "30 hari terakhir" },
  all: { label: "Semua", range: "all", days: 30, chartTitle: "Pengunjung per hari, 30 hari terakhir", scope: "sejak awal" },
};

// Explicit order: object keys like "7" and "30" would otherwise sort first.
const periodOrder: Period[] = ["today", "7", "30", "all"];

const number = (value: number) => value.toLocaleString("id-ID");

function dayName(date: string) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("id-ID", { weekday: "short", timeZone: "UTC" });
}

function fullDate(date: string) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
}

export default function OwnerAnalytics({ slug }: { slug: string }) {
  const [stats, setStats] = useState<Stats | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const [period, setPeriod] = useState<Period>("7");
  const config = periods[period];

  const load = useCallback(async () => {
    setState("loading");
    try {
      const query = new URLSearchParams({ channelRange: periods[period].range, days: String(periods[period].days) });
      const response = await fetch(`/api/analytics?${query}`, { cache: "no-store", credentials: "same-origin" });
      if (response.status === 401) {
        window.location.replace("/login?reason=session-expired");
        return;
      }
      if (!response.ok) throw new Error();
      const result = (await response.json()) as { profiles?: Record<string, Stats> };
      const own = result.profiles?.[slug];
      if (!own) throw new Error();
      setStats(own);
      setUpdatedAt(new Date());
      setState("ready");
    } catch {
      setState("error");
    }
  }, [slug, period]);

  useEffect(() => {
    // Fetching on mount is the point of this effect: it syncs with the server.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  const daily = stats?.daily ?? [];
  const maxViews = Math.max(...daily.map((day) => day.views), 0);
  const scaleMax = Math.max(maxViews, 1);
  const peakIndex = maxViews > 0 ? daily.findIndex((day) => day.views === maxViews) : -1;
  const report = (stats?.clicks.linkReport ?? []).filter((link) => link.clicks > 0);
  const links = report.slice(0, 6);
  const sources = (stats?.channels ?? []).filter((channel) => channel.views > 0).sort((a, b) => b.views - a.views);
  const sourceTotal = sources.reduce((sum, source) => sum + source.views, 0);

  // Visitors and clicks for the chosen period.
  const periodViews = !stats ? 0
    : period === "all" ? stats.total
    : period === "today" ? stats.today
    : daily.reduce((sum, day) => sum + day.views, 0);
  const periodClicks = !stats ? 0
    : period === "all" ? stats.clicks.total
    : report.reduce((sum, link) => sum + link.clicks, 0);
  // Clicks per visitor; one visitor can open several links, so not a percentage.
  const clicksPerVisitor = periodViews > 0 ? periodClicks / periodViews : null;

  const tiles = stats ? [
    { label: "Pengunjung", value: number(periodViews), note: period === "today" ? "sejak 00.00 WIB" : `${number(stats.today)} hari ini`, Icon: FiEye },
    { label: "Klik tautan", value: number(periodClicks), note: period === "today" ? "sejak 00.00 WIB" : `${number(stats.clicks.today)} hari ini`, Icon: FiMousePointer },
    { label: "Klik per pengunjung", value: clicksPerVisitor === null ? "–" : clicksPerVisitor.toLocaleString("id-ID", { maximumFractionDigits: 1 }), note: "rata-rata tautan yang dibuka", Icon: FiTrendingUp },
    { label: "Total pengunjung", value: number(stats.total), note: "sejak halaman dibuat", Icon: FiUsers },
  ] : [];
  const showLabel = (index: number) => daily.length <= 10 || index === daily.length - 1 || (daily.length - 1 - index) % 5 === 0;

  return (
    <div className={styles.analytics} aria-busy={state === "loading"}>
      <div className={styles.analyticsBar}>
        <div className={styles.periodTabs} role="radiogroup" aria-label="Periode">
          {periodOrder.map((key) => (
            <button key={key} type="button" role="radio" aria-checked={period === key} data-active={period === key || undefined}
              onClick={() => { setHovered(null); setPeriod(key); }}>
              {periods[key].label}
            </button>
          ))}
        </div>
        <span className={styles.updated}>
          {state === "loading" ? "Memuat…" : updatedAt ? `Diperbarui ${updatedAt.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}` : ""}
        </span>
        <button type="button" className={styles.refresh} onClick={() => void load()} disabled={state === "loading"} aria-label="Muat ulang analitik" title="Muat ulang">
          <FiRefreshCw aria-hidden="true" />
        </button>
      </div>

      {state === "error" && <p className={styles.errorCard} role="alert">Analitik belum bisa dimuat. Coba muat ulang sebentar lagi.</p>}

      {!stats && state === "loading" && (
        <div className={styles.tileGrid} aria-hidden="true">
          {[0, 1, 2, 3].map((item) => <div key={item} className={`${styles.tile} ${styles.skeleton}`} />)}
        </div>
      )}

      {stats && (
        <>
          <dl className={styles.tileGrid}>
            {tiles.map(({ label, value, note, Icon }) => (
              <div key={label} className={styles.tile}>
                <dt><span className={styles.tileIcon}><Icon aria-hidden={true} /></span>{label}</dt>
                <dd>{value}</dd>
                <dd className={styles.tileNote}>{note}</dd>
              </div>
            ))}
          </dl>

          <section className={styles.panel} aria-labelledby="daily-heading">
            <header className={styles.panelHead}>
              <h3 id="daily-heading">{config.chartTitle}</h3>
              {maxViews === 0 && <span className={styles.muted}>Belum ada pengunjung di periode ini</span>}
            </header>
            <div className={styles.chart} onMouseLeave={() => setHovered(null)}>
              <div className={styles.gridLines} aria-hidden="true">
                <span data-value={number(scaleMax)} />
                <span data-value={number(Math.round(scaleMax / 2))} />
                <span data-value="0" />
              </div>
              <ol className={styles.bars} style={{ gridTemplateColumns: `repeat(${Math.max(daily.length, 1)}, minmax(0, 1fr))` }} data-dense={daily.length > 10 || undefined}>
                {daily.map((day, index) => {
                  const isToday = index === daily.length - 1;
                  const active = hovered === index;
                  return (
                    <li
                      key={day.date}
                      tabIndex={0}
                      aria-label={`${fullDate(day.date)}: ${number(day.views)} pengunjung`}
                      onMouseEnter={() => setHovered(index)}
                      onFocus={() => setHovered(index)}
                      onBlur={() => setHovered(null)}
                      data-active={active || undefined}
                    >
                      <span className={styles.barSlot}>
                        {(active || (hovered === null && index === peakIndex)) && (
                          <span className={styles.barValue} style={{ bottom: `calc(${(day.views / scaleMax) * 100}% + 6px)` }}>
                            {active ? `${number(day.views)} pengunjung` : number(day.views)}
                          </span>
                        )}
                        <span className={styles.bar} data-empty={day.views === 0 || undefined} style={{ height: `${(day.views / scaleMax) * 100}%` }} />
                      </span>
                      <span className={styles.barLabel} data-today={isToday || undefined}>
                        {!showLabel(index) ? "" : isToday ? "Hari ini" : daily.length > 10 ? new Date(`${day.date}T00:00:00Z`).getUTCDate() : dayName(day.date)}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </div>
          </section>

          <div className={styles.panelPair}>
            <section className={styles.panel} aria-labelledby="links-heading">
              <header className={styles.panelHead}><h3 id="links-heading">Tautan terpopuler</h3><span className={styles.muted}>{config.scope}</span></header>
              {links.length === 0 ? (
                <p className={styles.empty}>Belum ada tautan yang diklik {config.scope}.</p>
              ) : (
                <ol className={styles.rankList}>
                  {links.map((link, index) => (
                    <li key={link.linkId}>
                      <span className={styles.rank}>{index + 1}</span>
                      <span className={styles.rankMain}>
                        <span className={styles.rankTop}><strong title={link.title}>{link.title}</strong><b>{number(link.clicks)}</b></span>
                        <span className={styles.meter}><span style={{ width: `${(link.clicks / links[0].clicks) * 100}%` }} /></span>
                      </span>
                    </li>
                  ))}
                </ol>
              )}
            </section>

            <section className={styles.panel} aria-labelledby="sources-heading">
              <header className={styles.panelHead}><h3 id="sources-heading">Asal pengunjung</h3><span className={styles.muted}>{config.scope}</span></header>
              {sources.length === 0 ? (
                <p className={styles.empty}>Belum ada pengunjung {config.scope}.</p>
              ) : (
                <ol className={styles.rankList}>
                  {sources.map((source) => {
                    const Icon = channelIcons[source.channel] ?? FiExternalLink;
                    const share = Math.round((source.views / sourceTotal) * 100);
                    return (
                      <li key={source.channel}>
                        <span className={styles.sourceIcon}><Icon aria-hidden={true} /></span>
                        <span className={styles.rankMain}>
                          <span className={styles.rankTop}>
                            <strong>{source.channel === "direct" ? "Langsung" : source.label}</strong>
                            <b>{number(source.views)} <small>{share}%</small></b>
                          </span>
                          <span className={styles.meter}><span style={{ width: `${share}%` }} /></span>
                        </span>
                      </li>
                    );
                  })}
                </ol>
              )}
              <p className={styles.footnote}>“Langsung” berarti dibuka dari link yang disalin, chat, atau aplikasi yang tidak menyebut asalnya.</p>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
