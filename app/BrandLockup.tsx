import Image from "next/image";
import NemuWordmark from "./NemuWordmark";
import styles from "./BrandLockup.module.css";

export default function BrandLockup({
  size = "default",
  inheritColor = false,
  foodWordmark = false,
}: {
  size?: "default" | "compact" | "mini";
  inheritColor?: boolean;
  foodWordmark?: boolean;
}) {
  return (
    <span className={styles.lockup} data-size={size} data-inherit-color={inheritColor || undefined}>
      <Image className={styles.mark} src="/favicon.svg" alt="" width={36} height={36} />
      {foodWordmark ? (
        <NemuWordmark className={styles.foodWordmark} />
      ) : (
        <strong className={styles.wordmark}>NEMU</strong>
      )}{" "}
      <span className={styles.descriptor}>Link Bio</span>
    </span>
  );
}
