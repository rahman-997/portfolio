import Link from "next/link";
import styles from "./reader-navigation.module.css";

type Summary = {headline:string;description:string};

export default function ReaderNavigation({fragment,arabic,turkish,hasTranslation=false}:{fragment:"work"|"about";arabic?:Summary;turkish?:Summary;hasTranslation?:boolean}) {
  return <aside className={styles.panel} data-reader-navigation aria-label="Portfolio language navigation">
    <p className={styles.notice}>{hasTranslation?(fragment==="about"?"English original with Arabic and Turkish résumé translations below.":"English original with Arabic and Turkish case-study translations below."):"This page is in English. Explore the portfolio in your preferred language."}</p>
    <nav aria-label="Portfolio languages" className={styles.links}>
      <Link prefetch={false} href={`/#${fragment}`} lang="en">English</Link>
      <Link prefetch={false} href={`/ar/#${fragment}`} lang="ar" dir="rtl">العربية</Link>
      <Link prefetch={false} href={`/tr/#${fragment}`} lang="tr">Türkçe</Link>
    </nav>
    {hasTranslation && <nav className={styles.links} aria-label="Read this page in Arabic or Turkish" data-translation-links>
      <a href={fragment==="about"?"#resume-ar":"#study-ar"} lang="ar" dir="rtl">{fragment==="about"?"السيرة الذاتية بالعربية":"دراسة الحالة بالعربية"} <span aria-hidden="true">↓</span></a>
      <a href={fragment==="about"?"#resume-tr":"#study-tr"} lang="tr">{fragment==="about"?"Türkçe özgeçmiş":"Türkçe vaka çalışması"} <span aria-hidden="true">↓</span></a>
    </nav>}
    {arabic && turkish && <div className={styles.summaries} data-localized-study-summary>
      <section lang="ar" dir="rtl"><h2>لمحة عن المشروع</h2><strong>{arabic.headline}</strong><p>{arabic.description}</p><p className={styles.note}>{hasTranslation?"دراسة الحالة المترجمة متاحة أدناه.":"دراسة الحالة التفصيلية بالإنجليزية."}</p></section>
      <section lang="tr" dir="ltr"><h2>Projeye genel bakış</h2><strong>{turkish.headline}</strong><p>{turkish.description}</p><p className={styles.note}>{hasTranslation?"Türkçe vaka çalışması aşağıdadır.":"Ayrıntılı vaka çalışması İngilizcedir."}</p></section>
    </div>}
  </aside>;
}
