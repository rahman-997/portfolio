"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { captureSrcSet } from "./responsive-captures";
import type { Locale } from "./locale";
import type { CatalogLabels } from "./client-labels";
import type { ProjectGroup } from "./projects";
import type { LocalizedProject } from "./localized-projects";
import styles from "./experience.module.css";
import { AVAILABILITY_COPY, type AvailabilityFilter } from "./availability";

type Filter = "all" | ProjectGroup;
type Sort = "featured" | "name" | "study";
type View = "gallery" | "list";
const VIEW_COPY: Record<Locale,{label:string;gallery:string;list:string;reset:string}> = {
  en:{label:"Project display",gallery:"Gallery",list:"Compact list",reset:"Reset project filters"},
  ar:{label:"طريقة عرض المشاريع",gallery:"معرض",list:"قائمة مختصرة",reset:"إعادة ضبط عوامل التصفية"},
  tr:{label:"Proje görünümü",gallery:"Galeri",list:"Kompakt liste",reset:"Proje filtrelerini sıfırla"},
};
const SORT_COPY: Record<Locale, {label:string; featured:string; name:string; study:string}> = {
  en:{label:"Sort projects",featured:"Featured order",name:"Name A–Z",study:"Case studies first"},
  ar:{label:"ترتيب المشاريع",featured:"الترتيب المختار",name:"حسب الاسم",study:"دراسات الحالة أولاً"},
  tr:{label:"Projeleri sırala",featured:"Öne çıkan sıra",name:"Ada göre A–Z",study:"Önce vaka çalışmaları"},
};
const INDEX_COPY: Record<Locale,{title:string;link:string}> = {
  en:{title:"Jump to a project",link:"Project link"},
  ar:{title:"انتقل إلى مشروع",link:"رابط المشروع"},
  tr:{title:"Projeye git",link:"Proje bağlantısı"},
};
const RECOVERY_COPY: Record<Locale,{hidden:string;show:string}> = {
  en:{hidden:"The linked project is hidden by your current filters.",show:"Clear filters and open project"},
  ar:{hidden:"المشروع المرتبط مخفي بسبب عوامل التصفية الحالية.",show:"مسح عوامل التصفية وفتح المشروع"},
  tr:{hidden:"Bağlantıdaki proje mevcut filtreler nedeniyle gizli.",show:"Filtreleri temizle ve projeyi aç"},
};
function subscribeToHash(notify:()=>void) {
  window.addEventListener("hashchange",notify);
  return ()=>window.removeEventListener("hashchange",notify);
}
const readHash = ()=>window.location.hash;
const serverHash = ()=>"";
export default function ProjectExplorer({locale,labels:t,projects}:{locale:Locale;labels:CatalogLabels;projects:readonly LocalizedProject[]}) {
  const [filter,setFilter] = useState<Filter>("all");
  const [query,setQuery] = useState("");
  const [availability,setAvailability] = useState<AvailabilityFilter>("all");
  const [sort,setSort] = useState<Sort>("featured");
  const sortCopy = SORT_COPY[locale];
  const [view,setView] = useState<View>("gallery");
  const viewCopy = VIEW_COPY[locale];
  const indexCopy = INDEX_COPY[locale];
  const hasFilters = filter !== "all" || query !== "" || availability !== "all" || sort !== "featured";
  const hash = useSyncExternalStore(subscribeToHash,readHash,serverHash);
  const recoveryCopy = RECOVERY_COPY[locale];
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const focusSearch = (event: KeyboardEvent) => {
      if (event.key !== "/" || !event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.defaultPrevented || event.isComposing || event.repeat) return;
      if (document.querySelector("dialog[open]")) return;
      const target = event.target;
      if (target instanceof HTMLElement && (
        target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)
      )) return;
      if (!inputRef.current || inputRef.current.disabled) return;
      event.preventDefault();
      inputRef.current.focus();
    };
    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  }, []);
  const access=AVAILABILITY_COPY[locale];
  const filters: {id:Filter; label:string}[] = [
    {id:"all",label:t.filterAll},
    {id:"product",label:t.filterProduct},
    {id:"backend",label:t.filterBackend},
    {id:"tools",label:t.filterTools}
  ];
  const searchCopy = {
    en: { label: "Search projects or technologies", placeholder: "Try React, Mizan or API…", clear: "Clear search", empty: "No matching projects. Try another keyword or reset the filters.", reset: "Show all projects", hint: "Press Alt + / to search" },
    ar: { label: "ابحث عن مشروع أو تقنية", placeholder: "جرّب React أو Mizan أو API…", clear: "مسح البحث", empty: "ما لقينا مشاريع مطابقة. جرّب كلمة ثانية أو امسح الفلاتر.", reset: "عرض كل المشاريع", hint: "اضغط Alt + / للبحث" },
    tr: { label: "Proje veya teknoloji ara", placeholder: "React, Mizan veya API deneyin…", clear: "Aramayı temizle", empty: "Eşleşen proje bulunamadı. Başka bir kelime deneyin veya filtreleri sıfırlayın.", reset: "Tüm projeleri göster", hint: "Aramak için Alt + / tuşlarına basın" },
  }[locale];
  const previewLabel = {
    en: "Real project interface preview",
    ar: "معاينة من واجهة المشروع الحقيقية",
    tr: "Gerçek proje arayüzü önizlemesi",
  }[locale];
  const cardCopy = {
    en: { screenshot:"Real interface capture", noCapture:"No reviewed screenshot", studyLanguage:"English, Arabic and Turkish", group:{product:"Digital product",backend:"Backend system",tools:"Developer tooling"}, demo:"Open public demo", api:"API health endpoint" },
    ar: { screenshot:"لقطة من الواجهة الحقيقية", noCapture:"لا توجد لقطة مراجَعة", studyLanguage:"العربية والإنجليزية والتركية", group:{product:"منتج رقمي",backend:"نظام خلفي",tools:"أدوات للمطورين"}, demo:"فتح الديمو العام", api:"نقطة فحص حالة API" },
    tr: { screenshot:"Gerçek arayüz görüntüsü", noCapture:"İncelenmiş ekran görüntüsü yok", studyLanguage:"Türkçe, İngilizce ve Arapça", group:{product:"Dijital ürün",backend:"Arka uç sistemi",tools:"Geliştirici araçları"}, demo:"Herkese açık demoyu aç", api:"API sağlık uç noktası" },
  }[locale];
  const normalizedQuery = query.trim().toLocaleLowerCase(locale);
  const filtered = projects.filter(p => {
    if (filter !== "all" && p.group !== filter) return false;
    if (availability !== "all" && p.availability !== availability) return false;
    if (!normalizedQuery) return true;
    const searchable = [p.name, p.id, ...p.stack, p.headline, p.description]
      .join(" ").toLocaleLowerCase(locale);
    return searchable.includes(normalizedQuery);
  });
  const ordered = [...filtered];
  if (sort === "name") ordered.sort((a,b)=>a.name.localeCompare(b.name,"en",{sensitivity:"base"}));
  if (sort === "study") ordered.sort((a,b)=>Number(Boolean(b.study))-Number(Boolean(a.study)));
  const linkedProject = projects.find(p=>hash===`#project-${p.id}`);
  const hiddenProject = linkedProject && !ordered.some(p=>p.id===linkedProject.id) ? linkedProject : undefined;
  const clearFilters = () => { setQuery(""); setFilter("all"); setAvailability("all"); setSort("featured"); };
  const resetSearch = () => { clearFilters(); inputRef.current?.focus(); };
  const recoverProject = () => {
    if (!hiddenProject) return;
    flushSync(clearFilters);
    const target = document.getElementById(`project-${hiddenProject.id}`);
    target?.focus({preventScroll:true});
    target?.scrollIntoView({block:"start",behavior:"instant"});
  };
  return <>
    <div className={styles.projectToolbar}>
      <div className={styles.filterList} role="group" aria-label={t.projectEyebrow}>
        {filters.map(item=><button key={item.id} type="button"
          className={filter===item.id?styles.filterActive:styles.filter}
          aria-pressed={filter===item.id} onClick={()=>setFilter(item.id)}>{item.label}</button>)}
      </div>
      <output className={styles.resultCount} aria-live="polite">{String(filtered.length).padStart(2,"0")} {t.projectCount}</output>
    </div>
    <div className={styles.projectSearchBar}>
      <div className={styles.projectSearchField}>
        <label htmlFor="portfolio-project-search">{searchCopy.label}</label>
        <div className={styles.projectSearchInput}>
          <span aria-hidden="true" className={styles.projectSearchSymbol}>⌕</span>
          <input id="portfolio-project-search" ref={inputRef} type="search" autoComplete="off"
            value={query} placeholder={searchCopy.placeholder}
            onChange={event => setQuery(event.target.value)}
            onKeyDown={event => { if (event.key === "Escape" && query) { event.preventDefault(); setQuery(""); } }}
            aria-controls="portfolio-project-results" aria-keyshortcuts="Alt+/" />
          {query ? <button type="button" aria-label={searchCopy.clear}
            onClick={() => { setQuery(""); inputRef.current?.focus(); }}>×</button> : <kbd aria-hidden="true" dir="ltr">Alt + /</kbd>}
        </div>
      </div>
      <span className={styles.projectSearchHint}>{searchCopy.hint}</span>
    </div>
    <div className={styles.availabilityBar}>
      <label htmlFor="portfolio-availability">{access.label}</label>
      <select id="portfolio-availability" value={availability}
        aria-describedby="portfolio-availability-note" aria-controls="portfolio-project-results"
        onChange={event=>setAvailability(event.target.value as AvailabilityFilter)}>
        <option value="all">{access.all}</option>
        {(["demo","limited","source","api"] as const).map(value=><option key={value} value={value}>{access.status[value]}</option>)}
      </select>
      <p id="portfolio-availability-note">{access.note}</p>
    </div>
    <div className={styles.gallerySort}>
      <label htmlFor="portfolio-project-sort">{sortCopy.label}</label>
      <select id="portfolio-project-sort" value={sort} aria-controls="portfolio-project-results"
        onChange={event=>setSort(event.target.value as Sort)}>
        {(["featured","name","study"] as const).map(value=><option key={value} value={value}>{sortCopy[value]}</option>)}
      </select>
    </div>
    <div className={styles.galleryViewBar}>
      <div className={styles.galleryViewGroup} role="group" aria-label={viewCopy.label}>
        {(["gallery","list"] as const).map(value=><button type="button" key={value} data-project-view={value}
          aria-controls="portfolio-project-results" aria-pressed={view===value} onClick={()=>setView(value)}>{viewCopy[value]}</button>)}
      </div>
      {hasFilters && <button type="button" className={styles.galleryReset} data-project-reset onClick={resetSearch}>{viewCopy.reset}</button>}
    </div>
    {hiddenProject && <div className={styles.projectRecovery} data-project-recovery>
      <p role="status">{recoveryCopy.hidden} <strong>{hiddenProject.name}</strong></p>
      <button type="button" onClick={recoverProject}>{recoveryCopy.show}</button>
    </div>}
    {ordered.length > 0 && <details className={styles.projectIndex} data-project-index>
      <summary>{indexCopy.title}</summary>
      <ul>{ordered.map(p=><li key={p.id}><a href={`#project-${p.id}`}>{p.name}</a></li>)}</ul>
    </details>}
    <div className={styles.projectGrid} id="portfolio-project-results" data-project-layout={view}>
      {ordered.map(p=><article className={styles.project} key={p.id} id={`project-${p.id}`} tabIndex={-1} data-project-id={p.id} data-project-media={p.cover?"image":"text"}>
        <div className={styles.cardTop}>
          <span className={styles.projectNumber}>{String(p.order).padStart(2,"0")} · {cardCopy.group[p.group]}</span>
          <span className={p.original?styles.originalTag:styles.forkTag}>{p.original?t.original:t.fork}</span>
        </div>
        {p.cover ? <figure className={styles.projectMedia} data-project-capture="real"><div className={styles.projectPreview}>{/* eslint-disable-next-line @next/next/no-img-element -- static export uses local responsive derivatives */}
          <img src={p.cover} srcSet={captureSrcSet(p.cover)} alt={`${p.name} — ${previewLabel}`} width={1280} height={720} sizes="(max-width: 680px) calc(100vw - 40px), (max-width: 1020px) 45vw, 420px" loading="lazy" fetchPriority="low" decoding="async" className={styles.projectPreviewImage}/></div><figcaption>{cardCopy.screenshot}</figcaption></figure> : <div className={`${styles.projectMedia} ${styles.projectEvidence}`} data-project-capture="unavailable"><span className={styles.evidenceMark} aria-hidden="true">◇</span><span className={styles.captureCaption}>{cardCopy.noCapture}</span></div>}
        <h3>{p.name}</h3>
        <span className={styles.projectAvailability} data-availability={p.availability}>{access.status[p.availability]}</span>
        <strong className={styles.projectHeadline}>{p.headline}</strong>
        <p>{p.description}</p>
        <div className={styles.pillRow}>{p.stack.map(v=><span key={v}>{v}</span>)}</div>
        <div className={styles.projectActions}>
          {p.study?<a href={p.study} className={styles.projectPrimary} data-card-study aria-label={`${t.caseStudy} EN · AR · TR · ${p.name} · ${cardCopy.studyLanguage}`}>{t.caseStudy}<span className={styles.studyLanguage} aria-hidden="true">EN · AR · TR</span><span aria-hidden="true">↗</span></a>:null}
          {p.demo?<a href={p.demo} target="_blank" rel="noopener noreferrer">{p.demoNotice ? ({en:"Interface preview · limited",ar:"معاينة الواجهة · محدودة",tr:"Arayüz önizlemesi · sınırlı"}[locale]) : p.group==="backend" ? cardCopy.api : cardCopy.demo}<span aria-hidden="true">↗</span></a>:null}
          <a href={p.source} target="_blank" rel="noopener noreferrer">{t.source}<span aria-hidden="true">↗</span></a>
          <a href={`#project-${p.id}`} data-project-permalink aria-label={`${indexCopy.link} · ${p.name}`}>{indexCopy.link}<span aria-hidden="true">#</span></a>
        </div>
        {p.demoNotice ? <p className={styles.projectDemoNotice} data-demo-notice>{p.demoNotice}</p> : null}
      </article>)}
    </div>
    {filtered.length === 0 ? <div className={styles.projectEmpty} data-empty-project-results role="status">
      <p>{searchCopy.empty}</p>
      <button type="button" onClick={resetSearch}>{searchCopy.reset} ↗</button>
    </div> : null}
    <p className={styles.repoNotice}>{t.repoNotice} {t.otherLocaleNote}</p>
  </>;
}
