import Image from "next/image";
import styles from "./splash.module.css";

/**
 * Loading screen for the homepage: the Khotwa logo bounces gently, then the
 * screen fades away by itself. It is pure CSS, so it can never get stuck, and
 * it does not block clicks once it starts fading.
 */
export default function Splash() {
  return (
    <div className={styles.splash} aria-hidden="true">
      <Image
        src="/preview/brand/arabic.svg"
        alt=""
        width={1200}
        height={348}
        className={styles.logo}
        priority
        unoptimized
      />
      <span className={styles.club}>
        <Image src="/preview/brand/ai-club-ink.png" alt="" width={480} height={117} priority />
      </span>
    </div>
  );
}
