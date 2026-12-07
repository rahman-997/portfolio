"use client";
import { useEffect, useState } from "react";
import type { Locale } from "./locale";

type Theme = "light" | "dark";
const STORAGE_KEY = "portfolio-appearance";

export function useAppearance(locale:Locale) {
  const [theme,setTheme] = useState<Theme>("dark");
  useEffect(()=>{
    let stored: string | null = null;
    try { stored = window.localStorage.getItem(STORAGE_KEY); }
    catch { /* Browser privacy settings can block persistent storage. */ }
    const preferred:Theme = stored==="dark" || stored==="light" ? stored : "dark";
    // Defer state synchronization until after mount to avoid effect render loops.
    const frame = window.requestAnimationFrame(() => setTheme(preferred));
    document.documentElement.dataset.theme = preferred;
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
    return () => window.cancelAnimationFrame(frame);
  },[locale]);
  const changeTheme = ()=>{
    const next:Theme = theme==="dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme=next;
    try { window.localStorage.setItem(STORAGE_KEY,next); } catch { /* storage may be disabled */ }
  };
  return {theme,changeTheme};
}
