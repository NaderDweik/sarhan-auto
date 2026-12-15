// Links in the tools row of the footer. Each tool adds one line.
export interface ToolLink { hash: string; en: string; ar: string }

export const toolLinks: ToolLink[] = [
  { hash: '#/comfort', en: 'Comfort settings', ar: 'إعدادات الراحة' },
  { hash: '#/offline', en: 'Use offline', ar: 'الاستخدام دون إنترنت' },
  { hash: '#/privacy', en: 'Your data', ar: 'بياناتك' },
  { hash: '#/car-passport', en: 'Car passport', ar: 'جواز السيارة' },
  { hash: '#/courtesy-car', en: 'Courtesy car', ar: 'سيارة بديلة' },
  { hash: '#/year-on-the-road', en: 'Year on the road', ar: 'سنة على الطريق' },
  { hash: '#/sessions', en: 'Workshop sessions', ar: 'جلسات الورشة' },
  { hash: '#/manage', en: 'My session booking', ar: 'حجز الجلسة' },
  { hash: '#/desk', en: 'Team sign-in', ar: 'دخول الفريق' },
];
