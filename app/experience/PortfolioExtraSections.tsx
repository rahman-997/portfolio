import { PROFILE_LINKS } from "../portfolio-data";
import type { Locale } from "./locale";
import { extraSections } from "./extra-sections";
import { INQUIRY_COPY } from "./inquiry-copy";
import styles from "./sections.module.css";
import BriefBuilder from "./BriefBuilder";
import { briefBuilderCopy } from "./brief-builder-copy";

type Props={locale:Locale};

const developmentProjects = [
  { name: "SalesPilot AI", anchor: "dev-salespilot", group: "business", en: "CRM and sales follow-up workflows", ar: "إدارة علاقات العملاء ومتابعة فرص البيع", tr: "Müşteri ilişkileri ve satış takibi" },
  { name: "TABZEST", anchor: "tabzest", group: "business", demoPost: "https://www.linkedin.com/feed/update/urn:li:activity:7534354177750278145/", en: "Restaurant service and itemized bill splitting", ar: "خدمة الطاولات وتقسيم الفاتورة حسب الأصناف", tr: "Masa servisi ve kalem bazında hesap paylaşımı" },
  { name: "Smart QR Pager", anchor: "dev-smart-qr-pager", group: "business", en: "QR-based service requests for cafés and restaurants", ar: "طلبات خدمة عبر QR للمقاهي والمطاعم", tr: "Kafe ve restoranlar için QR ile servis çağrısı" },
  { name: "SıraHazır Core / PULSE", anchor: "dev-sirahazir", group: "business", en: "Queue management, appointments and service desks", ar: "إدارة الطوابير والمواعيد وشبابيك الخدمة", tr: "Sıra, randevu ve hizmet noktası yönetimi" },
  { name: "HajarCare ClinicOS", anchor: "dev-hajarcare", group: "business", en: "Clinic operations and staff workflows", ar: "تنظيم العمليات اليومية للعيادات وسير عمل الموظفين", tr: "Klinik operasyonları ve çalışan iş akışları" },
  { name: "HAJAR Studio", anchor: "dev-hajar-studio", group: "business", en: "Digital products for small businesses, including menus and website templates", ar: "منتجات رقمية للمشاريع الصغيرة تشمل قوائم الطعام وقوالب المواقع", tr: "Küçük işletmeler için dijital menüler ve web sitesi şablonları" },
  { name: "ATHRUA Studio", anchor: "dev-athrua", group: "tools", en: "Tools for working with local data and exporting CSV files", ar: "أدوات للتعامل مع البيانات المحلية وتصدير ملفات CSV", tr: "Yerel verilerle çalışma ve CSV dışa aktarma araçları" },
  { name: "Digital Rug MAX", anchor: "dev-digital-rug", group: "tools", en: "A floating desktop workspace for organizing files", ar: "مساحة عائمة على سطح المكتب لتنظيم الملفات", tr: "Dosyaları düzenlemek için yüzen masaüstü çalışma alanı" },
  { name: "Media Transfer Studio", anchor: "dev-media-transfer", group: "tools", en: "A utility for transferring photos and media files", ar: "أداة لنقل الصور وملفات الوسائط", tr: "Fotoğraf ve medya dosyalarını aktarma aracı" },
  { name: "Analysis Studio", anchor: "dev-analysis-studio", group: "tools", en: "A workspace for software analysis and architecture review", ar: "مساحة لتحليل البرمجيات ومراجعة بنيتها", tr: "Yazılım analizi ve mimari inceleme ortamı" },
  { name: "ARENA X", anchor: "dev-arena-x", group: "platforms", en: "Sports fixtures, competition browsing and data-source health", ar: "متابعة المباريات والبطولات وحالة مصادر البيانات الرياضية", tr: "Maç takvimi, turnuvalar ve veri kaynağı durumu" },
  { name: "AURA", anchor: "dev-aura", group: "platforms", en: "A multilingual creator-community platform", ar: "منصة مجتمعية متعددة اللغات لصنّاع المحتوى", tr: "İçerik üreticileri için çok dilli topluluk platformu" },
  { name: "KIVYRO Movement Studio", anchor: "dev-kivyro", group: "platforms", en: "Fitness and movement training", ar: "تنظيم تمارين اللياقة والحركة", tr: "Fitness ve hareket antrenmanları" },
  { name: "LIMAVYRA", anchor: "dev-limavyra", group: "learning", en: "Children’s animation and Arabic dubbing", ar: "إنتاج رسوم متحركة للأطفال ودبلجة عربية", tr: "Çocuklar için animasyon ve Arapça seslendirme" },
  { name: "RANA", anchor: "dev-rana", group: "learning", en: "A medical study companion for organizing learning materials", ar: "رفيق دراسي لتنظيم مواد تعلّم الطب", tr: "Tıp eğitimi materyallerini düzenlemek için çalışma asistanı" },
] as const;

const developmentGroups = [
  { id: "business", en: "Business & operations", ar: "الأعمال والعمليات", tr: "İş ve operasyonlar" },
  { id: "tools", en: "Tools & productivity", ar: "الأدوات والإنتاجية", tr: "Araçlar ve üretkenlik" },
  { id: "platforms", en: "Digital platforms", ar: "المنصات الرقمية", tr: "Dijital platformlar" },
  { id: "learning", en: "Learning & creative media", ar: "التعلّم والوسائط الإبداعية", tr: "Öğrenme ve yaratıcı medya" },
] as const;

export function DevelopmentProjects({locale}:Props) {
  const title = {en: "Projects in development", ar: "مشاريع قيد التطوير", tr: "Geliştirme aşamasındaki projeler"}[locale];
  const note = {
    en: "An overview of ongoing work. Inclusion does not imply a public demo or production readiness.",
    ar: "نظرة على الأعمال الجارية. وجود المشروع هنا لا يعني توفر ديمو عام أو جاهزيته للإنتاج.",
    tr: "Devam eden çalışmaların özeti. Burada yer almak, herkese açık demo veya üretime hazır olma anlamına gelmez.",
  }[locale];
  return <section className={styles.developmentDirectory} id="development" data-development-directory aria-labelledby="development-projects-heading">
    <header className={styles.directoryHeader}><h2 id="development-projects-heading">{title}</h2><span data-development-count>{developmentProjects.length}</span></header>
    <p className={styles.directoryIntro}>{note}</p>
    <nav className={styles.directoryNavigation} data-development-navigation aria-label={{en:"Jump to development category",ar:"انتقل إلى فئة مشاريع التطوير",tr:"Geliştirme kategorisine git"}[locale]}>
      {developmentGroups.map(group => <a key={group.id} href={"#development-group-" + group.id}>{group[locale]}</a>)}
    </nav>
    <div className={styles.directoryGroups}>
      {developmentGroups.map(group => {
        const projects = developmentProjects.filter(project => project.group === group.id);
        const heading = "development-group-" + group.id;
        return <div key={group.id} data-development-group={group.id} className={styles.directoryGroup}>
          <h3 id={heading} className={styles.directoryGroupTitle}>{group[locale]} <span aria-hidden="true">{String(projects.length).padStart(2,"0")}</span></h3>
          <ul className={styles.directoryGrid} aria-labelledby={heading}>
            {projects.map(project => <li key={project.anchor} id={project.anchor} className={styles.directoryItem} data-development-project="true">
              <h4 dir="auto">{project.name}</h4><p>{project[locale]}</p>
              {"demoPost" in project && <a className={styles.directoryLink} href={project.demoPost}>
                {{en: "Watch the TABZEST bill split on LinkedIn", ar: "شاهد تقسيم الفاتورة في TABZEST على لينكدإن", tr: "TABZEST ile hesap paylaşımını LinkedIn’de izleyin"}[locale]}
              </a>}
            </li>)}
          </ul>
        </div>;
      })}
    </div>
  </section>;
}

export function EvidenceSection({locale}:Props){
  const t=extraSections[locale].evidence;
  return <section id="highlights" className={styles.evidence} aria-labelledby="highlights-heading">
    <div className={styles.intro}>
      <div className={styles.eyebrow}>{t.eyebrow}</div>
      <div><h2 id="highlights-heading">{t.title}</h2><p>{t.lead}</p></div>
    </div>
    <div className={styles.evidenceGrid}>
      {t.cards.map((card)=><article key={card.project} className={styles.evidenceCard}>
        <div className={styles.evidenceTop}>
          <span className={styles.mono}>{card.code}</span>
          <span className={styles.proofIcon} aria-hidden="true">↗</span>
        </div>
        <span className={styles.projectName}>{card.project}</span>
        <h3>{card.result}</h3>
        <p>{card.detail}</p>
        <div className={styles.evidenceFoot}>
          <span>{card.proof}</span>
          <a href={card.href} aria-label={t.link+" · "+card.project}>
            {t.link}<span aria-hidden="true"> ↗</span>
          </a>
        </div>
      </article>)}
    </div>
  </section>;
}

export function ProcessSection({locale}:Props){
  const t=extraSections[locale].process;
  return <section id="process" className={styles.process} aria-labelledby="process-heading">
    <div className={styles.intro}>
      <div className={styles.eyebrow}>{t.eyebrow}</div>
      <div><h2 id="process-heading">{t.title}</h2><p>{t.lead}</p></div>
    </div>
    <ol className={styles.processGrid}>
      {t.steps.map((step,index)=><li key={step.phase} className={styles.processStep}
        data-workflow-step={index+1}>
        <span className={styles.processCount} aria-hidden="true">{String(index+1).padStart(2,"0")}</span>
        <span className={styles.mono}>{step.phase}</span>
        <h3>{step.title}</h3>
        <p>{step.detail}</p>
        <span className={styles.processArrow} aria-hidden="true">{index===t.steps.length-1?"✓":"↗"}</span>
      </li>)}
    </ol>
  </section>;
}

export function CollaborateSection({locale}:Props){
  const t=extraSections[locale].collaborate;
  const brief=INQUIRY_COPY[locale];
  const serviceEvidence = [{name:"FitFlow",href:"/work/fitflow/"}, {name:"Mizan Finance",href:"/work/mizan/"}, {name:"BookHaven",href:"/work/bookhaven/"}] as const;
  return <section id="collaborate" className={styles.collaborate} aria-labelledby="collaborate-heading">
    <div className={styles.intro}>
      <div className={styles.eyebrow}>{t.eyebrow}</div>
      <div><h2 id="collaborate-heading">{t.title}</h2><p>{t.lead}</p></div>
    </div>
    <div className={styles.collabGrid}>
      {t.cards.map((card,index)=><article className={styles.collabCard}
        data-collaboration-card={index+1} key={card.title}>
        <span className={styles.collabIcon} aria-hidden="true">{card.icon}</span>
        <div><span className={styles.mono}>{String(index+1).padStart(2,"0")} / {locale==="ar"?"مجال":locale==="tr"?"YETKİNLİK":"CAPABILITY"}</span>
          <h3>{card.title}</h3><p>{card.detail}</p></div>
        <ul className={styles.collabTags}>{card.tags.map(tag=><li key={tag}>{tag}</li>)}</ul>
        <a className={styles.serviceEvidence} href={serviceEvidence[index].href} data-service-evidence="true" aria-label={`${brief.evidenceLabel} · ${serviceEvidence[index].name} · ${card.title}`}><span><small>{brief.evidenceLabel}</small><strong>{serviceEvidence[index].name}</strong></span><span aria-hidden="true">↗</span></a>
      </article>)}
    </div>
    <section className={styles.inquiryPanel} aria-labelledby="inquiry-heading" data-project-brief="true">
      <div>
        <h3 id="inquiry-heading">{brief.title}</h3>
        <p>{brief.lead}</p>
        <ul className={styles.inquiryList}>
          {brief.items.map((item)=><li key={item} data-brief-item="true">{item}</li>)}
        </ul>
      </div>
      <div className={styles.inquiryContact}>
        <a className={styles.collabCta} href={PROFILE_LINKS.linkedin} rel="noopener noreferrer"
          target="_blank" aria-describedby="inquiry-note">{t.button}<span aria-hidden="true">↗</span></a>
        <a className={styles.briefDownload} href={`/briefs/project-brief-${locale}.txt`} download data-brief-download="true">{brief.downloadLabel}<span aria-hidden="true"> ↓</span></a>
        <p id="inquiry-note">{brief.note}</p>
      </div>
    </section>
    <BriefBuilder locale={locale} copy={briefBuilderCopy(locale)}/>
  </section>;
}

export function FaqSection({locale}:Props){
  const t=extraSections[locale].faq;
  return <section id="faq" className={styles.faq} aria-labelledby="faq-heading">
    <div className={styles.intro}>
      <div className={styles.eyebrow}>{t.eyebrow}</div>
      <div><h2 id="faq-heading">{t.title}</h2><p>{t.lead}</p></div>
    </div>
    <div className={styles.faqItems}>
      {t.items.map((item,index)=><details key={item.q} className={styles.faqItem}>
        <summary><span className={styles.mono}>{String(index+1).padStart(2,"0")}</span>
          <span>{item.q}</span><span className={styles.faqPlus} aria-hidden="true">+</span></summary>
        <p>{item.a}</p>
      </details>)}
    </div>
  </section>;
}
