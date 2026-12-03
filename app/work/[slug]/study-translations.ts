import type { ProjectSlug } from "../../portfolio-data";

export type Translation = {
  summary:string; problem:string; solution:string; architecture:readonly string[];
  decisions:readonly (readonly [string,string])[]; reliability:readonly string[];
  evidence:readonly string[]; availability:string; capture:string;
};

// Translations of the existing English engineering evidence, not new product claims.
export const TRANSLATIONS: Partial<Record<ProjectSlug,Record<"ar"|"tr",Translation>>> = {
  fitflow:{
    ar:{
      summary:"منتج لياقة قابل للتثبيت يضم توصيات مخصصة وتمارين بفترات موجهة وتتبعاً أسبوعياً وحفظاً محلياً على الجهاز، مع دعم إمكانية الوصول ووظائف أساسية جاهزة للاستخدام دون اتصال.",
      problem:"لا تكفي صفحة لياقة ثابتة لإظهار سلوك المنتج. كان التحدي إنشاء مسار تدريب متكامل يتضمن حالة تطبيق حقيقية، وتوقيت التمارين، واستمرارية البيانات، والحالات الحدية للشاشات المختلفة، ومتطلبات إمكانية الوصول والعمل دون اتصال، من دون إضافة بنية حسابات غير ضرورية.",
      solution:"يحفظ FitFlow التقدم الأسبوعي على الجهاز، ويستخدم غلاف تطبيق PWA قابلاً للتثبيت لتسهيل الوصول، ويركز على مسار الاكتشاف ثم التوصية ثم الجلسة الموجهة ثم التقدم الأسبوعي والعودة مع حفظ الحالة.",
      architecture:["واجهة منتج باستخدام Next.js وReact","تخزين تقدم التدريب على الجهاز بواسطة localStorage في المتصفح","ملف Web App Manifest وعامل خدمة لدعم التثبيت والعمل الأساسي دون اتصال","نظام CSS متجاوب يدعم لوحة المفاتيح والدلالات البرمجية وتقليل الحركة"],
      decisions:[["التقدم محلياً أولاً","يحافظ التخزين المحلي على سرعة التجربة الأساسية وخصوصيتها ويتجنب تعقيد المصادقة الذي لا يفيد نطاق المنتج."],["PWA جزء من سلوك المنتج","يجعل ملف التعريف وعامل الخدمة قابلية التثبيت والاستخدام مع الاتصال المحدود جزءاً من التجربة، لا مجرد بند في قائمة الفحص."],["إمكانية الوصول في تصميم التفاعل","يُعامل التركيز المرئي للوحة المفاتيح ومعالم الصفحة الدلالية والحالة القابلة للوصول وتجاوز التنقل والتغذية الراجعة المباشرة للتقدم وتقليل الحركة كمتطلبات للنظام."]],
      reliability:["استمرارية الحالة على الجهاز","غلاف أساسي جاهز للعمل دون اتصال","احترام تفضيل تقليل الحركة","تنقل متجاوب","تركيز مرئي للوحة المفاتيح","التحقق من بناء الإنتاج"],
      evidence:["منشئ خطط مخصصة","مؤقت فترات تدريب موجهة","متتبع التمارين الأسبوعي","ملف PWA وعامل الخدمة","ESLint وفحوص المشروع","GitHub Actions CI"],
      availability:"رابط معاينة عامة؛ لا يُضمن توفر الخدمة حالياً أو اكتمال جميع الوظائف.",
      capture:"لقطة حقيقية لمؤقت التدريب الموجه من المعاينة العامة بتاريخ 24 تشرين الثاني 2026؛ دون حساب أو بيانات شخصية."
    },
    tr:{
      summary:"Kişiselleştirilmiş öneriler, yönlendirmeli interval antrenmanları, haftalık ilerleme, cihazda veri saklama, erişilebilirlik ve çevrimdışı kullanıma hazır çekirdek sunan kurulabilir fitness ürünü.",
      problem:"Statik bir fitness tanıtım sayfası ürün davranışını göstermez. Amaç, gereksiz hesap altyapısı eklemeden gerçek uygulama durumunu, zamanlama davranışını, kalıcılığı, farklı ekranlardaki uç durumları, erişilebilirlik gereksinimlerini ve çevrimdışı kullanım koşullarını içeren uçtan uca bir antrenman akışı oluşturmaktı.",
      solution:"FitFlow haftalık ilerlemeyi cihazda tutar, dayanıklı erişim için kurulabilir PWA kabuğunu kullanır ve keşif, öneri, yönlendirmeli seans, haftalık ilerleme ve durum korunarak geri dönüş akışına odaklanır.",
      architecture:["Next.js / React ürün arayüzü","Cihazdaki antrenman ilerlemesi için tarayıcı localStorage","Kurulabilir ve çevrimdışı kullanıma hazır davranış için Web App Manifest ve service worker","Klavye, semantik yapı ve azaltılmış hareket desteğine sahip duyarlı CSS sistemi"],
      decisions:[["Önce yerel ilerleme","Cihazda saklanan veriler temel deneyimi hızlı ve özel tutar; ürün kapsamına katkı sağlamayan kimlik doğrulama karmaşıklığını önler."],["Ürün davranışı olarak PWA","Manifest ve service worker sayesinde kurulabilirlik ve sınırlı bağlantıda kullanım yalnızca bir kontrol listesi maddesi değil, deneyimin parçasıdır."],["Etkileşim tasarımında erişilebilirlik","Görünür klavye odağı, semantik bölgeler, erişilebilir durum bilgisi, gezinmeyi atlama, canlı ilerleme geri bildirimi ve azaltılmış hareket sistem gereksinimleri olarak ele alınır."]],
      reliability:["Cihazda durum kalıcılığı","Çevrimdışı kullanıma hazır çekirdek kabuk","Azaltılmış hareket tercihine uyum","Duyarlı gezinme","Görünür klavye odağı","Üretim derlemesi doğrulaması"],
      evidence:["Kişiselleştirilmiş plan oluşturucu","Yönlendirmeli interval zamanlayıcısı","Haftalık antrenman takibi","PWA manifesti ve service worker","ESLint ve proje kontrolleri","GitHub Actions CI"],
      availability:"Herkese açık demo bağlantısıdır; güncel erişilebilirlik ve tüm işlevlerin çalışması garanti edilmez.",
      capture:"24 Kasım 2026 tarihinde herkese açık FitFlow demosundan alınmış gerçek interval zamanlayıcısı görüntüsü; hesap veya kişisel veri yoktur."
    }
  },
  mizan:{
    ar:{
      summary:"تطبيق مالي شخصي متجاوب يعتمد التخزين المحلي أولاً، ويضم إدارة المعاملات والميزانيات الشهرية وتصور المصروفات والتفاعلات القابلة للوصول والتعريب والإنجليزية ودعم RTL.",
      problem:"ينبغي أن تجعل لوحات المعلومات المالية البيانات الكثيفة مفهومة عبر أحجام الشاشات واتجاهات الكتابة المختلفة. ويجب أن يستطيع المستخدم تتبع المصروفات والميزانيات دون تقديم بيانات اعتماد مصرفية أو الاعتماد على حساب مستضاف.",
      solution:"يجمع ميزان بين مسارات المعاملات والميزانيات المتجاوبة والرسوم البيانية القابلة للوصول وحالات التحميل والأخطاء الواضحة والحفظ المحلي في المتصفح والتخطيط الملائم للغة. ويتيح النسخ الاحتياطي والاستعادة بصيغة JSON للمستخدم نقل بياناته بنفسه.",
      architecture:["تطبيق React وTypeScript متجاوب مع تنقل من جهة العميل","حالة مالية مشتركة وحالة واجهة معزولة للفلاتر والنوافذ الحوارية","نماذج محققة باستخدام Zod وReact Hook Form","تخزين المتصفح ونسخ JSON الاحتياطية واستعادتها؛ دون حساب مصرفي مرتبط","غلاف PWA قابل للتثبيت بواجهتين عربية RTL وإنجليزية LTR"],
      decisions:[["الخصوصية قيد في تصميم المنتج","تبقى بيانات المعاملات والميزانيات في المتصفح افتراضياً بدلاً من اشتراط الربط المصرفي أو حساب مستخدم بعيد."],["تخطيط متعدد اللغات وليس ترجمة فقط","تُراعى اتجاهات العربية والإنجليزية مع التنقل المتجاوب والتسميات ورسائل النماذج."],["قابلية نقل البيانات بدلاً من احتجازها","يتيح تصدير JSON واستعادته بعد التحقق للمستخدم الاحتفاظ بنسخة احتياطية وتأكيد استبدال البيانات صراحة."]],
      reliability:["حفظ المعاملات والميزانيات على الجهاز","نماذج محققة وأخطاء قابلة للمعالجة","استعادة JSON محققة مع تأكيد","تخزين مؤقت لغلاف التطبيق دون اتصال","تنقل بلوحة المفاتيح ودعم تقليل الحركة","شاشة OTP معاينة واجهة وليست مصادقة"],
      evidence:["تصفية المعاملات وترتيبها وإنشاؤها وتعديلها","تقدم الميزانية ورسوم التدفق النقدي لستة أشهر","واجهة إنجليزية وعربية مع RTL","اختبارات سلوك آلية موثقة في المشروع","أوامر lint وفحص الأنواع والبناء والتحقق من الواجهة موثقة","قائمة تحقق للإصدار توضح شروط الاعتماد التي لم تُغلق"],
      availability:"لا يتوفر رابط معاينة عامة متحقق منه؛ يمكن مراجعة المصدر ودراسة الحالة.",
      capture:"لقطة من البناء المحلي الثابت ببيانات معاملات تجريبية مضمّنة ومنحنيي التدفق النقدي، بتاريخ 25 تشرين الثاني 2026 بتوقيت إسطنبول."
    },
    tr:{
      summary:"İşlem yönetimi, aylık bütçeler, harcama görselleştirmeleri, erişilebilir etkileşimler, Arapça/İngilizce yerelleştirme ve sağdan sola düzenler sunan duyarlı, yerel öncelikli kişisel finans uygulaması.",
      problem:"Finans panoları yoğun bilgileri farklı ekran ve yazı yönlerinde anlaşılır kılmalıdır. Kullanıcılar banka kimlik bilgilerini vermeden veya barındırılan bir hesaba bağımlı olmadan harcamalarını ve bütçelerini takip edebilmelidir.",
      solution:"Mizan, duyarlı işlem ve bütçe akışlarını erişilebilir grafikler, açık yükleme ve hata durumları, yerel tarayıcı kalıcılığı ve dile uyumlu yerleşimle birleştirir. JSON yedekleme ve geri yükleme, kullanıcının kendi verisini taşımasını sağlar.",
      architecture:["İstemci tarafı gezinmeli duyarlı React / TypeScript uygulaması","Paylaşılan finans durumu ve filtreler ile iletişim kutuları için ayrılmış arayüz durumu","Zod ve React Hook Form ile doğrulanan formlar","Tarayıcı depolaması, JSON yedekleme ve geri yükleme; bağlı banka hesabı yok","Arapça RTL ve İngilizce LTR sunumlu kurulabilir PWA kabuğu"],
      decisions:[["Ürün kısıtı olarak gizlilik","İşlem ve bütçe verileri, banka entegrasyonu veya uzak hesap gerektirmek yerine varsayılan olarak tarayıcıda kalır."],["Sadece çeviri değil, çok dilli yerleşim","Arapça sağdan sola ve İngilizce soldan sağa arayüzler; duyarlı gezinme, etiketler ve form geri bildirimleriyle birlikte ele alınır."],["Bağımlılık yerine veri taşınabilirliği","Doğrulanmış JSON dışa aktarma ve geri yükleme, kullanıcının yedek tutmasına ve veri değiştirmeyi açıkça onaylamasına olanak tanır."]],
      reliability:["Cihazda işlem ve bütçe kalıcılığı","Doğrulanmış formlar ve giderilebilir hatalar","Onaylı ve doğrulanmış JSON geri yükleme","Çevrimdışı uygulama kabuğu önbelleği","Erişilebilir klavye gezinmesi ve azaltılmış hareket desteği","OTP ekranı kimlik doğrulama değil, arayüz önizlemesidir"],
      evidence:["İşlemleri filtreleme, sıralama, oluşturma ve düzenleme","Bütçe ilerlemesi ve altı aylık nakit akışı grafikleri","RTL destekli İngilizce ve Arapça arayüz","Projede belgelenmiş otomatik davranış testleri","Belgelenmiş lint, tip kontrolü, derleme ve arayüz doğrulama komutları","Çözülmemiş koşulları açıkça belirten üretim sürümü kontrol listesi"],
      availability:"Doğrulanmış herkese açık demo bağlantısı yoktur; kaynak kodu ve vaka çalışması incelenebilir.",
      capture:"25 Kasım 2026 tarihinde İstanbul saatiyle alınan, örnek işlemler ve iki nakit akışı eğrisi içeren yerel statik derleme ekran görüntüsü."
    }
  }
};
