/**
 * The companies and fields students choose from in the registration form.
 * The form and /api/register both read this file, so a change here updates both.
 */

type Text = { ar: string; en: string };

/** Kept short on purpose: close fields share one name. Values saved in the database are the English names. */
export const EXPERTISE_FIELDS = {
  software: { ar: "تطوير البرمجيات والتطبيقات", en: "Software & App Development" },
  ai: { ar: "AI / Computer Vision", en: "AI / Computer Vision" },
  data: { ar: "تحليل البيانات", en: "Data Analysis" },
  cloud: { ar: "الحوسبة السحابية", en: "Cloud Computing" },
  cyber: { ar: "الأمن السيبراني", en: "Cybersecurity" },
  it: { ar: "تقنية ونظم المعلومات (IT / MIS)", en: "Information Technology & Systems (IT / MIS)" },
  design: { ar: "التصميم (جرافيك و UI/UX)", en: "Design (UI/UX, graphic)" },
  product: { ar: "إدارة المنتجات", en: "Product Management" },
  analyst: { ar: "تحليل الأعمال", en: "Business Analysis" },
  business: { ar: "إدارة أعمال ومالية", en: "Business & Finance" },
  sales: { ar: "مبيعات وتطوير أعمال", en: "Sales & Business Development" },
  marketing: { ar: "تسويق وإعلام وعلاقات عامة", en: "Marketing, Media & PR" },
  supply: { ar: "سلاسل إمداد وهندسة صناعية", en: "Supply Chain & Industrial Engineering" },
} satisfies Record<string, Text>;

/** Who can apply. High school students are not asked for a university, major or graduation year. Saved in the database as written in `value`. */
export const STAGES = [
  { value: "High school", ar: "ثانوي", en: "High school" },
  { value: "University", ar: "جامعي", en: "University" },
  { value: "Fresh graduate", ar: "حديث تخرج", en: "Fresh graduate" },
] as const;

export type FieldId = keyof typeof EXPERTISE_FIELDS;

export type Company = {
  /** Also names the logo file, public/companies/<id>.webp, drawn for a white background. */
  id: string;
  name: Text;
  /** One line on what the company does, from its own website. */
  brief?: Text;
  /** The fields it takes students in. Empty until the company says. */
  fields: FieldId[];
  /** Wanted fields that students do not rate, shown on the card only. */
  alsoWants?: Text[];
  /** Where the training is. Left out until the company says. */
  city?: Text;
  /** Joined after registration opened, so pages opened before that send a ranking without it. */
  late?: true;
};

const RIYADH: Text = { ar: "الرياض", en: "Riyadh" };
const JEDDAH: Text = { ar: "جدة", en: "Jeddah" };

export const COMPANIES: Company[] = [
  {
    id: "estajer",
    name: { ar: "استأجر", en: "Estajer" },
    brief: { ar: "سوق إلكتروني لتأجير المنتجات مثل الإلكترونيات والأثاث والمعدات", en: "An online marketplace for renting electronics, furniture, tools and more" },
    fields: ["sales"],
    city: RIYADH,
  },
  {
    id: "routech",
    name: { ar: "روتيك", en: "Routech" },
    brief: { ar: "منصة شحن تقارن الخيارات وتحجز الشحنات وتتابعها", en: "A shipping platform to compare options, book and track shipments" },
    fields: ["sales"],
    city: RIYADH,
  },
  {
    id: "everbridge",
    name: { ar: "إيفر بريدج", en: "Everbridge" },
    brief: { ar: "تقنية مالية تساعد الموردين يستلمون قيمة فواتيرهم بدري", en: "A fintech that helps suppliers get paid early on their invoices" },
    fields: ["product"],
    city: RIYADH,
  },
  {
    id: "1pass",
    name: { ar: "ون باس", en: "1Pass" },
    brief: { ar: "اشتراك واحد يدخّلك أندية رياضية وأنشطة صحية في السعودية", en: "One subscription for gyms and wellness activities across Saudi Arabia" },
    fields: ["cyber", "it", "data", "marketing"],
    city: JEDDAH,
  },
  {
    id: "lead-flow",
    name: { ar: "ليد فلو", en: "Lead Flow" },
    brief: { ar: "منصة ذكاء اصطناعي تربط الحملات التسويقية بالإيرادات", en: "An AI platform that connects marketing campaigns to revenue" },
    fields: ["it", "marketing", "sales"],
    city: RIYADH,
  },
  {
    id: "shatib",
    name: { ar: "شطّب", en: "Shatib" },
    brief: { ar: "منصة لمواد البناء تجمع طلبات المطورين والمقاولين لأسعار أقل", en: "A building materials platform that pools orders for lower prices" },
    fields: ["software", "product", "sales"],
    city: RIYADH,
  },
  {
    id: "buraq",
    name: { ar: "براق", en: "Buraq AI" },
    brief: { ar: "وكلاء ذكاء اصطناعي يردّون على العملاء في واتساب وإنستقرام", en: "AI agents that answer customers on WhatsApp and Instagram" },
    fields: ["analyst", "product", "software", "ai", "sales"],
    city: RIYADH,
  },
  {
    id: "aya",
    name: { ar: "Aya", en: "Aya" },
    brief: { ar: "منصة سعودية للعبايات والأزياء", en: "A Saudi platform for abayas and fashion" },
    fields: ["design", "supply", "marketing", "business"],
    city: RIYADH,
  },
  {
    id: "jnh",
    name: { ar: "JNH Systems", en: "JNH Systems" },
    brief: { ar: "طائرات ذاتية التشغيل وأنظمة ذكاء تحلّل بيانات الميدان", en: "Autonomous aircraft and the intelligence systems that run them" },
    fields: ["marketing", "design", "ai", "product"],
    city: RIYADH,
  },
  {
    id: "hatif",
    name: { ar: "هاتف", en: "Hatif" },
    brief: { ar: "نظام هاتف سحابي يخلي الفريق يتواصل مع العملاء من رقم واحد", en: "A cloud phone system for teams to reach customers from one number" },
    fields: ["software", "product", "analyst", "design"],
    city: RIYADH,
  },
  {
    id: "right-click",
    name: { ar: "رايت كليك", en: "Right Click" },
    brief: { ar: "وكالة تسويق رقمي تقدّم الإعلانات والمحتوى وتطوير المواقع", en: "A digital marketing agency that also does content and web development" },
    fields: ["software", "design", "ai", "marketing"],
    city: RIYADH,
  },
  {
    id: "mekaaz",
    name: { ar: "معكاز", en: "Me'kaaz" },
    brief: { ar: "حلول ذكية لرعاية كبار السن ومتابعة صحتهم عن بُعد", en: "Smart elderly care with remote health monitoring" },
    fields: ["ai", "software", "design"],
    city: RIYADH,
  },
  {
    id: "falaq",
    name: { ar: "فلق", en: "Falaq" },
    brief: { ar: "استوديو ابتكار وذكاء اصطناعي يحوّل الأفكار إلى حلول", en: "An innovation and AI studio that turns ideas into solutions" },
    fields: ["data", "analyst", "software"],
    city: RIYADH,
  },
  {
    id: "manafa",
    name: { ar: "منافع", en: "Manafa" },
    brief: { ar: "منصة تمويل جماعي مرخّصة من البنك المركزي السعودي", en: "A crowdfunding platform licensed by the Saudi Central Bank" },
    fields: ["product", "analyst", "design"],
    city: RIYADH,
  },
  {
    id: "dnaneer",
    name: { ar: "دنانير", en: "Dnaneer" },
    brief: { ar: "منصة تمويل جماعي مرخّصة من البنك المركزي السعودي تربط المستثمرين بالشركات", en: "A crowdfunding platform licensed by the Saudi Central Bank that connects investors with companies" },
    fields: ["business", "it", "cyber"],
    city: RIYADH,
  },
  {
    id: "loura",
    name: { ar: "لورا", en: "Loura" },
    brief: { ar: "وكلاء ذكاء اصطناعي للمصانع وسلاسل الإمداد والعمليات الصناعية", en: "AI agents for factories, supply chains and industrial operations" },
    fields: ["product"],
    city: RIYADH,
    late: true,
  },
  {
    id: "sky-events",
    name: { ar: "سكاي إيفنتس", en: "Sky Events" },
    fields: ["design", "marketing", "ai", "business"],
    alsoWants: [{ ar: "تنظيم الفعاليات", en: "Events" }],
    late: true,
  },
  {
    id: "atheer",
    name: { ar: "أثير", en: "Atheer Connectivity" },
    brief: { ar: "شبكات لاسلكية عالية السرعة توصّل الإنترنت بديلًا عن الألياف البصرية", en: "High-speed wireless networks that deliver internet as an alternative to fiber" },
    fields: ["software"],
    alsoWants: [{ ar: "العمليات", en: "Operations" }],
    late: true,
  },
];

export const companyById = (id: string) => COMPANIES.find(company => company.id === id);

/** How a choice is saved and shown to the team, for example "1-شطّب". */
export const rankedCompanyLabel = (id: string, index: number) => `${index + 1}-${companyById(id)?.name.ar ?? id}`;

/** Longest answer to "Tell us about yourself", in characters. */
export const ABOUT_YOU_MAX = 2000;

export const DURATIONS = ["One week", "Two weeks", "One month or more"] as const;

export const CITIES: Text[] = [
  { ar: "الرياض", en: "Riyadh" },
  { ar: "جدة", en: "Jeddah" },
  { ar: "مكة المكرمة", en: "Makkah" },
  { ar: "المدينة المنورة", en: "Madinah" },
  { ar: "الدمام", en: "Dammam" },
  { ar: "الخبر", en: "Khobar" },
  { ar: "الظهران", en: "Dhahran" },
  { ar: "الأحساء", en: "Al Ahsa" },
  { ar: "بريدة", en: "Buraidah" },
  { ar: "الطائف", en: "Taif" },
  { ar: "أبها", en: "Abha" },
  { ar: "تبوك", en: "Tabuk" },
  { ar: "حائل", en: "Hail" },
  { ar: "جازان", en: "Jazan" },
  { ar: "مدينة أخرى", en: "Other city" },
];

/** Students outside Riyadh and Jeddah are asked if they are willing to travel. City answers are saved in Arabic. */
export const needsTravelAnswer = (city: string) => city !== "" && city !== "الرياض" && city !== "جدة";
