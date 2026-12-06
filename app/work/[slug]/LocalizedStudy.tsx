import type { ProjectSlug } from "../../portfolio-data";
import { TRANSLATIONS } from "./study-translations";
import styles from "./localized-study.module.css";

const LABELS = {
  ar:{title:"دراسة الحالة بالعربية",summary:"نظرة عامة",problem:"المشكلة",solution:"الحل",architecture:"البنية الهندسية",decisions:"القرارات الهندسية",reliability:"الموثوقية",evidence:"الأدلة",availability:"حالة المعاينة",capture:"وصف الصورة",source:"الكود المصدري"},
  tr:{title:"Türkçe vaka çalışması",summary:"Genel bakış",problem:"Problem",solution:"Çözüm",architecture:"Mimari",decisions:"Mühendislik kararları",reliability:"Güvenilirlik",evidence:"Kanıtlar",availability:"Demo durumu",capture:"Görsel açıklaması",source:"Kaynak kod"},
} as const;
export default function LocalizedStudy({slug,source}:{slug:ProjectSlug;source:string}) {
  const translations=TRANSLATIONS[slug];
  if(!translations)return null;
  return <div className={styles.container} data-study-translations>
    {(["ar","tr"] as const).map(locale=>{
      const t=translations[locale],l=LABELS[locale];
      return <details key={locale} lang={locale} dir={locale==="ar"?"rtl":"ltr"} className={styles.panel} data-study-translation={locale}>
        <summary>{l.title}</summary>
        <div className={styles.body} id={`study-${locale}`}>
          {(["summary","problem","solution"] as const).map(key=><section key={key} data-translation-section={key}><h2>{l[key]}</h2><p>{t[key]}</p></section>)}
          <section data-translation-section="architecture"><h2>{l.architecture}</h2><ol>{t.architecture.map(item=><li key={item}>{item}</li>)}</ol></section>
          <section data-translation-section="decisions"><h2>{l.decisions}</h2>{t.decisions.map(([title,description])=><div key={title}><h3>{title}</h3><p>{description}</p></div>)}</section>
          {(["reliability","evidence"] as const).map(key=><section key={key} data-translation-section={key}><h2>{l[key]}</h2><ul>{t[key].map(item=><li key={item}>{item}</li>)}</ul></section>)}
          <section data-translation-section="availability"><h2>{l.availability}</h2><p>{t.availability}</p><h3>{l.capture}</h3><p>{t.capture}</p><a href={source} target="_blank" rel="noopener noreferrer">{l.source} ↗</a></section>
        </div>
      </details>;
    })}
  </div>;
}
