import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  PORTFOLIO_UPDATED_AT,
  PROJECTS,
  PROJECT_SLUGS,
  SITE_URL,
  type ProjectSlug,
} from "../../portfolio-data";
import styles from "./case-study.module.css";
import { PUBLIC_PROJECTS } from "../../experience/projects";
import { availabilityOf } from "../../experience/availability";
import StandaloneAppearance from "../../experience/StandaloneAppearance";
import ReaderNavigation from "../../experience/ReaderNavigation";
import LocalizedStudy from "./LocalizedStudy";
import { TRANSLATIONS } from "./study-translations";

type PageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return PROJECT_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const study = PROJECTS[slug as ProjectSlug];
  if (!study) return {};

  const title = `${study.name} Case Study — Abdulrahman Hajar`;
  const canonical = `/work/${slug}/`;
  const image = study.cover?.endsWith(".svg") ? "/opengraph-image" : study.cover ?? "/opengraph-image";

  return {
    title,
    description: study.summary,
    authors: [{ name: "Abdulrahman Hajar", url: SITE_URL }],
    keywords: [...study.stack, "software engineering case study"],
    alternates: { canonical },
    openGraph: {
      title,
      description: study.summary,
      type: "article",
      url: canonical,
      modifiedTime: PORTFOLIO_UPDATED_AT,
      siteName: "Abdulrahman Hajar — Software Engineering Portfolio",
      images: [{ url: image, width: 1200, height: 630, alt: `${study.name} software engineering case study` }],
    },
    twitter: { card: "summary_large_image", title, description: study.summary, images: [image] },
  };
}

export default async function CaseStudyPage({ params }: PageProps) {
  const { slug } = await params;
  const study = PROJECTS[slug as ProjectSlug];
  if (!study) notFound();

  const card = PUBLIC_PROJECTS.find(project => project.study === `/work/${slug}/`);
  const availability = card ? availabilityOf(card) : "source";
  const demoLabel = availability === "limited" ? "Open limited interface preview" : availability === "api" ? "Open API health endpoint" : "Open public demo";
  const evidenceNote = card?.demoNotice?.en ?? (availability === "source" ? "No verified public demo link is provided. Review the source and case study." : availability === "api" ? "A health endpoint indicates reachability, not full API correctness." : "Public demo link; current uptime and complete functionality are not guaranteed.");
  const coverDimensions = slug === "mizan"
    ? {width:1440,height:960}
    : slug === "fitflow"
      ? {width:1200,height:800}
      : slug === "bookhaven"
        ? {width:840,height:529}
        : {width:1200,height:630};
  const coverCaption = slug === "mizan"
    ? "Screenshot of the local static build, with bundled sample transactions and both rendered cash-flow curves. Captured on 25 November 2026 (Istanbul time)."
    : slug === "fitflow"
      ? "Real guided interval timer captured from the public FitFlow demo on 24 November 2026; no account or personal data."
      : slug === "bookhaven"
        ? "Real public storefront screenshot captured from the unauthenticated demo on 24 November 2026. No customer account accessed."
        : "Project preview.";

  const related = PROJECT_SLUGS.filter(item => item !== slug).map(item => ({ slug: item, name: PROJECTS[item].name, summary: PROJECTS[item].summary }));
  const canonicalUrl = `${SITE_URL}/work/${slug}/`;
  const caseStudyJsonLd = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    "@id": `${canonicalUrl}#case-study`,
    headline: `${study.name} software engineering case study`,
    description: study.summary,
    url: canonicalUrl,
    mainEntityOfPage: canonicalUrl,
    author: { "@id": `${SITE_URL}/#person` },
    isPartOf: { "@id": `${SITE_URL}/#website` },
    about: {
      "@type": "SoftwareSourceCode",
      name: study.name,
      description: study.summary,
      codeRepository: study.source,
      runtimePlatform: "Web",
      programmingLanguage: study.languages,
      targetProduct: { "@type": "SoftwareApplication", name: study.name, applicationCategory: "WebApplication", operatingSystem: "Web", ...(study.live ? { url: study.live } : {}) },
    },
    dateModified: PORTFOLIO_UPDATED_AT,
    inLanguage: "en",
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Portfolio", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Selected Work", item: `${SITE_URL}/#work` },
      { "@type": "ListItem", position: 3, name: study.name, item: canonicalUrl },
    ],
  };

  return (
    <main className={styles.page} lang="en" dir="ltr">
      {[caseStudyJsonLd, breadcrumbJsonLd].map((data, index) => (
        <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
      ))}

      <header className={styles.header}>
        <Link className={styles.brand} href="/" aria-label="Back to Abdulrahman Hajar portfolio"><Image src="/favicon.svg" width={38} height={38} alt="" unoptimized data-study-brand /><strong>Abdulrahman Hajar</strong></Link>
        <div className={styles.studyHeaderActions}><Link className={styles.back} href="/#work">← Selected work</Link><StandaloneAppearance className={styles.appearanceButton}/></div>
      </header>

      <article className={styles.article}>
        <section className={styles.hero}>
          <p className={styles.eyebrow}>{study.eyebrow}</p>
          <h1>{study.name}</h1>
          <p className={styles.summary}>{study.summary}</p>
          <nav className={styles.languageJump} aria-label="Read in another language" data-hero-language-jump><a href="#study-ar" lang="ar" dir="rtl">العربية</a><a href="#study-tr" lang="tr">Türkçe</a></nav>
          <div className={styles.actions}>
            {study.live ? <a href={study.live} target="_blank" rel="noopener noreferrer" data-study-demo={availability}>{demoLabel} ↗</a> : null}
            {study.runtime ? <a href={study.runtime} target="_blank" rel="noopener noreferrer">Runtime health ↗</a> : null}
            <a href={study.source} target="_blank" rel="noopener noreferrer">Inspect source ↗</a>
          </div>
          <p className={styles.evidenceNotice} data-study-availability={availability}>{evidenceNote}</p>
          <div className={styles.stack}>{study.stack.map((item) => <span key={item}>{item}</span>)}</div>
          {study.cover ? <figure className={styles.cover}><Image unoptimized src={study.cover} alt={`${study.name} project preview`} width={coverDimensions.width} height={coverDimensions.height} sizes="(max-width: 1240px) calc(100vw - 48px), 1240px" priority /><figcaption className={styles.coverCaption}>{coverCaption}</figcaption></figure> : null}
        </section>

      <ReaderNavigation fragment="work" arabic={card?.text.ar} turkish={card?.text.tr} hasTranslation={Boolean(TRANSLATIONS[slug as ProjectSlug])}/>
      <LocalizedStudy slug={slug as ProjectSlug} source={study.source}/>

        <nav className={styles.contents} aria-label="Case study contents" data-study-contents>
          <p>IN THIS CASE STUDY</p>
          <ol>{[["problem","Problem"],["solution","Solution"],["architecture","Architecture"],["decisions","Engineering decisions"],["reliability","Reliability"],["evidence","Evidence"]].map(([id,label])=><li key={id}><a href={`#${id}`}>{label}</a></li>)}</ol>
        </nav>
        <section className={styles.splitSection} id="problem">
          <div><span>01</span><h2>Problem</h2></div>
          <p>{study.problem}</p>
        </section>

        <section className={styles.splitSection} id="solution">
          <div><span>02</span><h2>Solution</h2></div>
          <p>{study.solution}</p>
        </section>

        <section className={styles.architectureSection} id="architecture">
          <div className={styles.sectionTitle}><span>03</span><h2>Architecture</h2></div>
          <div className={styles.architectureFlow}>{study.architecture.map((item, index) => <div key={item}><span>{String(index + 1).padStart(2, "0")}</span><p>{item}</p></div>)}</div>
        </section>

        <section className={styles.section} id="decisions">
          <div className={styles.sectionTitle}><span>04</span><h2>Engineering decisions</h2></div>
          <div className={styles.decisionGrid}>{study.decisions.map(([title, body]) => <article key={title}><h3>{title}</h3><p>{body}</p></article>)}</div>
        </section>

        <section className={styles.dualSection}>
          <div id="reliability">
            <div className={styles.sectionTitle}><span>05</span><h2>Reliability</h2></div>
            <div className={styles.signalList}>{study.reliability.map((item) => <div key={item}><i aria-hidden="true">✓</i><span>{item}</span></div>)}</div>
          </div>
          <div id="evidence">
            <div className={styles.sectionTitle}><span>06</span><h2>Evidence</h2></div>
            <div className={styles.signalList}>{study.evidence.map((item) => <div key={item}><i aria-hidden="true">↗</i><span>{item}</span></div>)}</div>
          </div>
        </section>

        <section className={styles.next}>
          <div><span>VERIFY IT</span><h2>The implementation is public.</h2><p>{"Review the source code, tests, architecture and implementation details. " + evidenceNote}</p></div>
          <div className={styles.nextLinks}>{study.live ? <a href={study.live} target="_blank" rel="noopener noreferrer">{demoLabel} ↗</a> : null}<a href={study.source} target="_blank" rel="noopener noreferrer">GitHub source ↗</a><Link href="/#work">More case studies →</Link></div>
        </section>
        <section className={styles.related} aria-labelledby="related-studies" data-related-studies>
          <p className={styles.eyebrow}>CONTINUE EXPLORING</p>
          <h2 id="related-studies">More engineering case studies.</h2>
          <div className={styles.relatedGrid}>{related.map(item=><Link key={item.slug} href={`/work/${item.slug}/`} prefetch={false}><strong>{item.name}</strong><span>{item.summary}</span><span className={styles.relatedAction}>Read case study <span aria-hidden="true">↗</span></span></Link>)}</div>
          <Link className={styles.inquiry} href="/#collaborate">Discuss your project <span aria-hidden="true">↗</span></Link>
        </section>
      </article>
    </main>
  );
}
