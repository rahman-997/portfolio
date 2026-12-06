import type { Locale } from "./locale";

type FeaturedProject = {
  id: "fitflow" | "mizan";
  name: string;
  href: string;
  image: string;
  stack: string;
  alt: Record<Locale, string>;
  description: Record<Locale, string>;
  imageNote: Record<Locale, string>;
};

const FEATURED: readonly FeaturedProject[] = [
  {
    id: "fitflow",
    name: "FitFlow",
    href: "/work/fitflow/",
    image: "/projects/fitflow-real-interface.webp",
    stack: "Next.js / PWA / Responsive UI",
    alt: {
      en: "Real FitFlow guided interval timer, paused at 20 seconds",
      ar: "لقطة حقيقية لمؤقت التمارين في FitFlow قبل بدء الجولة",
      tr: "Gerçek FitFlow antrenman zamanlayıcısının başlangıç ekranı",
    },
    description: {
      en: "Fitness flows that turn training plans and progress into a focused, installable experience.",
      ar: "تجربة لياقة تجمع الخطط والتقدّم بمسارات واضحة وتطبيق قابل للتثبيت.",
      tr: "Antrenman planlarını ve ilerlemeyi odaklı, kurulabilir bir deneyimde birleştiren fitness arayüzü.",
    },
    imageNote: {
      en: "Real interface · public timer preview",
      ar: "واجهة حقيقية · معاينة المؤقت العام",
      tr: "Gerçek arayüz · herkese açık zamanlayıcı",
    },
  },
  {
    id: "mizan",
    name: "Mizan Finance",
    href: "/work/mizan/",
    image: "/projects/mizan-live-dashboard.webp",
    stack: "React / Data Visualization / RTL",
    alt: {
      en: "Mizan Finance interface screenshot using sample data",
      ar: "لقطة شاشة من واجهة Mizan Finance ببيانات تجريبية",
      tr: "Mizan Finance örnek verilerle ekran görüntüsü",
    },
    description: {
      en: "A private, bilingual finance dashboard designed for clear spending decisions and RTL reading.",
      ar: "لوحة مالية خاصة وثنائية اللغة لفهم المصروفات والميزانيات، مع دعم RTL.",
      tr: "Harcama ve bütçe kararlarını kolaylaştıran, RTL destekli, gizlilik odaklı finans paneli.",
    },
    imageNote: {
      en: "Real chart · bundled demo data",
      ar: "رسم بياني حقيقي · بيانات تجريبية",
      tr: "Gerçek grafik · örnek veriler",
    },
  },
] as const;

const COPY = {
  en: {
    label: "SELECTED PRODUCT / INTERACTIVE PREVIEW",
    capture: "Enlarge screenshot",
    original: "Open original file",
    close: "Close preview",
    work: "FEATURED WORK",
    choose: "Choose a featured project",
    view: "Read the case study",
    note: "Real product interfaces, not generated mockups",
  },
  ar: {
    label: "أعمال مختارة / معاينة تفاعلية",
    capture: "تكبير الصورة",
    original: "فتح الملف الأصلي",
    close: "إغلاق المعاينة",
    work: "عمل مختار",
    choose: "اختر مشروعاً مميزاً",
    view: "استعرض دراسة المشروع",
    note: "واجهات حقيقية من المشاريع، وليست تصاميم تخيلية",
  },
  tr: {
    label: "SEÇİLİ ÜRÜNLER / ETKİLEŞİMLİ ÖNİZLEME",
    capture: "Görseli büyüt",
    original: "Orijinal dosyayı aç",
    close: "Önizlemeyi kapat",
    work: "SEÇİLİ ÇALIŞMA",
    choose: "Öne çıkan projeyi seçin",
    view: "Proje incelemesini aç",
    note: "Yapay görseller değil, gerçek ürün arayüzleri",
  },
} as const;


export type LocalizedFeaturedProject = Omit<FeaturedProject, "alt" | "description" | "imageNote"> & {
  alt: string;
  description: string;
  imageNote: string;
};
export type FeaturedCopy = (typeof COPY)[Locale];

// Resolve multilingual content on the server; the client receives only its active locale.
export function featuredShowcaseData(locale: Locale): { projects: readonly LocalizedFeaturedProject[]; copy: FeaturedCopy } {
  return {
    projects: FEATURED.map(({ alt, description, imageNote, ...project }) => ({
      ...project, alt: alt[locale], description: description[locale], imageNote: imageNote[locale],
    })),
    copy: COPY[locale],
  };
}
