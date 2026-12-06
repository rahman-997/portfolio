import Link from "next/link";
import { PROFILE_LINKS, type ProjectSlug } from "../portfolio-data";
import { TRANSLATIONS } from "../work/[slug]/study-translations";
import styles from "./resume.module.css";

const COPY = {
 ar:{title:"السيرة الذاتية بالعربية",name:"عبد الرحمن حجار",role:"مهندس واجهات أمامية · مصمم UI/UX · مطوّر Full-Stack",intro:"مهندس برمجيات يركز على الواجهات الأمامية وطالب هندسة كمبيوتر، يعمل على تطوير منتجات React وNext.js المتجاوبة، وتصميم واجهات قابلة للوصول ومتعددة اللغات مع RTL وتجارب متكاملة موثوقة.",profile:"أطوّر منتجات متجاوبة وقابلة للوصول باستخدام React وNext.js وTypeScript وتصميم تفاعل مدروس. تبرز الأعمال المختارة واجهات متعددة اللغات ولوحات معلومات وتطبيقات PWA، والبنية المتكاملة والاختبارات والانضباط التشغيلي وراءها.",profileTitle:"الملف المهني",educationTitle:"التعليم",education:"هندسة الكمبيوتر",location:"جامعة Nişantaşı · إسطنبول، تركيا",skills:"المهارات التقنية",projects:"أعمال مختارة في تطوير المنتجات والهندسة",caseStudy:"دراسة الحالة",pdf:"تحميل السيرة الذاتية الإنجليزية PDF",contact:"الملفات المهنية",labels:{"fitflow":"تطبيق لياقة PWA قابل للتثبيت","mizan":"لوحة مالية تراعي الخصوصية","bookhaven":"نظام تجارة إلكترونية متكامل","eventify":"منصة فعاليات موزعة","venues-api":"هندسة خلفية · REST"} ,skillLabels:{"Responsive Design":"التصميم المتجاوب","Accessibility":"إمكانية الوصول","Security":"الأمان","Observability":"قابلية المراقبة"}},
 tr:{title:"Türkçe özgeçmiş",name:"Abdulrahman Hajar",role:"Frontend Mühendisi · UI/UX Tasarımcısı · Full-Stack Geliştirici",intro:"Duyarlı React ve Next.js ürünleri, erişilebilir UI/UX, çok dilli RTL arayüzleri ve güvenilir full-stack deneyimleri geliştiren frontend odaklı yazılım mühendisi ve Bilgisayar Mühendisliği öğrencisi.",profile:"React, Next.js, TypeScript ve özenli etkileşim tasarımıyla duyarlı, erişilebilir ürünler geliştiriyorum. Seçili çalışmalar çok dilli RTL arayüzleri, panolar, PWA'lar ve bunların arkasındaki full-stack mimariyi, testleri ve operasyonel disiplini gösteriyor.",profileTitle:"Profesyonel profil",educationTitle:"Eğitim",education:"Bilgisayar Mühendisliği",location:"Nişantaşı Üniversitesi · İstanbul, Türkiye",skills:"Teknik yetkinlikler",projects:"Seçili ürün ve mühendislik çalışmaları",caseStudy:"Vaka çalışması",pdf:"İngilizce özgeçmiş PDF indir",contact:"Profesyonel profiller",labels:{"fitflow":"Kurulabilir fitness PWA","mizan":"Gizlilik odaklı finans paneli","bookhaven":"Full-stack ticaret sistemi","eventify":"Dağıtık etkinlik platformu","venues-api":"Arka uç mühendisliği · REST"},skillLabels:{"Responsive Design":"Duyarlı tasarım","Accessibility":"Erişilebilirlik","Security":"Güvenlik","Observability":"Gözlemlenebilirlik"}},
} as const;
export default function LocalizedResume({skills,projects}:{skills:readonly string[];projects:readonly {slug:ProjectSlug;name:string}[]}) {
 return <div className={styles.resumeTranslations} data-resume-translations>
   {(["ar","tr"] as const).map(locale=>{
    const t=COPY[locale];
    const labels:Readonly<Record<string,string>>=t.skillLabels;
    return <details key={locale} className={styles.resumeTranslation} lang={locale} dir={locale==="ar"?"rtl":"ltr"} data-resume-translation={locale}>
      <summary>{t.title}</summary>
      <div className={styles.translationBody} id={`resume-${locale}`}>
        <h2>{t.name}</h2><strong>{t.role}</strong><p>{t.intro}</p>
        <section data-resume-section="profile"><h3>{t.profileTitle}</h3><p>{t.profile}</p></section>
        <section data-resume-section="education"><h3>{t.educationTitle}</h3><p>{t.education}</p><p>{t.location}</p></section>
        <section data-resume-section="skills"><h3>{t.skills}</h3><div className={styles.skills}>{skills.map(skill=><span key={skill}>{labels[skill]??skill}</span>)}</div></section>
        <section data-resume-section="projects"><h3>{t.projects}</h3>{projects.map(project=><div className={styles.translatedProject} key={project.slug}><h4>{project.name}</h4><strong>{t.labels[project.slug]}</strong><p>{TRANSLATIONS[project.slug][locale].summary}</p><Link prefetch={false} href={`/work/${project.slug}/#study-${locale}`}>{t.caseStudy} ↗</Link></div>)}</section>
        <section data-resume-section="contact"><h3>{t.contact}</h3><div className={styles.translationLinks}><a href={PROFILE_LINKS.github} target="_blank" rel="noopener noreferrer">GitHub ↗</a><a href={PROFILE_LINKS.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a><a href="/Abdulrahman-Hajar-Frontend-Resume.pdf" download>{t.pdf} ↓</a></div></section>
      </div>
    </details>;
   })}
 </div>;
}
