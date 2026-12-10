import Image from "next/image";
import AIAtlas from "../ai-atlas";
import MobileNavigation from "./MobileNavigation";
import FeaturedShowcase from "./FeaturedShowcase";
import { featuredShowcaseData } from "./featured-showcase-data";
import { PROFILE_LINKS } from "../portfolio-data";
import { PUBLIC_PROJECT_COUNT, PUBLIC_CASE_STUDY_COUNT } from "./projects";
import ProjectExplorer from "./ProjectExplorer";
import { localizedProjects } from "./localized-projects";
import ExperienceControls from "./ExperienceControls";
import { DevelopmentProjects, EvidenceSection, ProcessSection, CollaborateSection, FaqSection } from "./PortfolioExtraSections";
import { extraSections } from "./extra-sections";
import type { Locale } from "./locale";
import { TEXT } from "./locale";
import { STUDIO_HERO } from "./studio-hero";
import { atlasCopy } from "./atlas-locale";
import styles from "./experience.module.css";

const stack = ["React", "Next.js", "TypeScript", "UI/UX", "Responsive Design", "Accessibility", "RTL / i18n", "PWA", "Node.js", "Express", "PostgreSQL", "GitHub Actions"];

export default function PortfolioExperience({locale}:{locale:Locale}) {
  const t=TEXT[locale];
  const more=extraSections[locale];
  const studio=STUDIO_HERO[locale];
  return <div className={styles.page} lang={locale} dir={locale==="ar"?"rtl":"ltr"}>
    <a className={styles.skip} href="#main">{t.skip}</a>
    <header className={styles.header} data-portfolio-header="true">
      <a className={styles.brand} href="#top" aria-label="Abdulrahman Hajar">
        <span className={styles.monogram} data-rahman-signature><Image src="/favicon.svg" width={48} height={48} alt="" unoptimized /></span>
        <span className={styles.brandText}><strong className={styles.editorialName}>Abdulrahman Hajar</strong><small>{t.role}</small></span>
      </a>
      <nav className={styles.nav} aria-label={locale==="ar"?"التنقل الرئيسي":locale==="tr"?"Ana gezinme":"Primary navigation"}>
        <a href="#work">{t.navWork}</a>
        <a href="#highlights">{more.navHighlights}</a>
        <a href="#ai-lab">{locale==="en"?"Explore AI Lab":t.navAtlas}</a>
        <a href="#collaborate">{locale==="ar"?"الخدمات":locale==="tr"?"Hizmetler":"Services"}</a>
        <a href="#about">{t.navAbout}</a>
        <a href="/resume/">{t.navResume}<span className={styles.langHint}> EN</span></a>
      </nav>
      <div className={styles.headerTools}>
        <ExperienceControls locale={locale} labels={{language:t.language,themeLight:t.themeLight,themeDark:t.themeDark}}/>
        <MobileNavigation locale={locale} labels={{language:t.language,navWork:t.navWork,navAtlas:t.navAtlas,navAbout:t.navAbout,navResume:t.navResume,navHighlights:more.navHighlights}}/>
      </div>
    </header>

    <main id="main">
      <section id="top" className={styles.hero} data-editorial-hero>
        <div className={styles.heroBackdrop} aria-hidden="true"/>
        <div className={styles.heroText}>
          <p className={styles.heroEyebrow} data-hero-eyebrow><span className={styles.liveDot} aria-hidden="true" data-hero-eyebrow-mark/><span className={styles.heroEyebrowCopy} data-hero-eyebrow-copy>{t.hello}</span></p>
          <h1><span>{t.heroTop}</span> <em>{t.heroBottom}</em></h1>
          <p className={styles.lead}>{t.heroLead}</p>
          <div className={styles.heroActions} role="group" aria-label={studio.actionLabel} data-hero-actions>
            <a className={styles.primaryAction} href="#work" data-hero-work>{t.workButton} <span aria-hidden="true">↗</span></a>
            <a className={styles.secondaryAction} href="#collaborate" data-studio-cta="hero">
              {studio.client} <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
        <div className={styles.heroVisual}>
          <FeaturedShowcase {...featuredShowcaseData(locale)}/>
        </div>
        <div className={styles.heroMeta} data-hero-meta>
          <div className={styles.heroResume}>
            <span id="hero-cv-context">{studio.cvContext}</span>
            <a href="/Abdulrahman-Hajar-Frontend-Resume.pdf" download aria-describedby="hero-cv-context" data-hero-cv>
              {studio.cv} <span aria-hidden="true">↓</span>
            </a>
          </div>
          <nav className={styles.profileLinks} aria-label={locale==="ar"?"حساباتي الرسمية":locale==="tr"?"Profil bağlantılarım":"My profiles"} data-brand-profiles>
            <a href={PROFILE_LINKS.github} target="_blank" rel="noopener noreferrer">GitHub <span aria-hidden="true">↗</span></a>
            <a href={PROFILE_LINKS.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn <span aria-hidden="true">↗</span></a>
            <a href={PROFILE_LINKS.instagram} target="_blank" rel="noopener noreferrer">Instagram <span aria-hidden="true">↗</span></a>
          </nav>
          <ul className={styles.heroProof} aria-label={studio.proofLabel}>
            {studio.proof.map((item)=><li key={item} data-hero-proof>{item}</li>)}
          </ul>
        </div>
      </section>

      <section className={styles.metrics} aria-label={t.projectEyebrow}>
        <div><strong>{String(PUBLIC_PROJECT_COUNT).padStart(2,"0")}</strong><span>{t.metricProjects}</span></div>
        <div><strong>{String(PUBLIC_CASE_STUDY_COUNT).padStart(2,"0")}</strong><span>{t.metricStudies}</span></div>
        <div><strong>03</strong><span>{t.metricLanguages}</span></div>
        <a href={PROFILE_LINKS.github} target="_blank" rel="noopener noreferrer">github.com/rahman-997 <span aria-hidden="true">↗</span></a>
      </section>

      <section id="work" className={styles.work}>
        <div className={styles.sectionHeader}>
          <p className={styles.sectionLabel}>{t.projectEyebrow}</p>
          <div><h2>{t.projectTitle}</h2><p>{t.projectLead}</p></div>
        </div>
        <ProjectExplorer locale={locale} projects={localizedProjects(locale)} labels={{filterAll:t.filterAll,filterProduct:t.filterProduct,filterBackend:t.filterBackend,filterTools:t.filterTools,projectEyebrow:t.projectEyebrow,projectCount:t.projectCount,original:t.original,fork:t.fork,caseStudy:t.caseStudy,source:t.source,repoNotice:t.repoNotice,otherLocaleNote:t.otherLocaleNote}}/>
        <DevelopmentProjects locale={locale}/>
      </section>

      <EvidenceSection locale={locale}/>

      <div className={styles.atlasSection}>
        <div className={styles.atlasIntro}>
          <p className={styles.sectionLabel}>{t.atlasEyebrow}</p>
          <h2>{t.atlasTitle}</h2>
        </div>
        <AIAtlas locale={locale} copy={atlasCopy[locale]}/>
      </div>

      <ProcessSection locale={locale}/>

      <section id="systems" className={styles.systems}>
        <div className={styles.sectionHeader}>
          <p className={styles.sectionLabel}>{t.systemEyebrow}</p>
          <div><h2>{t.systemTitle}</h2><p>{t.systemLead}</p></div>
        </div>
        <div className={styles.valueGrid}>
          {t.systemCards.map((card,i)=><article key={card.title}><span>0{i+1}</span><h3>{card.title}</h3><p>{card.text}</p></article>)}
        </div>
        <div id="stack" className={styles.techBar}>{stack.map(tech=><span key={tech}>{tech}</span>)}</div>
      </section>

      <section id="about" className={styles.about}>
        <div><p className={styles.sectionLabel}>{t.aboutEyebrow}</p><h2>{t.aboutTitle}</h2></div>
        <div><p>{t.aboutText}</p><span className={styles.education}>{t.aboutNote}</span></div>
      </section>

      <CollaborateSection locale={locale}/>
      <FaqSection locale={locale}/>

      <section id="contact" className={styles.contact}>
        <p>{locale==="ar"?"لنصنع شيئاً / RAHMAN":locale==="tr"?"BİRLİKTE ÜRETELİM / RAHMAN":"LET'S BUILD / RAHMAN"}</p>
        <h2>{t.endTitle}</h2>
        <p className={styles.contactLead}>{t.endText}</p>
        <div className={styles.actions}>
          <a className={styles.primaryAction} href={PROFILE_LINKS.github} target="_blank" rel="noopener noreferrer">{t.github} ↗</a>
          <a className={styles.secondaryAction} href={PROFILE_LINKS.linkedin} target="_blank" rel="noopener noreferrer">{t.linkedIn} ↗</a>
          <a className={styles.secondaryAction} href={PROFILE_LINKS.instagram} target="_blank" rel="noopener noreferrer" aria-label={locale==="ar"?"الحساب الشخصي على إنستغرام":locale==="tr"?"Kişisel Instagram profili":"Personal Instagram profile"} data-personal-instagram>Instagram <span aria-hidden="true">↗</span></a>
        </div>
      </section>
    </main>
    <footer className={styles.footer}><span className={styles.editorialFooter}><Image src="/favicon.svg" width={28} height={28} alt="" unoptimized /><b>Abdulrahman Hajar</b> © 2026</span><a href="#top">{t.top} ↑</a></footer>
  </div>;
}
