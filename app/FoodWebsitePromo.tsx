"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { FiX } from "react-icons/fi";
import styles from "./FoodWebsitePromo.module.css";

export default function FoodWebsitePromo({ href, slug, preview = false }: {
  href: string;
  slug: string;
  preview?: boolean;
}) {
  const [dismissed, setDismissed] = useState(false);
  const [motionPaused, setMotionPaused] = useState(false);
  const sessionKey = `nemu-food-promo-dismissed:${slug}`;

  useEffect(() => {
    const syncVisibility = () => setMotionPaused(document.visibilityState !== "visible");
    syncVisibility();
    document.addEventListener("visibilitychange", syncVisibility);
    return () => document.removeEventListener("visibilitychange", syncVisibility);
  }, []);

  useEffect(() => {
    if (preview) return;
    let active = true;
    queueMicrotask(() => {
      try {
        if (active && sessionStorage.getItem(sessionKey) === "1") setDismissed(true);
      } catch {
        // The promotion still works when browser storage is unavailable.
      }
    });
    return () => { active = false; };
  }, [sessionKey, preview]);

  function dismiss() {
    setDismissed(true);
    if (preview) return;
    try { sessionStorage.setItem(sessionKey, "1"); } catch { /* Optional preference only. */ }
  }

  if (dismissed) return null;

  return (
    <aside className={styles.promo} data-preview={preview || undefined} data-motion-paused={motionPaused || undefined} aria-label="Website gratis NEMU Food">
      <div className={styles.pill}>
        <a className={styles.action} href={href} target="_blank" rel="noopener noreferrer" aria-label="Buat website gratis di NEMU Food">
          <Image src="/favicon.svg" alt="" width={24} height={24} />
          <strong>Website gratis</strong>
        </a>
        <button className={styles.close} type="button" aria-label="Tutup promo website gratis NEMU Food" onClick={dismiss}><FiX aria-hidden="true" /></button>
      </div>
      <p>
        Untuk restomu, dari{" "}
        <Image className={styles.foodLogo} src="/nemu-food-logo.png" alt="NEMU Food" width={100} height={15} />
      </p>
    </aside>
  );
}
