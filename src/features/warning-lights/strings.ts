// Copy for the warning light guide. General guidance only: the car handbook and a mechanic have the final word.
const en = {
  kicker: 'Dashboard guide',
  title: 'What is that light?',
  lead: 'Tap a warning light to see how urgent it is and what to do next. This is general guidance. Your car handbook has the final word.',
  groupLabel: 'Warning lights',
  legendTitle: 'How urgent',
  sev: { stop: 'Stop now', soon: 'Soon', note: 'Note' },
  sevHint: {
    stop: 'Pull over safely and call us.',
    soon: 'Book a check within a few days.',
    note: 'Keep an eye on it and mention it at your next visit.',
  },
  empty: 'Tap a light to see what it means.',
  meansTitle: 'What it means',
  doTitle: 'What to do',
  callLine: 'Not sure? Call us and describe the light:',
  servicesLink: 'What does a dashboard light mean?',
  footerLink: 'Warning light guide',
  lights: {
    oil: {
      name: 'Oil pressure',
      means: 'The engine is not getting enough oil pressure. Driving on like this can cause serious engine damage.',
      todo: 'Stop in a safe place and switch the engine off. After a few minutes, with the car on level ground, check the oil level on the dipstick. Even if the level looks fine, do not drive on until it has been checked. Call us.',
    },
    coolant: {
      name: 'Engine temperature',
      means: 'The engine is overheating.',
      todo: 'Pull over safely and switch the engine off. Let it cool completely before you look under the bonnet. Never open the radiator or coolant cap while the engine is hot, because it can spray scalding liquid. Do not drive on until it has been checked. Call us.',
    },
    brake: {
      name: 'Brake warning',
      means: 'The handbrake may be on, the brake fluid may be low, or the brake system may have a fault. The brakes may not work as well as usual.',
      todo: 'Check that the handbrake is fully released. If the light stays on, or the pedal feels soft or sinks, stop safely and do not drive. Call us to check the car or arrange recovery.',
    },
    battery: {
      name: 'Battery or charging',
      means: 'The battery is not being charged. The car is running on the battery alone, which will go flat in time.',
      todo: 'Switch off anything you do not need, such as air conditioning, heated seats and the stereo. Drive only to a safe place or to us, and avoid switching the engine off on the way, because it may not restart. If the temperature warning comes on too, stop at once.',
    },
    engine: {
      name: 'Engine check',
      means: 'The engine computer has found a fault. A steady light is less urgent. A flashing light means the engine is misfiring, which can damage the catalytic converter.',
      todo: 'Steady: book a check within a few days. Flashing: ease off, avoid hard acceleration and get the car checked as soon as you can. If it flashes and the engine runs roughly or loses power, stop safely and call us.',
    },
    abs: {
      name: 'ABS',
      means: 'The anti-lock brake system has a fault. Normal braking should still work, but the wheels may lock in a hard stop.',
      todo: 'Drive gently and leave more space between you and the car in front. Book a check soon.',
    },
    airbag: {
      name: 'Airbag',
      means: 'The airbag system has a fault, so the airbags may not work as designed in a crash.',
      todo: 'The car can still be driven, but book a check soon so the fault can be read and cleared. Do not fit a child seat in the front until it has been checked.',
    },
    tyre: {
      name: 'Tyre pressure',
      means: 'One or more tyres are low on air, or the tyre pressure system has a fault.',
      todo: 'If a tyre looks flat, the car pulls to one side or the steering feels odd, stop safely and call us. Otherwise, drive gently to a place where you can check. When the tyres are cold, check all four with a gauge and set them to the pressure on the sticker inside the driver door.',
    },
    fuel: {
      name: 'Low fuel',
      means: 'The tank is nearly empty.',
      todo: 'Refuel soon. Do not run the tank dry, as this can damage the fuel pump.',
    },
    seatbelt: {
      name: 'Seatbelt',
      means: 'A seatbelt is not fastened.',
      todo: 'Fasten every seatbelt in the car before you drive off.',
    },
    bulb: {
      name: 'Bulb failure',
      means: 'A light bulb has failed.',
      todo: 'Walk around the car with the lights on to see which one is out. Replace it soon, because a failed brake light or headlight is unsafe. You can change the bulb yourself, or ask us to.',
    },
  },
};

const ar: typeof en = {
  kicker: 'دليل لوحة القيادة',
  title: 'ما معنى هذا الضوء؟',
  lead: 'اضغط على ضوء التحذير لتعرف مدى خطورته وما الذي يجب فعله بعده. هذه إرشادات عامة، وكتيّب السيارة هو المرجع النهائي.',
  groupLabel: 'أضواء التحذير',
  legendTitle: 'مدى الاستعجال',
  sev: { stop: 'توقّف الآن', soon: 'قريباً', note: 'للعلم' },
  sevHint: {
    stop: 'أوقف السيارة في مكان آمن واتصل بنا.',
    soon: 'احجز فحصاً خلال أيام قليلة.',
    note: 'راقبه، واذكره في زيارتك القادمة.',
  },
  empty: 'اضغط على أي ضوء لترى معناه.',
  meansTitle: 'ماذا يعني',
  doTitle: 'ماذا تفعل',
  callLine: 'لست متأكداً؟ اتصل بنا وصف لنا الضوء:',
  servicesLink: 'ماذا يعني ضوء في لوحة القيادة؟',
  footerLink: 'دليل أضواء التحذير',
  lights: {
    oil: {
      name: 'ضغط الزيت',
      means: 'المحرك لا يحصل على ضغط زيت كافٍ. الاستمرار في القيادة هكذا قد يسبب ضرراً جسيماً للمحرك.',
      todo: 'أوقف السيارة في مكان آمن وأطفئ المحرك. بعد بضع دقائق، وهي على أرض مستوية، افحص منسوب الزيت بعصا القياس. حتى لو بدا المنسوب جيداً، لا تكمل القيادة قبل الفحص. اتصل بنا.',
    },
    coolant: {
      name: 'حرارة المحرك',
      means: 'المحرك يسخن أكثر من اللازم.',
      todo: 'أوقف السيارة جانباً بأمان وأطفئ المحرك. اتركه يبرد تماماً قبل أن تنظر تحت غطاء المحرك. لا تفتح غطاء الرادياتير أو غطاء سائل التبريد والمحرك ساخن أبداً، فقد يتناثر منه سائل شديد الحرارة. لا تكمل القيادة قبل الفحص. اتصل بنا.',
    },
    brake: {
      name: 'تحذير الفرامل',
      means: 'قد يكون فرامل اليد مشدوداً، أو سائل الفرامل منخفضاً، أو في نظام الفرامل عطل. قد لا تعمل الفرامل بالكفاءة المعتادة.',
      todo: 'تأكد أن فرامل اليد مرخية تماماً. إذا بقي الضوء مضاءً، أو شعرت بأن الدواسة رخوة أو تنخفض، أوقف السيارة بأمان ولا تقدها. اتصل بنا لفحصها أو لترتيب سحبها.',
    },
    battery: {
      name: 'البطارية أو الشحن',
      means: 'البطارية لا تُشحن. السيارة تعمل على البطارية وحدها، وستفرغ مع الوقت.',
      todo: 'أطفئ كل ما لا تحتاجه مثل التكييف والمقاعد المدفأة والمسجّل. قُد فقط إلى مكان آمن أو إلينا، وتجنّب إطفاء المحرك في الطريق لأنه قد لا يعود للعمل. وإذا ظهر ضوء الحرارة أيضاً فأوقف السيارة فوراً.',
    },
    engine: {
      name: 'فحص المحرك',
      means: 'حاسوب المحرك وجد عطلاً. الضوء الثابت أقل إلحاحاً. الضوء الوامض يعني أن المحرك يخطئ في الاشتعال، وهذا قد يتلف المحوّل الحفاز.',
      todo: 'ثابت: احجز فحصاً خلال أيام قليلة. وامض: خفّف السرعة وتجنّب التسارع القوي، وافحص السيارة في أقرب وقت. إذا بقي الضوء وامضاً والمحرك يهتز أو تضعف قوته، أوقف السيارة بأمان واتصل بنا.',
    },
    abs: {
      name: 'مانع انغلاق الفرامل',
      means: 'نظام منع انغلاق العجلات به عطل. الفرامل العادية ما زالت تعمل، لكن العجلات قد تنغلق عند الكبح القوي.',
      todo: 'قُد بهدوء واترك مسافة أكبر بينك وبين السيارة التي أمامك. احجز فحصاً قريباً.',
    },
    airbag: {
      name: 'الوسادة الهوائية',
      means: 'في نظام الوسادات الهوائية عطل، لذلك قد لا تعمل الوسادات كما صُممت في الحادث.',
      todo: 'يمكن قيادة السيارة، لكن احجز فحصاً قريباً لقراءة العطل ومعالجته. لا تركّب مقعد طفل في المقدمة قبل الفحص.',
    },
    tyre: {
      name: 'ضغط الإطارات',
      means: 'إطار واحد أو أكثر فيه هواء أقل من المطلوب، أو أن نظام ضغط الإطارات به عطل.',
      todo: 'إذا بدا أحد الإطارات فارغاً، أو انحرفت السيارة إلى جانب، أو شعرت بأن المقود غير طبيعي، أوقف السيارة بأمان واتصل بنا. وإلا فقُد بهدوء إلى مكان تستطيع فحصها فيه. وعندما تكون الإطارات باردة، افحص الأربعة بمقياس ضغط واضبطها على الضغط المكتوب على الملصق داخل باب السائق.',
    },
    fuel: {
      name: 'وقود منخفض',
      means: 'الخزان شبه فارغ.',
      todo: 'زوّد الوقود قريباً. لا تترك الخزان فارغاً لأن ذلك قد يضر بمضخة الوقود.',
    },
    seatbelt: {
      name: 'حزام الأمان',
      means: 'أحد أحزمة الأمان غير مربوط.',
      todo: 'اربط كل أحزمة الأمان في السيارة قبل أن تتحرك.',
    },
    bulb: {
      name: 'عطل في مصباح',
      means: 'أحد المصابيح لا يعمل.',
      todo: 'دُر حول السيارة والأضواء مشتعلة لترى أيّ مصباح مطفأ. غيّره قريباً، فتعطّل ضوء الفرامل أو المصباح الأمامي غير آمن. يمكنك تغييره بنفسك، أو اطلب منا ذلك.',
    },
  },
};

export const strings = { en, ar };
