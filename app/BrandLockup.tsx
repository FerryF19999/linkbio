import Image from "next/image";
import NemuWordmark from "./NemuWordmark";
import styles from "./BrandLockup.module.css";

function NemuLogo() {
  return (
    <>
      <Image className={styles.mark} src="/favicon.svg" alt="" width={36} height={36} />
      <NemuWordmark className={styles.wordmark} />
    </>
  );
}

export function PoweredByNemu() {
  return (
    <a className={styles.attribution} href="https://nemu-ai.com/">
      Powered by{" "}<NemuLogo />
    </a>
  );
}

export default function BrandLockup({
  size = "default",
  inheritColor = false,
}: {
  size?: "default" | "compact" | "mini";
  inheritColor?: boolean;
}) {
  return (
    <span className={styles.lockup} data-size={size} data-inherit-color={inheritColor || undefined}>
      <NemuLogo />{" "}
      <span className={styles.descriptor}>Link Bio</span>
    </span>
  );
}
