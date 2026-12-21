import type { DemoMeta } from '../types';

export const meta: DemoMeta = {
  slug: 'sarhan-auto',
  domain: 'sarhanauto.jo',
  name: { en: 'Sarhan Auto Care', ar: 'سرحان لصيانة السيارات' },
  type: { en: 'Car service & repair garage', ar: 'كراج صيانة وتصليح سيارات' },
  tagline: {
    en: 'An independent garage in Marka where you can watch your repair live and approve every dinar.',
    ar: 'كراج مستقل في ماركا تتابع فيه تصليح سيارتك مباشرة وتوافق على كل دينار.',
  },
  brief: {
    en: 'Customers kept calling to ask “is my car ready?”, extra repairs were approved over unclear phone calls, prices felt arbitrary, and bookings lived on a whiteboard.',
    ar: 'الزبائن يتصلون باستمرار ليسألوا «جهزت السيارة؟»، والتصليحات الإضافية تُعتمد بمكالمات غير واضحة، والأسعار تبدو عشوائية، والحجوزات مكتوبة على لوح أبيض.',
  },
  solution: {
    en: 'A workshop-dashboard site built around a live repair tracker: a job code shows every step, mechanic notes and photos, and lets the customer approve or decline each extra item while the total updates. A fixed-price menu by car class powers online booking with pickup and delivery.',
    ar: 'موقع بروح لوحة تحكّم الكراج مبني حول متتبّع تصليح مباشر: رقم الطلب يعرض كل مرحلة وملاحظات الميكانيكي والصور، ويتيح للزبون الموافقة على كل بند إضافي أو رفضه مع تحديث المجموع فوراً. وقائمة أسعار ثابتة حسب فئة السيارة تشغّل الحجز أونلاين مع خدمة الاستلام والتوصيل.',
  },
  features: {
    en: [
      'Live repair tracker with job code + phone check',
      'Approve or decline extra work, total updates live',
      'Step timeline, mechanic notes and bay photos',
      'Fixed-price menu that changes with car class',
      'Service booking with make/model, slots and pickup',
      'Odometer-based service planner',
      'Dashboard warning light guide with urgency and next steps',
      'My garage: several cars with mileage and service history',
      'Fuel log: litres per 100 km, cost per km and trend',
      'Noise finder: likely causes by place, timing and sound',
      'Tyre tool: size decoder, tyre age from the DOT code and pressure',
      'Repair or replace: the numbers for an older car, with cash now',
      'Trip check: a printable road-trip list by season and distance',
    ],
    ar: [
      'متتبّع تصليح مباشر برقم الطلب والتحقق من الموبايل',
      'موافقة أو رفض للشغل الإضافي مع تحديث المجموع فوراً',
      'مراحل التصليح وملاحظات الميكانيكي وصور الرافعة',
      'قائمة أسعار ثابتة تتغيّر حسب فئة السيارة',
      'حجز صيانة باختيار السيارة والموعد والاستلام',
      'مخطّط صيانة حسب قراءة العدّاد',
      'دليل أضواء لوحة القيادة مع مدى الخطورة والخطوة التالية',
      'كراجي: عدة سيارات مع العدّاد وسجل الصيانة',
      'سجل الوقود: لتر لكل 100 كم وتكلفة الكيلومتر والاتجاه',
      'كاشف الأصوات: أسباب محتملة حسب المكان والوقت والصوت',
      'أداة الإطارات: قراءة المقاس وعمر الإطار من رمز DOT والضغط',
      'إصلاح أم استبدال: الأرقام لسيارة قديمة، مع المال المطلوب الآن',
      'فحص الرحلة: قائمة قابلة للطباعة حسب الفصل والمسافة',
    ],
  },
  views: ['', 'services', 'book', 'track', 'about', 'warning-lights', 'garage', 'fuel-log', 'noise-finder', 'tyre-tool', 'repair-or-replace', 'trip-check', '404'],
  pages: {
    en: ['Home', 'Services & prices', 'Book a service', 'Track my car', 'About', 'Warning lights', 'My garage', 'Fuel log', 'Noise finder', 'Tyre tool', 'Repair or replace', 'Trip check'],
    ar: ['الرئيسية', 'الخدمات والأسعار', 'احجز صيانة', 'تتبّع سيارتي', 'من نحن', 'أضواء التحذير', 'كراجي', 'سجل الوقود', 'كاشف الأصوات', 'أداة الإطارات', 'إصلاح أم استبدال', 'فحص الرحلة'],
  },
  palette: [
    { name: { en: 'Racing red', ar: 'أحمر السباق' }, hex: '#d7261e' },
    { name: { en: 'Graphite', ar: 'غرافيت' }, hex: '#1b2026' },
    { name: { en: 'Steel paper', ar: 'رمادي فولاذي فاتح' }, hex: '#eceef0' },
    { name: { en: 'Petrol teal', ar: 'أزرق بترولي' }, hex: '#0d7480' },
    { name: { en: 'Signal amber', ar: 'كهرماني إشارة' }, hex: '#f0a020' },
  ],
  fonts: [
    { role: { en: 'Headings', ar: 'العناوين' }, family: 'Barlow Condensed' },
    { role: { en: 'Body', ar: 'النصوص' }, family: 'Barlow' },
    { role: { en: 'Numbers, plates & codes', ar: 'الأرقام واللوحات والرموز' }, family: 'Chakra Petch' },
    { role: { en: 'Arabic headings', ar: 'العناوين العربية' }, family: 'Noto Kufi Arabic' },
    { role: { en: 'Arabic body', ar: 'النصوص العربية' }, family: 'Almarai' },
  ],
  fontsUrl:
    'https://fonts.googleapis.com/css2?family=Almarai:wght@400;700;800&family=Barlow+Condensed:wght@500;600;700;800&family=Barlow:wght@400;500;600;700&family=Chakra+Petch:wght@500;600;700&family=Noto+Kufi+Arabic:wght@500;600;700;800&display=swap',
  themeColor: '#eceef0',
};
