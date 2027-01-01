import { BRAND } from '@shared/brand/brand';

/** Every word of the landing page. Arabic only for now; another language is another file like this. */
const name = BRAND.name.ar;

export const COMMON = {
  brand: name,
  start: 'ابدأ 30 يوم مجانًا',
  salonLogin: 'دخول المحل',
  whatsappLabel: 'كلّمنا على واتساب',
  whatsappMessage: `السلام عليكم، عندي سؤال عن ${name}.`,
} as const;

/** Hidden until the plans and their prices are decided. Brings back the section and its menu link. */
export const SHOW_PRICING: boolean = false;

export const NAV = [
  { id: 'features', label: 'المميزات' },
  { id: 'pricing', label: 'الأسعار' },
  { id: 'faq', label: 'أسئلة شائعة' },
  { id: 'contact', label: 'تواصل معنا' },
].filter((item) => SHOW_PRICING || item.id !== 'pricing');

export const HERO = {
  lines: ['كل كرسي', 'مليان.'],
  text: 'حجوزاتك وحلاقينك وفلوسك في مكان واحد: مين جاي، ومع مين، ودفع ولا لأ.',
  newBooking: { title: 'حجز جديد', note: 'حجز تليفون' },
  next: { label: 'النهارده مع كريم', time: '4:00 م', note: 'محمد علي، قص ودقن' },
  facts: [
    { title: 'حجز في ثواني', note: 'تليفون أو على الكرسي' },
    { title: 'كل فروعك', note: 'من حساب واحد' },
  ],
} as const;

export const DASHBOARD = {
  title: 'ومحلك كله قدامك.',
  text: 'الحجوزات والإيراد والحلاقين، من الموبايل أو الكمبيوتر، ولكل فرع لوحده.',
  desktopAlt: 'الصفحة الرئيسية في لوحة المحل',
  mobileAlt: 'الصفحة الرئيسية على الموبايل',
  late: { title: 'متأخر 10 دقايق', note: 'سيد، ميعاد 4:00' },
  revenue: { amount: '2,450 ج.م', note: 'إيراد النهارده' },
  benefits: [
    { title: 'المتأخر بيظهر لوحده', note: 'تكلمه أو تدي كرسيه لزبون حاضر.' },
    { title: 'إيرادك لحظة بلحظة', note: 'تقارن النهارده بنفس اليوم الأسبوع اللي فات.' },
    { title: 'الساعات الهادية واضحة', note: 'تعمل لها عرض وتملاها.' },
  ],
} as const;

export interface Showcase {
  title: string;
  text: string;
  points: readonly string[];
  gain: string;
  image: { src: string; width: number; height: number; alt: string };
  mobile?: { src: string; alt: string };
}

export const GAIN_LABEL = 'العائد على محلك';

export const SHOWCASES: readonly Showcase[] = [
  {
    title: 'ولا ميعاد يضيع.',
    text: 'حجوزات التليفون والحاضرين في جدول واحد.',
    points: ['مفيش ميعادين فوق بعض على نفس الحلاق', 'تعرف مين دفع قبل ما يوصل', 'تدور بالاسم أو الموبايل وتلاقي الحجز'],
    gain: 'وقت أقل على التليفون، ووقت أكتر على الكرسي',
    image: { src: 'img/bookings.webp', width: 1536, height: 1109, alt: 'شاشة الحجوزات' },
    mobile: { src: 'img/m-bookings.webp', alt: 'الحجوزات على الموبايل' },
  },
  {
    title: 'فلوسك جاية منين؟',
    text: 'الإيراد والحجوزات ونسبة الغياب، لكل فرع ولكل فترة.',
    points: ['تقارن فروعك ببعض', 'تعرف أوقات الذروة فتظبط الشيفتات', 'تصدّر التقرير PDF أو Excel للمحاسب'],
    gain: 'قرارك مبني على أرقام، مش إحساس',
    image: { src: 'img/reports.webp', width: 1536, height: 1184, alt: 'شاشة التقارير' },
  },
  {
    title: 'زبونك يرجع تاني.',
    text: 'لكل زبون سجل: زياراته، وآخر مرة جه.',
    points: ['تعرف مين بقاله فترة ما جاش', 'تعمل عروض تملا الساعات الفاضية'],
    gain: 'زبون دايم أرخص من زبون جديد',
    image: { src: 'img/customers.webp', width: 1536, height: 1109, alt: 'شاشة العملاء' },
  },
];

export interface Testimonial {
  quote: string;
  salon: string;
  photo?: string;
}

/** Real salons only. Empty until there is a real trial to quote, and then the section shows itself. */
export const TESTIMONIALS: readonly Testimonial[] = [];

export const PROOF = {
  title: `محلات شغالة ب${name}.`,
  photo: 'صورة المحل وصاحبه',
  placeholder: { quote: 'كلام صاحب المحل بلسانه: إيه اللي اتغير في يومه', salon: 'اسم المحل · المنطقة' },
  note: 'مكان محجوز: يتملي بعد تجربة حقيقية مع محلات. ما ينفعش يتنشر بكلام من عندنا.',
} as const;

export const CONCERNS = {
  title: 'أكيد بتقول.',
  items: [
    { worry: 'مش فاضي أدخّل البيانات.', answer: 'إحنا بنجهّزلك المحل: الخدمات والأسعار والحلاقين والمواعيد.' },
    { worry: 'زباين كتير بييجوا على طول.', answer: 'سجّل حجزهم من اللوحة في ثواني، ومواعيدك كلها تبقى في مكان واحد.' },
  ],
} as const;

export const PRICING = {
  title: 'باقة على قد محلك.',
  text: '30 يوم تجربة على أي باقة، والسعر بيتثبت معاك طول مدة اشتراكك.',
  periodLabel: 'مدة الاشتراك',
  monthly: 'شهري',
  yearly: 'سنوي (شهرين هدية)',
  currency: 'ج.م',
  month: 'شهر',
  year: 'سنة',
  anchor: 'يعني تقريبًا تمن حلاقتين في الشهر',
  note: 'الأسعار والباقات هنا مؤقتة لحد ما تتحدد',
  loading: 'بنحمّل الأسعار',
  failed: 'ما قدرناش نحمّل الأسعار دلوقتي.',
  retry: 'حاول تاني',
} as const;

export const STEPS = {
  title: 'تلات خطوات وتشتغل.',
  items: [
    { title: 'سجّل محلك', note: 'اسم المحل وبيانات صاحبه.' },
    { title: 'نراجع ونفعّل', note: 'تبدأ التجربة أول ما الطلب يتوافق عليه.' },
    { title: 'جهّز المحل', note: 'الفرع والمواعيد والحلاقين والخدمات.' },
  ],
} as const;

export const FAQ = {
  title: 'أسئلة بيسألها أصحاب المحلات',
  items: [
    { plans: true, question: 'بعد التجربة إيه اللي بيحصل؟', answer: 'تختار باقة وتدفع. لو اتأخرت عندك 7 أيام مهلة، وبعدها المحل بيقف عن تسجيل حجوزات جديدة. الحجوزات المؤكدة بتكمل.' },
    { question: 'لازم أشتري أجهزة؟', answer: 'لا. اللوحة بتفتح من أي موبايل أو كمبيوتر عليه متصفح.' },
    { plans: true, question: 'أقدر أغيّر الباقة؟', answer: 'أيوه، وقت ما تحب.' },
  ].filter((item) => SHOW_PRICING || !item.plans),
};

export const FINAL_CTA = {
  title: ['محلك يستاهل', 'نظام.'],
  text: 'سجّل دلوقتي، ومفيش دفع قبل ما التجربة تخلص.',
  whatsapp: 'واتساب',
  email: 'البريد',
  imageAlt: 'صاحب محل حلاقة',
} as const;

export const FOOTER = {
  legal: ['الشروط', 'اتفاقية الصالون', 'الخصوصية'],
} as const;

export const SIGNUP = {
  asideTitle: 'كل كرسي مليان.',
  asideText: '30 يوم تجربة، ومفيش دفع قبل ما تخلص.',
  haveAccount: 'مشترك بالفعل؟',
  title: 'سجّل محلك',
  text: '4 خانات بس، والباقي نكمّله معاك.',
  salonName: 'اسم المحل',
  contactName: 'الاسم',
  phone: 'رقم الموبايل',
  area: 'المنطقة',
  agree: 'موافق على الشروط العامة واتفاقية الصالون',
  submit: 'ابعت الطلب',
  sending: 'بنبعت الطلب',
  afterTitle: 'بعد ما تبعت:',
  after: ['هنكلمك على واتساب.', 'نجهّز المحل معاك: الخدمات والحلاقين.', 'تدخل بإيميلك، وتعمل كلمة المرور من «نسيت كلمة المرور».'],
  invalid: 'الطلب ما اتبعتش. راجع الحقول المعلّمة بالأحمر.',
  errors: {
    salonName: 'اكتب اسم المحل.',
    contactName: 'اكتب اسمك.',
    phone: 'رقم الموبايل 11 رقم ويبدأ بـ 01.',
    area: 'اكتب المنطقة.',
    agree: 'لازم توافق على الشروط.',
  },
  failure: {
    tooMany: 'حاولت كتير. استنى شوية وجرّب تاني.',
    other: 'الطلب ما اتبعتش. اتأكد من النت وجرّب تاني.',
  },
  sentTitle: 'طلبك وصلنا.',
  sentText: (salon: string, phone: string) => `بنراجع بيانات «${salon}»، وهنكلمك على واتساب على ${phone}. بعدها تدخل بإيميلك، وتعمل كلمة المرور من «نسيت كلمة المرور».`,
  timeline: [
    { title: 'بعت الطلب', note: 'تم' },
    { title: 'هنكلمك على واتساب', note: 'بنراجع الطلب دلوقتي' },
    { title: 'نجهّز المحل معاك', note: 'الفرع والمواعيد والحلاقين والخدمات' },
    { title: 'كلمة المرور والدخول', note: '' },
  ],
  back: 'ارجع للصفحة الرئيسية',
} as const;
