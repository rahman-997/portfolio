import type { ProjectSlug } from "../../portfolio-data";

export type Translation = {
  summary:string; problem:string; solution:string; architecture:readonly string[];
  decisions:readonly (readonly [string,string])[]; reliability:readonly string[];
  evidence:readonly string[]; availability:string; capture:string;
};

// Translations of the existing English engineering evidence, not new product claims.
export const TRANSLATIONS: Record<ProjectSlug,Record<"ar"|"tr",Translation>> = {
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
  },
  "eventify": {
  "ar": {
    "summary": "منصة فعاليات موجهة للإنتاج تشمل المصادقة ومسارات المنظمين والحجز وقوائم الانتظار، مع PostgreSQL وRedis ومهام BullMQ وفحوص التشغيل.",
    "problem": "يتعقد حجز الفعاليات عند ضرورة الحفاظ على اتساق السعة والإلغاء وقوائم الانتظار وإعادة المحاولة والمصادقة وحالة الذاكرة المؤقتة والمهام الخلفية. يهدف المشروع لإظهار حالات الفشل بدلاً من إخفائها خلف CRUD.",
    "solution": "يفصل النظام الحالة العلائقية المرجعية عن البنية القابلة للاستبدال. يحفظ PostgreSQL حالة المنتج الدائمة، ويدعم Redis التخزين المؤقت وتحديد المعدلات وتنسيق الطوابير. يحفظ صندوق صادر PostgreSQL نية تنفيذ المهام قبل إرسالها إلى عمال BullMQ.",
    "architecture": [
      "React/Vite PWA ثم HTTPS JSON ثم Express API",
      "المسار ثم المتحكم ثم الخدمة ثم المستودع أو مصدر البيانات",
      "PostgreSQL للحالة المرجعية؛ Redis للتخزين المؤقت وتحديد المعدلات وتنسيق الطوابير",
      "صندوق صادر PostgreSQL ثم عامل BullMQ للمهام الخلفية المستديمة"
    ],
    "decisions": [
      [
        "المرجعية قبل التسريع",
        "PostgreSQL مصدر الحقيقة، بينما Redis بنية مؤقتة مشتركة يمكن أن تتعطل دون إعادة تعريف حالة المنتج."
      ],
      [
        "استمرارية نية التنفيذ",
        "تُكتب مهام التأكيد وقوائم الانتظار المهمة إلى صندوق الصادر قبل إرسالها للطابور كي لا تضيع النية عند إعادة تشغيل Redis أو العامل."
      ],
      [
        "تشغيل قابل للتشخيص",
        "تتيح فحوص السلامة والجاهزية والمقاييس ومعرفات الطلبات والسجلات المهيكلة وفحوص الاعتماديات والإغلاق المنظم مراقبة التشغيل."
      ]
    ],
    "reliability": [
      "قراءات cache-aside مع الرجوع إلى PostgreSQL",
      "إعادة المحاولة والتأخير التدريجي في BullMQ",
      "ترقية قوائم الانتظار بمهام مستديمة",
      "فصل السلامة عن الجاهزية",
      "فحص زمن استجابة الاعتماديات",
      "تحليل الأمان في CI"
    ],
    "evidence": [
      "اختبارات التكامل",
      "قواعد البنية Dependency-cruiser",
      "Semgrep وCodeQL",
      "فحوص API والعامل",
      "التحقق من PWA",
      "التحقق من بناء الإنتاج"
    ],
    "availability": "فحص 7 كانون الأول 2026: نجح فحص كتالوج الفعاليات وجاهزية الخادم بعد الإقلاع. لم تُختبر الحجوزات والحسابات؛ وقد يتغيّر التوفر.",
    "capture": "لا تُعرض لقطة غير متحقق منها."
  },
  "tr": {
    "summary": "Kimlik doğrulama, organizatör akışları, rezervasyon ve bekleme listeleri; PostgreSQL, Redis, BullMQ arka plan işleri ve operasyon kontrolleri içeren üretim odaklı etkinlik platformu.",
    "problem": "Kapasite, iptal, bekleme listeleri, yeniden deneme, kimlik doğrulama, ortak önbellek ve arka plan yan etkileri tutarlı kalmalıdır. Amaç bu hata durumlarını CRUD arayüzünün arkasında gizlemek yerine göstermektir.",
    "solution": "Yetkili ilişkisel durum değiştirilebilir altyapıdan ayrılır. PostgreSQL kalıcı ürün durumunu tutar; Redis önbellek, hız sınırı ve kuyruk koordinasyonunu destekler. PostgreSQL outbox, önemli eşzamansız işlerin BullMQ işçilerine gönderilmesinden önce iş niyetini saklar.",
    "architecture": [
      "React/Vite PWA → HTTPS JSON → Express API",
      "Rota → denetleyici → servis → depo/veri kaynağı",
      "Yetkili durum için PostgreSQL; önbellek, hız sınırı ve kuyruk koordinasyonu için Redis",
      "Kalıcı arka plan yan etkileri için PostgreSQL outbox → BullMQ işçisi"
    ],
    "decisions": [
      [
        "Hızlandırmadan önce veri otoritesi",
        "PostgreSQL doğruluk kaynağıdır. Redis, ürün durumunu değiştirmeden arızalanabilen geçici ortak altyapıdır."
      ],
      [
        "Kalıcı eşzamansız iş niyeti",
        "Önemli onay ve bekleme listesi işleri kuyruğa gönderilmeden outbox'a yazılır; Redis veya işçi yeniden başlatıldığında niyet kaybolmaz."
      ],
      [
        "Teşhis edilebilir çalışma ortamı",
        "Sağlık, hazırlık, metrikler, istek kimlikleri, yapılandırılmış günlükler, bağımlılık kontrolleri ve kontrollü kapanış gözlemlenebilirliği sağlar."
      ]
    ],
    "reliability": [
      "PostgreSQL geri dönüşlü cache-aside okumaları",
      "BullMQ yeniden deneme ve kademeli bekleme",
      "Kalıcı işlerle bekleme listesi ilerletme",
      "Sağlık ve hazırlık ayrımı",
      "Bağımlılık gecikme kontrolleri",
      "CI güvenlik analizi"
    ],
    "evidence": [
      "Entegrasyon testleri",
      "Dependency-cruiser mimari kuralları",
      "Semgrep ve CodeQL",
      "API ve işçi çalışma kontrolleri",
      "PWA doğrulaması",
      "Üretim derlemesi doğrulaması"
    ],
    "availability": "7 Aralık 2026 kontrolü: başlangıç sonrasında etkinlik listesi ve hazırlık kontrolleri başarılıydı. Rezervasyon ve hesap akışları doğrulanmadı; erişim değişebilir.",
    "capture": "Doğrulanmamış ekran görüntüsü gösterilmez."
  }
},
  "bookhaven": {
  "ar": {
    "summary": "نظام تجارة إلكترونية متكامل يشمل اكتشاف المنتجات والمصادقة والأدوار وقائمة الرغبات والسلة والمراجعات وإتمام الشراء والطلبات والمخزون والإدارة باستخدام Next.js وExpress.",
    "problem": "لا يصبح متجر الكتب مقنعاً إلا عندما تتفق مسارات العملاء والتشغيل على قواعد العمل نفسها. يجب أن تعمل السلة وإتمام الشراء وانتقالات الطلبات والمخزون والمراجعات وإجراءات الإدارة كنظام واحد لا كشاشات معزولة.",
    "solution": "يتولى Next.js واجهة المنتج وحدود جلسة المتصفح، ويتولى Express واجهات API المحققة والتفويض وقواعد العمل والحفظ في MongoDB. تشمل الانتقالات القفل والتعويض وتغييرات الحالة المقيدة واستعادة المخزون.",
    "architecture": [
      "المتصفح ثم Next.js App Router",
      "معالجات Next.js BFF ثم Express 5 API",
      "تحقق Zod ومصادقة JWT وأدوار العميل والإدارة RBAC",
      "الخدمات ونماذج Mongoose ثم MongoDB"
    ],
    "decisions": [
      [
        "حدود واضحة",
        "Next.js للواجهة والجلسة، وExpress لقواعد العمل والتفويض والتحقق والحفظ."
      ],
      [
        "انتقالات تجارية أكثر أماناً",
        "قفل إتمام الشراء وانتقالات الطلب المقيدة والتعويض واستعادة المخزون تقلل التكرار وعدم الاتساق."
      ],
      [
        "نشر مجاني قابل للمراجعة",
        "يدعم النشر MongoDB Atlas وقاعدة تجريبية مضمّنة احتياطية لفحص المسار ضمن بيئة بلا تكلفة إضافية."
      ]
    ],
    "reliability": [
      "قفل تزامن إتمام الشراء",
      "تعويض عند فشل إتمام الشراء",
      "انتقالات ذرية لحالة الطلب",
      "لقطات تاريخية للعنوان والسعر",
      "استعادة المخزون عند الإلغاء الصحيح",
      "مسار السلامة والجاهزية"
    ],
    "evidence": [
      "اختبارات API باستخدام Jest وSupertest",
      "فحص الأنواع وبناء الواجهة والخلفية",
      "Helmet وCORS وتحديد المعدلات",
      "عقد OpenAPI 3.1",
      "مسارات تشغيل الإدارة",
      "GitHub Actions CI"
    ],
    "availability": "فحص 7 كانون الأول 2026: استجاب كتالوج الكتب؛ تستخدم المعاينة قاعدة بيانات مؤقتة قد تُعاد تهيئتها. لا تُدخل بيانات عملاء أو دفع حقيقية.",
    "capture": "لقطة حقيقية للمتجر العام دون مصادقة بتاريخ 24 تشرين الثاني 2026؛ لم يُفتح حساب عميل."
  },
  "tr": {
    "summary": "Next.js ve Express üzerinde ürün keşfi, kimlik doğrulama, roller, istek listesi, sepet, değerlendirmeler, ödeme adımı, siparişler, stok ve yönetimi kapsayan ticaret sistemi.",
    "problem": "Kitap mağazası ancak müşteri ve operasyon akışları aynı iş kurallarında birleştiğinde inandırıcı olur. Sepet, ödeme adımı, sipariş geçişleri, stok, değerlendirmeler ve yönetici işlemleri ayrı ekranlar değil tek sistem gibi davranmalıdır.",
    "solution": "Next.js ürün arayüzünü ve tarayıcı oturum sınırını; Express doğrulanmış API'leri, yetkilendirmeyi, iş kurallarını ve MongoDB kalıcılığını üstlenir. Geçişler kilitleme, telafi, korumalı durum değişiklikleri ve stok geri yükleme yollarını içerir.",
    "architecture": [
      "Tarayıcı → Next.js App Router",
      "Next.js BFF rota işleyicileri → Express 5 API",
      "Zod doğrulaması, JWT ve müşteri/yönetici RBAC",
      "Servisler ve Mongoose modelleri → MongoDB"
    ],
    "decisions": [
      [
        "Net sınırlar",
        "Next.js arayüzü ve oturumu; Express iş kuralları, yetkilendirme, doğrulama ve kalıcılığı üstlenir."
      ],
      [
        "Daha güvenli ticaret geçişleri",
        "Ödeme adımı kilidi, korumalı sipariş geçişleri, telafi ve stok geri yükleme yinelenen veya tutarsız işlemleri azaltır."
      ],
      [
        "İncelenebilir ücretsiz dağıtım",
        "MongoDB Atlas ve gömülü demo veritabanı yedeği, akışın sıfır ek maliyetli altyapıda incelenmesini sağlar."
      ]
    ],
    "reliability": [
      "Ödeme adımı eşzamanlılık kilidi",
      "Başarısız ödeme adımında telafi",
      "Atomik sipariş geçişleri",
      "Geçmiş başlık/fiyat kayıtları",
      "Geçerli iptalde stok geri yükleme",
      "Sağlık ve hazırlık rotası"
    ],
    "evidence": [
      "Jest ve Supertest API testleri",
      "Tip kontrolü ve ön uç/arka uç derlemeleri",
      "Helmet, CORS ve hız sınırlama",
      "OpenAPI 3.1 sözleşmesi",
      "Yönetici operasyon akışları",
      "GitHub Actions CI"
    ],
    "availability": "7 Aralık 2026 kontrolü: kitap kataloğu yanıt verdi; demo geçici veritabanı kullanır. Veriler sıfırlanabilir; gerçek müşteri veya ödeme bilgisi girmeyin.",
    "capture": "24 Kasım 2026 tarihinde oturum gerektirmeyen demodan alınmış gerçek mağaza görüntüsü; müşteri hesabına erişilmemiştir."
  }
},
  "venues-api": {
  "ar": {
    "summary": "خدمة REST باستخدام Express 5 توضح التحقق الصارم وتوزيع المسؤوليات والأخطاء المتوقعة وموارد UUID وحدود الحفظ واختبارات عقود HTTP.",
    "problem": "يصعب توسيع واجهات API الصغيرة عند جمع المسارات والتحقق وقواعد العمل والحفظ ومعالجة الأخطاء في طبقة واحدة. الهدف إبقاء خدمة CRUD مفهومة مع حدود هندسية تراعي الإنتاج.",
    "solution": "تستخدم الخدمة مسارات ذات إصدارات ووسيط Zod للمدخلات ومتحكمات لترجمة HTTP وخدمات لقواعد العمل والحفظ ومعالجة مركزية للأخطاء ومعرفات UUID يولدها الخادم ومسار JSON معزول للاختبارات.",
    "architecture": [
      "طلب HTTP ثم المسار والتحقق",
      "المتحكم لترجمة HTTP فقط",
      "الخدمة لقواعد العمل وحدود الحفظ",
      "مخزن JSON قابل للضبط مع حفظ معزول للاختبارات"
    ],
    "decisions": [
      [
        "مسؤوليات موزعة",
        "تربط المسارات نقاط النهاية بمخططات التحقق، وتترجم المتحكمات HTTP، وتتولى الخدمات قواعد العمل والحفظ."
      ],
      [
        "التحقق قبل منطق العمل",
        "يتحقق Zod من الأجسام والمعاملات والاستعلامات قبل وصول المدخلات غير الصالحة إلى الخدمة."
      ],
      [
        "حد واحد للأخطاء",
        "يتولى الوسيط المركزي تنسيق أخطاء HTTP المتوقعة وغير المتوقعة دون تكرار المعالجة في المتحكمات."
      ]
    ],
    "reliability": [
      "قاعدة تفرد غير حساسة لحالة الأحرف",
      "معرفات UUID وطوابع زمنية يولدها الخادم",
      "ملف حفظ قابل للضبط",
      "بيانات اختبارات معزولة",
      "صيغة أخطاء HTTP متوقعة",
      "نقطة نهاية السلامة"
    ],
    "evidence": [
      "اختبارات مستوى الخدمة",
      "اختبارات عقود HTTP فعلية",
      "TypeScript الصارم",
      "فحص الأنواع والاختبار والبناء",
      "واجهة API ذات إصدارات",
      "التحقق عبر CI"
    ],
    "availability": "نقطة نهاية السلامة تشير إلى إمكانية الوصول فقط ولا تثبت صحة جميع وظائف API.",
    "capture": "لا تُعرض لقطة غير متحقق منها."
  },
  "tr": {
    "summary": "Sıkı doğrulama, katmanlı sorumluluklar, öngörülebilir hatalar, UUID kaynakları, kalıcılık sınırları ve HTTP sözleşme testleri sunan Express 5 REST servisi.",
    "problem": "Yönlendirme, doğrulama, iş kuralları, kalıcılık ve hata işleme tek katmanda birleştiğinde küçük API'leri genişletmek zorlaşır. Amaç üretim odaklı sınırlarla kompakt CRUD servisini anlaşılır tutmaktır.",
    "solution": "Servis sürümlü rotalar, dış girdiler için Zod, HTTP çevirisi için denetleyiciler, iş kuralları ve kalıcılık için servisler, merkezi hata işleme, sunucuda üretilen UUID'ler ve izole JSON test kalıcılığı kullanır.",
    "architecture": [
      "HTTP isteği → rota ve doğrulama",
      "Denetleyici → yalnızca HTTP çevirisi",
      "Servis → iş kuralları ve kalıcılık sınırı",
      "İzole test kalıcılığı olan yapılandırılabilir JSON deposu"
    ],
    "decisions": [
      [
        "Katmanlı sorumluluklar",
        "Rotalar uç noktaları ve şemaları bağlar, denetleyiciler HTTP'yi çevirir, servisler iş kuralları ve kalıcılığı üstlenir."
      ],
      [
        "İş mantığından önce doğrulama",
        "Zod, geçersiz girdi servis katmanına girmeden gövdeleri, parametreleri ve sorguları doğrular."
      ],
      [
        "Tek hata sınırı",
        "Merkezi ara katman beklenen ve beklenmeyen HTTP hatalarını biçimlendirir; denetleyiciler aynı hata kodunu tekrarlamaz."
      ]
    ],
    "reliability": [
      "Büyük/küçük harften bağımsız benzersizlik",
      "Sunucuda üretilen UUID ve zaman damgaları",
      "Yapılandırılabilir kalıcılık dosyası",
      "İzole test verileri",
      "Öngörülebilir HTTP hata biçimi",
      "Sağlık uç noktası"
    ],
    "evidence": [
      "Servis düzeyinde testler",
      "Gerçek HTTP sözleşme testleri",
      "Katı TypeScript",
      "Tip kontrolü/test/derleme iş akışı",
      "Sürümlü API yüzeyi",
      "CI destekli doğrulama"
    ],
    "availability": "Sağlık uç noktası erişilebilirliği gösterir; tüm API işlevlerinin doğruluğunu kanıtlamaz.",
    "capture": "Doğrulanmamış ekran görüntüsü gösterilmez."
  }
}
};
