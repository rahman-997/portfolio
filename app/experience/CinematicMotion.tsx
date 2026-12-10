"use client";

import { useEffect, useRef, useState } from "react";
import type { Locale } from "./locale";
import styles from "./cinematic-motion.module.css";

const labels = {
  en: { motion: "Cinematic effects", on: "On", off: "Off" },
  ar: { motion: "المؤثرات السينمائية", on: "مفعّلة", off: "متوقفة" },
  tr: { motion: "Sinematik efektler", on: "Açık", off: "Kapalı" },
} as const;

export function CinematicBackdrop() {
  return <div className={styles.scene} data-cinematic-scene aria-hidden="true">
    <div className={styles.light}/>
    <svg className={styles.orbits} viewBox="0 0 1000 680" fill="none" focusable="false">
      <g className={styles.rails}>
        <ellipse cx="590" cy="340" rx="388" ry="219" transform="rotate(-22 590 340)"/>
        <ellipse cx="590" cy="340" rx="337" ry="175" transform="rotate(-22 590 340)"/>
        <ellipse cx="590" cy="340" rx="279" ry="130" transform="rotate(25 590 340)"/>
        <path d="M110 570 890 108M260 81 906 596" strokeDasharray="2 12"/>
        <path d="M26 340H974M590 25V655" strokeDasharray="1 12"/>
      </g>
      <g className={styles.trace}>
        <ellipse cx="590" cy="340" rx="388" ry="219" transform="rotate(-22 590 340)" pathLength="100"/>
        <ellipse cx="590" cy="340" rx="279" ry="130" transform="rotate(25 590 340)" pathLength="100"/>
      </g>
      <g className={styles.nodes}>
        <circle cx="270" cy="509" r="5"/><circle cx="855" cy="174" r="4"/>
        <circle cx="590" cy="103" r="3"/><circle cx="860" cy="500" r="3"/>
        <path d="M270 496v26m-13-13h26M855 163v22m-11-11h22" strokeWidth="1"/>
      </g>
    </svg>
    <span className={styles.corner} aria-hidden="true"/>
  </div>;
}

export function CinematicControl({ locale }: { locale: Locale }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [enabled, setEnabled] = useState(true);
  const copy = labels[locale];

  useEffect(() => {
    const page = ref.current?.closest<HTMLElement>("[data-cinematic-portfolio]");
    const hero = ref.current?.closest<HTMLElement>("[data-editorial-hero]");
    const scene = hero?.querySelector<HTMLElement>("[data-cinematic-scene]");
    const stage = hero?.querySelector<HTMLElement>("[data-featured-showcase]");
    const depth = stage?.querySelector<HTMLElement>("[data-cinematic-depth]");
    if (!page || !hero || !scene) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    let frame = 0;
    let pointerX = 0, pointerY = 0;
    let x = 65, y = 45;
    let rx = 0, ry = 0, shine = 50;
    let activeDepth = false;
    const resetDepth = () => {
      depth?.style.removeProperty("--depth-x");
      depth?.style.removeProperty("--depth-y");
      depth?.style.removeProperty("--depth-shine");
      depth?.removeAttribute("data-depth-active");
    };
    const center = () => {
      scene.style.removeProperty("--cinema-x");
      scene.style.removeProperty("--cinema-y");
    };
    // Pointer events can arrive faster than refresh rate. Read geometry and
    // write visual state only once per frame, using the latest sample.
    const move = (event: PointerEvent) => {
      if (!enabled || reduced.matches || !fine.matches || event.pointerType === "touch") return;
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const bounds = hero.getBoundingClientRect();
        if (!bounds.width || !bounds.height) return;
        x = Math.max(0, Math.min(100, (pointerX - bounds.left) / bounds.width * 100));
        y = Math.max(0, Math.min(100, (pointerY - bounds.top) / bounds.height * 100));
        const rect = stage?.getBoundingClientRect();
        activeDepth = !!rect && rect.width > 0 && rect.height > 0 &&
          window.innerWidth >= 821 && pointerX >= rect.left && pointerX <= rect.right &&
          pointerY >= rect.top && pointerY <= rect.bottom;
        if (activeDepth && rect) {
          const u = (pointerX - rect.left) / rect.width;
          const v = (pointerY - rect.top) / rect.height;
          ry = (u - .5) * 8;
          rx = (.5 - v) * 8;
          shine = u * 100;
        }
        scene.style.setProperty("--cinema-x", x.toFixed(1) + "%");
        scene.style.setProperty("--cinema-y", y.toFixed(1) + "%");
        if (depth && activeDepth) {
          depth.style.setProperty("--depth-x", rx.toFixed(2) + "deg");
          depth.style.setProperty("--depth-y", ry.toFixed(2) + "deg");
          depth.style.setProperty("--depth-shine", shine.toFixed(1) + "%");
          depth.dataset.depthActive = "true";
        } else resetDepth();
      });
    };
    const reset = () => {
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
      center();
      activeDepth = false;
      resetDepth();
    };
    const sync = () => {
      page.dataset.cinematicMotion = enabled && !reduced.matches ? "on" : "off";
      reset();
    };
    const chapters = Array.from(page.querySelectorAll<HTMLElement>("[data-cinematic-chapter]"));
    const headings = chapters.map(chapter => chapter.querySelector<HTMLElement>("h2")).filter((heading): heading is HTMLElement => heading !== null);
    let observer: IntersectionObserver | undefined;
    const stopChapters = () => {
      observer?.disconnect();
      observer = undefined;
      headings.forEach(heading => heading.removeAttribute("data-chapter-arrived"));
    };
    const syncChapters = () => {
      sync();
      stopChapters();
      if (!enabled || reduced.matches || !("IntersectionObserver" in window)) return;
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute("data-chapter-arrived", "true");
          observer?.unobserve(entry.target);
        }
      }, { threshold: .35, rootMargin: "0px 0px -8% 0px" });
      headings.forEach(heading => observer?.observe(heading));
    };
    syncChapters();
    reduced.addEventListener("change", syncChapters);
    fine.addEventListener("change", reset);
    hero.addEventListener("pointermove", move, { passive: true });
    hero.addEventListener("pointerleave", reset);
    hero.addEventListener("pointercancel", reset);
    window.addEventListener("resize", reset, { passive: true });
    window.addEventListener("blur", reset);
    document.addEventListener("visibilitychange", reset);
    return () => {
      reset();
      stopChapters();
      reduced.removeEventListener("change", syncChapters);
      fine.removeEventListener("change", reset);
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", reset);
      hero.removeEventListener("pointercancel", reset);
      window.removeEventListener("resize", reset);
      window.removeEventListener("blur", reset);
      document.removeEventListener("visibilitychange", reset);
      delete page.dataset.cinematicMotion;
    };
  }, [enabled]);

  return <button ref={ref} type="button" className={styles.control}
    data-cinematic-toggle aria-label={copy.motion} aria-pressed={enabled}
    onClick={() => setEnabled(value => !value)}>
    <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M12 2v5m0 10v5M2 12h5m10 0h5M5 5l3.5 3.5m7 7L19 19M19 5l-3.5 3.5m-7 7L5 19"/><circle cx="12" cy="12" r="2.5"/>
    </svg>
    <span>{copy.motion}</span><span className={styles.status}>{enabled ? copy.on : copy.off}</span>
  </button>;
}
