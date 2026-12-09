import type { Locale } from "./locale";

const COPY = {
  en:{title:"Build your project brief",note:"Your draft stays in this page until you clear it or leave. Copying or downloading does not erase it. No submission, account or tracking. Do not enter confidential information.",fields:["Product or business goal","Target users and platforms","Essential features","Timeline and budget (optional)"],download:"Download my brief",clear:"Clear draft",fileTitle:"Project brief",preview:"Text preview",copy:"Copy text",copying:"Copying…",copied:"Text copied.",manualCopy:"Automatic copying unavailable. Select and copy the preview text manually."},
  ar:{title:"جهّز وصف مشروعك",note:"تبقى مسودتك في هذه الصفحة حتى تمسحها أو تغادرها. النسخ أو التحميل لا يمسحها. لا إرسال ولا حساب ولا تتبع. لا تدخل معلومات سرية.",fields:["هدف المنتج أو النشاط التجاري","المستخدمون والمنصات المستهدفة","الميزات الأساسية","المدة والميزانية (اختياري)"],download:"تحميل وصف مشروعي",clear:"مسح المسودة",fileTitle:"وصف المشروع",preview:"معاينة النص",copy:"نسخ النص",copying:"جارٍ النسخ…",copied:"تم نسخ النص.",manualCopy:"النسخ التلقائي غير متاح. حدّد نص المعاينة وانسخه يدوياً."},
  tr:{title:"Proje özetinizi oluşturun",note:"Taslağınız temizleyene veya sayfadan ayrılana kadar burada kalır. Kopyalama veya indirme taslağı silmez. Gönderim, hesap veya takip yoktur. Gizli bilgi girmeyin.",fields:["Ürün veya işletme hedefi","Hedef kullanıcılar ve platformlar","Temel özellikler","Süre ve bütçe (isteğe bağlı)"],download:"Proje özetimi indir",clear:"Taslağı temizle",fileTitle:"Proje özeti",preview:"Metin önizlemesi",copy:"Metni kopyala",copying:"Kopyalanıyor…",copied:"Metin kopyalandı.",manualCopy:"Otomatik kopyalama kullanılamıyor. Önizleme metnini seçip elle kopyalayın."},
} as const;
export type BriefBuilderCopy = typeof COPY[Locale];

export function briefBuilderCopy(locale: Locale): BriefBuilderCopy {
  return COPY[locale];
}
