import type { Locale } from "./locale";

const COPY = {
  en:{title:"Build your project brief",note:"Your draft stays in this page until you download it. No submission, account or tracking. Do not enter confidential information.",fields:["Product or business goal","Target users and platforms","Essential features","Timeline and budget (optional)"],download:"Download my brief",clear:"Clear draft",fileTitle:"Project brief"},
  ar:{title:"جهّز وصف مشروعك",note:"تبقى مسودتك في هذه الصفحة حتى تحمّلها. لا إرسال ولا حساب ولا تتبع. لا تدخل معلومات سرية.",fields:["هدف المنتج أو النشاط التجاري","المستخدمون والمنصات المستهدفة","الميزات الأساسية","المدة والميزانية (اختياري)"],download:"تحميل وصف مشروعي",clear:"مسح المسودة",fileTitle:"وصف المشروع"},
  tr:{title:"Proje özetinizi oluşturun",note:"Taslağınız indirilene kadar bu sayfada kalır. Gönderim, hesap veya takip yoktur. Gizli bilgi girmeyin.",fields:["Ürün veya işletme hedefi","Hedef kullanıcılar ve platformlar","Temel özellikler","Süre ve bütçe (isteğe bağlı)"],download:"Proje özetimi indir",clear:"Taslağı temizle",fileTitle:"Proje özeti"},
} as const;
export type BriefBuilderCopy = typeof COPY[Locale];

export function briefBuilderCopy(locale: Locale): BriefBuilderCopy {
  return COPY[locale];
}
