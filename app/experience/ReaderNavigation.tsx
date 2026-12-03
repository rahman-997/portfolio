import Link from "next/link";
import styles from "./reader-navigation.module.css";

type Summary = {headline:string;description:string};

export default function ReaderNavigation({fragment,arabic,turkish}:{fragment:"work"|"about";arabic?:Summary;turkish?:Summary}) {
  return <aside className={styles.panel} data-reader-navigation aria-label="Portfolio language navigation">
    <p className={styles.notice}>This page is in English. Explore the portfolio in your preferred language.</p>
    <nav aria-label="Portfolio languages" className={styles.links}>
      <Link prefetch={false} href={`/#${fragment}`} lang="en">English</Link>
      <Link prefetch={false} href={`/ar/#${fragment}`} lang="ar" dir="rtl">العربية</Link>
      <Link prefetch={false} href={`/tr/#${fragment}`} lang="tr">Türkçe</Link>
    </nav>
    {arabic && turkish && <div className={styles.summaries} data-localized-study-summary>
      <section lang="ar" dir="rtl"><h2>لمحة عن المشروع</h2><strong>{arabic.headline}</strong><p>{arabic.description}</p><p className={styles.note}>دراسة الحالة التفصيلية بالإنجليزية.</p></section>
      <section lang="tr" dir="ltr"><h2>Projeye genel bakış</h2><strong>{turkish.headline}</strong><p>{turkish.description}</p><p className={styles.note}>Ayrıntılı vaka çalışması İngilizcedir.</p></section>
    </div>}
  </aside>;
}
