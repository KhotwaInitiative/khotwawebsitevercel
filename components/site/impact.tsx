"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./site.module.css";

// Section from the Khotwa partnership proposal; figures as last corrected by the team.
const figures: [number, string, string][] = [
  [2000, "طلب تقديم", "applications"],
  [90, "طالب مشارك", "participating students"],
  [20, "شركة شريكة", "partner companies"],
  [1000, "ساعة تدريبية", "training hours"],
];

export default function Impact({ ar }: { ar: boolean }) {
  const ref = useRef<HTMLElement>(null);
  // Starts at the real values so the numbers are right without JavaScript or motion.
  const [progress, setProgress] = useState(1);

  useEffect(() => {
    const node = ref.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    if (node.getBoundingClientRect().top < window.innerHeight) return; // already on screen: leave it still
    let frame = 0;
    setProgress(0);
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      const started = performance.now();
      const tick = (now: number) => {
        const linear = Math.min((now - started) / 1400, 1);
        setProgress(1 - Math.pow(1 - linear, 3));
        if (linear < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }, { threshold: 0.35 });
    observer.observe(node);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, []);

  return (
    <section ref={ref} className={styles.impact} id="impact" aria-labelledby="impact-title">
      <div className={`${styles.container} ${styles.impactInner}`}>
        <div className={styles.impactHeading} data-language-copy>
          <p className={styles.eyebrow}><span />{ar ? "أثر خطوة" : "OUR IMPACT"}</p>
          <h2 id="impact-title">{ar ? "خطوة" : "Khotwa"}<br /><span>{ar ? "بالأرقام" : "in numbers"}</span></h2>
        </div>
        <dl className={styles.impactFigures}>
          {figures.map(([value, arabic, english]) => (
            <div key={english} className={styles.impactFigure}>
              <dt>{ar ? arabic : english}</dt>
              <dd dir="ltr" aria-label={`${value}+`}><span aria-hidden="true">{Math.round(value * progress)}</span><i aria-hidden="true">+</i></dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
