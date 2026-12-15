// Copy for the parts diagram. General ideas only: the handbook and a mechanic give the right intervals.
const en = {
  kicker: 'Parts explainer',
  footerLink: 'Parts explainer',
  servicesLink: 'Parts of the car, explained',
  title: 'Tap a part to see what it does',
  lead: 'A simple drawing of a car with the parts you hear about most. Tap a number or a part name to see what it does and when it is usually replaced.',
  drawingLabel: 'Drawing of a car with numbered parts',
  pick: 'Tap a part on the drawing or in the list.',
  whatItDoes: 'What it does',
  whenReplaced: 'When it is replaced',
  handbook: 'Your handbook gives the exact interval for your car. A mechanic can check the part before you spend money.',
  listTitle: 'All the parts',
  linkTyre: 'Open the tyre tool',
  linkLights: 'Open warning lights',
  linkBook: 'Book a visit with us',
  disclaimer: 'General information only. Safety parts such as brakes and steering must be checked by a qualified mechanic as soon as there is doubt.',
  parts: {
    'air-filter': {
      name: 'Air filter',
      does: 'Cleans the air that goes into the engine, so dust does not wear the engine down.',
      when: 'Checked at each service. Usually replaced every 15,000 to 30,000 km, sooner on dusty roads.',
    },
    'cabin-filter': {
      name: 'Cabin filter',
      does: 'Cleans the air that comes into the car from the air conditioning and heater.',
      when: 'Usually about once a year. Sooner if the air smells or airflow is weak.',
    },
    'wiper-blades': {
      name: 'Wiper blades',
      does: 'Clear rain and dirt from the windscreen so you can see the road.',
      when: 'Replace when they streak, chatter or leave smears. Often every 6 to 12 months.',
    },
    coolant: {
      name: 'Coolant',
      does: 'Carries heat away from the engine and stops it freezing or overheating.',
      when: 'Check the level often, and only when the engine is cold. Never open the cap on a hot engine. Replace on the schedule in the handbook, usually every few years.',
    },
    engine: {
      name: 'Engine',
      does: 'Burns fuel to turn the wheels. Keeping oil and coolant at the right level protects it.',
      when: 'Not a routine replacement. Major work is needed only after serious damage, so care and regular checks matter most.',
    },
    battery: {
      name: 'Battery',
      does: 'Gives the power to start the engine and to run the lights and electrics when the engine is off.',
      when: 'Often lasts about 3 to 5 years, less in hot weather. Replace when it struggles to start.',
    },
    'oil-filter': {
      name: 'Oil filter',
      does: 'Removes dirt and small metal from the engine oil before it reaches the engine.',
      when: 'Changed with the engine oil, at the interval in the handbook.',
    },
    'brake-pads': {
      name: 'Brake pads',
      does: 'Press against the discs to slow and stop the car.',
      when: 'Checked at each service. Replace when thin, or when a squeal or the warning light tells you. Worn pads lengthen the stop, so do not wait.',
    },
    'shock-absorbers': {
      name: 'Shock absorbers',
      does: 'Control how the springs bounce, so the tyres stay on the road over bumps.',
      when: 'Often 60,000 to 100,000 km. Check if the car bounces on bumps, leaks oil, or dives when you brake.',
    },
    tyres: {
      name: 'Tyres',
      does: 'The only part that touches the road. They give grip for steering, braking and turning.',
      when: 'When the tread is low, the wear is uneven, or the rubber is cracked or old. Check the age with the tyre tool.',
    },
  },
};

const ar: typeof en = {
  kicker: 'شرح أجزاء السيارة',
  footerLink: 'شرح أجزاء السيارة',
  servicesLink: 'أجزاء السيارة، بالشرح',
  title: 'اضغط على جزء لتعرف وظيفته',
  lead: 'رسم بسيط لسيارة فيه الأجزاء التي تسمع عنها أكثر من غيرها. اضغط على الرقم أو على اسم الجزء لتعرف وظيفته ومتى يُستبدل عادة.',
  drawingLabel: 'رسم سيارة فيها أجزاء مرقّمة',
  pick: 'اضغط على جزء في الرسم أو في القائمة.',
  whatItDoes: 'وظيفته',
  whenReplaced: 'متى يُستبدل',
  handbook: 'كتيّب السيارة يعطيك الموعد الدقيق لسيارتك. وميكانيكي يستطيع فحص الجزء قبل أن تنفق المال.',
  listTitle: 'كل الأجزاء',
  linkTyre: 'افتح أداة الإطارات',
  linkLights: 'افتح أضواء التحذير',
  linkBook: 'احجز زيارة عندنا',
  disclaimer: 'معلومات عامة فقط. أجزاء الأمان مثل الفرامل والتوجيه يفحصها ميكانيكي مختص فور الشك فيها.',
  parts: {
    'air-filter': {
      name: 'فلتر الهواء',
      does: 'ينظّف الهواء الداخل إلى المحرك، فلا يأكل الغبار المحرك.',
      when: 'يُفحص عند كل صيانة. يُستبدل عادة كل 15,000 إلى 30,000 كم، وأبكر من ذلك في الطرق الترابية.',
    },
    'cabin-filter': {
      name: 'فلتر المكيّف',
      does: 'ينظّف الهواء القادم إلى داخل السيارة من المكيّف والتدفئة.',
      when: 'عادة مرة في السنة تقريباً. أبكر إذا فاحت منه رائحة كريهة أو ضعف تدفّق الهواء.',
    },
    'wiper-blades': {
      name: 'ممسحات الزجاج',
      does: 'تمسح المطر والأوساخ عن الزجاج الأمامي لتبقى الرؤية واضحة.',
      when: 'تُستبدل إذا تركت خطوطاً أو اهتزّت أو تركت بقعاً. عادة كل 6 إلى 12 شهراً.',
    },
    coolant: {
      name: 'ماء التبريد',
      does: 'ينقل الحرارة بعيداً عن المحرك، ويمنعه من التجمّد أو السخونة الزائدة.',
      when: 'افحص مستواه كثيراً والمحرك بارد، ولا تفتح الغطاء أبداً والمحرك ساخن. يُستبدل حسب الجدول في الكتيّب، عادة كل بضع سنوات.',
    },
    engine: {
      name: 'المحرك',
      does: 'يحرق الوقود ليدير العجلات. الحفاظ على الزيت وماء التبريد بمستواهما الصحيح يحميه.',
      when: 'ليس قطعة تُستبدل بشكل روتيني. العمل الكبير يلزم فقط بعد تلف جدّي، فالعناية والفحص المنتظم هما الأهم.',
    },
    battery: {
      name: 'البطارية',
      does: 'تعطي الطاقة لتشغيل المحرك، وللأضواء والكهرباء حين يكون المحرك مطفأً.',
      when: 'تعيش عادة من 3 إلى 5 سنوات، وأقل في الحر. استبدلها إذا صار التشغيل صعباً.',
    },
    'oil-filter': {
      name: 'فلتر الزيت',
      does: 'يزيل الأوساخ وبرادة المعدن من زيت المحرك قبل أن يصل إليه.',
      when: 'يُغيّر مع زيت المحرك، في الموعد المذكور في الكتيّب.',
    },
    'brake-pads': {
      name: 'تيل الفرامل',
      does: 'يضغط على الأقراص فيبطّئ السيارة ويوقفها.',
      when: 'يُفحص عند كل صيانة. يُستبدل إذا صار رقيقاً، أو إذا سمعت صريراً أو أضاء ضوء التحذير. التيل المهترئ يطيل مسافة الوقوف، فلا تنتظر.',
    },
    'shock-absorbers': {
      name: 'ممتصات الصدمات',
      does: 'تتحكم في ارتداد النوابض، فتبقى الإطارات ملتصقة بالطريق فوق المطبات.',
      when: 'عادة من 60,000 إلى 100,000 كم. افحصها إذا ارتدّت السيارة على المطبات، أو تسرّب منها زيت، أو انخفضت مقدّمتها عند الكبح.',
    },
    tyres: {
      name: 'الإطارات',
      does: 'الجزء الوحيد الذي يلامس الطريق. تعطي التماسك للتوجيه والكبح والدوران.',
      when: 'حين يقلّ النقش، أو يتآكل بشكل غير متساوٍ، أو يتشقق المطاط أو يتقادم. افحص عمرها بأداة الإطارات.',
    },
  },
};

export const strings = { en, ar };
