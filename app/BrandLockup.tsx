import Image from "next/image";
import NemuWordmark from "./NemuWordmark";
import styles from "./BrandLockup.module.css";

export default function BrandLockup({
  size = "default",
  inheritColor = false,
  food = false,
}: {
  size?: "default" | "compact" | "mini";
  inheritColor?: boolean;
  food?: boolean;
}) {
  return (
    <span className={styles.lockup} data-size={size} data-inherit-color={inheritColor || undefined}>
      {food ? (
        <>
          <Image className={styles.mascot} src="/nemu-mascot.webp" alt="" width={40} height={40} unoptimized loading="eager" />
          <NemuWordmark className={styles.foodWordmark} />
        </>
      ) : (
        <>
          <Image className={styles.mark} src="/favicon.svg" alt="" width={36} height={36} />
          <strong className={styles.wordmark}>NEMU</strong>
        </>
      )}{" "}
      <span className={styles.descriptor}>Link Bio</span>
    </span>
  );
}
