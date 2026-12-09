"use client";
import { useAppearance } from "./use-appearance";
import Link from "next/link";
import type { Locale } from "./locale";
import type { ThemeLabels } from "./client-labels";
import styles from "./experience.module.css";

export default function ExperienceControls({locale,labels:label}:{locale:Locale;labels:ThemeLabels}) {
  const {theme,changeTheme}=useAppearance(locale);
  const themeText = locale==="ar"
    ? (theme==="dark" ? "فاتح" : "داكن")
    : locale==="tr"
      ? (theme==="dark" ? "Açık" : "Koyu")
      : (theme==="dark" ? "Light" : "Dark");
  return <div className={styles.controls}>
    <nav aria-label={label.language} className={styles.languages} dir="ltr">
      <Link prefetch={false} href="/" lang="en" aria-current={locale==="en"?"page":undefined} title="English">EN</Link>
      <Link prefetch={false} href="/ar/" lang="ar" aria-current={locale==="ar"?"page":undefined} title="العربية">عربي</Link>
      <Link prefetch={false} href="/tr/" lang="tr" aria-current={locale==="tr"?"page":undefined} title="Türkçe">TR</Link>
    </nav>
    <button className={styles.themeButton} type="button"
      onClick={changeTheme}
      aria-label={theme==="dark"?label.themeLight:label.themeDark}
      title={theme==="dark"?label.themeLight:label.themeDark}>
      <span aria-hidden="true">{theme==="dark"?"☀":"☾"}</span>
      <span className={styles.themeText}>{themeText}</span>
    </button>
  </div>;
}
