import Image from "next/image";
import styles from "./BrandLockup.module.css";

export default function BrandLockup({
  size = "default",
  inheritColor = false,
}: {
  size?: "default" | "compact" | "mini";
  inheritColor?: boolean;
}) {
  return (
    <span className={styles.lockup} data-size={size} data-inherit-color={inheritColor || undefined}>
      <Image className={styles.mark} src="/favicon.svg" alt="" width={36} height={36} />
      <strong className={styles.wordmark}>NEMU</strong>{" "}
      <span className={styles.descriptor}>Link Bio</span>
    </span>
  );
}
