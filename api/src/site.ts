// What can be booked here, when, for how many people and for how much.
export interface Item {
  id: string;
  name: { en: string; ar: string };
  about: { en: string; ar: string };
  minutes: number;
  /** people per session */
  places: number;
  /** price for one person, in fils (1000 fils = 1 JOD) */
  fils: number;
  /** 0 is Sunday */
  weekdays: number[];
  /** start times in Amman, HH:MM */
  times: string[];
}
export interface Site {
  /** first letters of every booking code */
  code: string;
  /** where the demo keeps its data in the browser */
  store: string;
  name: { en: string; ar: string };
  desk: { en: string; ar: string };
  items: Item[];
}
export const site: Site = {
  code: 'SA',
  store: 'sarhan:api:',
  name: { en: 'Sarhan Auto Care', ar: 'سرحان لصيانة السيارات' },
  desk: { en: 'Workshop desk', ar: 'مكتب الورشة' },
  items: [
    {
      id: 'basics',
      name: { en: 'Car basics', ar: 'أساسيات السيارة' },
      about: { en: 'Change a wheel, check the oil and jump-start a battery yourself.', ar: 'تبديل العجل وفحص الزيت وتشغيل البطارية، خطوة بخطوة.' },
      minutes: 90,
      places: 6,
      fils: 8000,
      weekdays: [6],
      times: ['11:00', '14:00'],
    },
    {
      id: 'winter-check',
      name: { en: 'Winter check', ar: 'فحص الشتاء' },
      about: { en: 'Tyres, wipers, lights and battery in fifteen minutes.', ar: 'الإطارات والمسّاحات والأضواء والبطارية في ربع ساعة.' },
      minutes: 15,
      places: 2,
      fils: 0,
      weekdays: [0, 1, 2, 3, 4],
      times: ['09:00', '09:30', '15:00'],
    },
    {
      id: 'under-lift',
      name: { en: 'Under the lift', ar: 'تحت الرافعة' },
      about: { en: 'See your own car from below and learn what each part does.', ar: 'رؤية السيارة من الأسفل ومعرفة وظيفة كل جزء.' },
      minutes: 30,
      places: 1,
      fils: 5000,
      weekdays: [0, 2, 4],
      times: ['12:00', '16:00'],
    },
  ],
};
