/**
 * Comprehensive professional skills data with English and Arabic translations
 * Organized by category: Computer/IT, Design, Business, and General Skills
 */

export interface SkillOption {
  en: string;
  ar: string;
  category: "computer" | "design" | "business" | "general";
}

// Comprehensive Professional Skills
export const PROFESSIONAL_SKILLS: SkillOption[] = [
  // Computer/IT Skills (47)
  { en: "JavaScript", ar: "جافا سكريبت", category: "computer" },
  { en: "TypeScript", ar: "تايب سكريبت", category: "computer" },
  { en: "React", ar: "ريأكت", category: "computer" },
  { en: "React Native", ar: "ريأكت نيتيف", category: "computer" },
  { en: "Angular", ar: "أنجولار", category: "computer" },
  { en: "Vue.js", ar: "فيو جي إس", category: "computer" },
  { en: "Node.js", ar: "نود جي إس", category: "computer" },
  { en: "Python", ar: "بايثون", category: "computer" },
  { en: "Java", ar: "جافا", category: "computer" },
  { en: "C++", ar: "سي بلس بلس", category: "computer" },
  { en: "C#", ar: "سي شارب", category: "computer" },
  { en: "PHP", ar: "بي إتش بي", category: "computer" },
  { en: "SQL", ar: "إس كيو إل", category: "computer" },
  { en: "MongoDB", ar: "مونجو دي بي", category: "computer" },
  { en: "PostgreSQL", ar: "بوست جري إس كيو إل", category: "computer" },
  { en: "Firebase", ar: "فاير بيس", category: "computer" },
  { en: "AWS", ar: "أمازون ويب سرفيسز", category: "computer" },
  { en: "Azure", ar: "مايكروسوفت أزور", category: "computer" },
  { en: "Google Cloud", ar: "جوجل كلاود", category: "computer" },
  { en: "Docker", ar: "دوكر", category: "computer" },
  { en: "Kubernetes", ar: "كوبرنيتس", category: "computer" },
  { en: "REST API", ar: "واجهات برمجية REST", category: "computer" },
  { en: "GraphQL", ar: "جراف كيو إل", category: "computer" },
  { en: "Git", ar: "جيت", category: "computer" },
  { en: "CI/CD", ar: "التكامل والنشر المستمر", category: "computer" },
  { en: "Machine Learning", ar: "تعلم الآلة", category: "computer" },
  { en: "AI", ar: "الذكاء الاصطناعي", category: "computer" },
  { en: "Data Analysis", ar: "تحليل البيانات", category: "computer" },
  { en: "Big Data", ar: "البيانات الضخمة", category: "computer" },
  { en: "Web Development", ar: "تطوير الويب", category: "computer" },
  { en: "Mobile Development", ar: "تطوير الجوال", category: "computer" },
  { en: "iOS", ar: "آي أو إس", category: "computer" },
  { en: "Android", ar: "أندرويد", category: "computer" },
  { en: "Full Stack", ar: "فول ستاك", category: "computer" },
  { en: "HTML/CSS", ar: "إتش تي إم إل وسي إس إس", category: "computer" },
  { en: "Responsive Design", ar: "تصميم واجهات مستجيبة", category: "computer" },
  { en: "UI/UX Design", ar: "تصميم واجهات المستخدم", category: "computer" },
  { en: "Figma", ar: "فيجما", category: "computer" },
  { en: "Adobe XD", ar: "أدوبي إكس دي", category: "computer" },
  { en: "Agile", ar: "أجايل", category: "computer" },
  { en: "Linux", ar: "لينكس", category: "computer" },
  { en: "Cybersecurity", ar: "الأمن السيبراني", category: "computer" },
  { en: "Network Management", ar: "إدارة الشبكات", category: "computer" },
  { en: "QA Testing", ar: "اختبار جودة البرمجيات", category: "computer" },
  { en: "Selenium", ar: "سيلينيوم", category: "computer" },
  { en: "DevOps", ar: "ديفوبس", category: "computer" },
  { en: "Microservices", ar: "الخدمات الدقيقة", category: "computer" },

  // Business Skills (25)
  { en: "Project Management", ar: "إدارة المشاريع", category: "business" },
  { en: "Financial Analysis", ar: "التحليل المالي", category: "business" },
  { en: "Accounting", ar: "المحاسبة", category: "business" },
  { en: "Business Analytics", ar: "تحليلات الأعمال", category: "business" },
  { en: "Marketing Strategy", ar: "استراتيجية التسويق", category: "business" },
  { en: "Digital Marketing", ar: "التسويق الرقمي", category: "business" },
  { en: "Social Media", ar: "إدارة وسائل التواصل", category: "business" },
  { en: "Content Marketing", ar: "تسويق المحتوى", category: "business" },
  { en: "Sales", ar: "المبيعات", category: "business" },
  { en: "CRM", ar: "إدارة العلاقات", category: "business" },
  { en: "HR Management", ar: "إدارة الموارد البشرية", category: "business" },
  { en: "Recruitment", ar: "التوظيف", category: "business" },
  { en: "Data-Driven Decision", ar: "القرارات المبنية على البيانات", category: "business" },
  { en: "Strategic Planning", ar: "التخطيط الاستراتيجي", category: "business" },
  { en: "Operations", ar: "إدارة العمليات", category: "business" },
  { en: "Supply Chain", ar: "إدارة سلسلة التوريد", category: "business" },
  { en: "Vendor Management", ar: "إدارة الموردين", category: "business" },
  { en: "Process Improvement", ar: "تحسين العمليات", category: "business" },
  { en: "Six Sigma", ar: "سيكس سيجما", category: "business" },
  { en: "Lean Management", ar: "إدارة لين", category: "business" },
  { en: "Business Intelligence", ar: "ذكاء الأعمال", category: "business" },
  { en: "ERP", ar: "تخطيط موارد المؤسسات", category: "business" },
  { en: "Risk Management", ar: "إدارة المخاطر", category: "business" },
  { en: "Compliance", ar: "الالتزام والتنظيمات", category: "business" },
  { en: "Negotiation", ar: "التفاوض", category: "business" },

  // General Skills (13)
  { en: "Communication", ar: "التواصل", category: "general" },
  { en: "Teamwork", ar: "العمل الجماعي", category: "general" },
  { en: "Leadership", ar: "القيادة", category: "general" },
  { en: "Problem Solving", ar: "حل المشاكل", category: "general" },
  { en: "Critical Thinking", ar: "التفكير الناقد", category: "general" },
  { en: "Creativity", ar: "الإبداع", category: "general" },
  { en: "Time Management", ar: "إدارة الوقت", category: "general" },
  { en: "Adaptability", ar: "القدرة على التكيف", category: "general" },
  { en: "Attention to Detail", ar: "الاهتمام بالتفاصيل", category: "general" },
  { en: "Written Communication", ar: "التواصل الكتابي", category: "general" },
  { en: "Presentation", ar: "مهارات العرض", category: "general" },
  { en: "Emotional Intelligence", ar: "الذكاء العاطفي", category: "general" },
  { en: "Work Ethic", ar: "أخلاقيات العمل", category: "general" },

  // More skills: computer
  { en: "Next.js", ar: "نكست جي إس", category: "computer" },
  { en: "Go", ar: "جو", category: "computer" },
  { en: "Kotlin", ar: "كوتلن", category: "computer" },
  { en: "Swift", ar: "سويفت", category: "computer" },
  { en: "Flutter", ar: "فلاتر", category: "computer" },
  { en: "Django", ar: "جانغو", category: "computer" },
  { en: "Laravel", ar: "لارافل", category: "computer" },
  { en: "Spring Boot", ar: "سبرنغ بوت", category: "computer" },
  { en: ".NET", ar: "دوت نت", category: "computer" },
  { en: "Tailwind CSS", ar: "تيلويند", category: "computer" },
  { en: "MySQL", ar: "ماي إس كيو إل", category: "computer" },
  { en: "Redis", ar: "ريديس", category: "computer" },
  { en: "R", ar: "لغة آر", category: "computer" },
  { en: "Pandas", ar: "بانداز", category: "computer" },
  { en: "NumPy", ar: "نمباي", category: "computer" },
  { en: "TensorFlow", ar: "تنسرفلو", category: "computer" },
  { en: "PyTorch", ar: "بايتورتش", category: "computer" },
  { en: "Deep Learning", ar: "التعلم العميق", category: "computer" },
  { en: "Computer Vision", ar: "الرؤية الحاسوبية", category: "computer" },
  { en: "Natural Language Processing", ar: "معالجة اللغات الطبيعية", category: "computer" },
  { en: "Generative AI", ar: "الذكاء الاصطناعي التوليدي", category: "computer" },
  { en: "Prompt Engineering", ar: "هندسة الأوامر", category: "computer" },
  { en: "Power BI", ar: "باور بي آي", category: "computer" },
  { en: "Tableau", ar: "تابلو", category: "computer" },
  { en: "Data Visualization", ar: "تصوير البيانات", category: "computer" },
  { en: "Data Engineering", ar: "هندسة البيانات", category: "computer" },
  { en: "Penetration Testing", ar: "اختبار الاختراق", category: "computer" },
  { en: "Digital Forensics", ar: "التحليل الجنائي الرقمي", category: "computer" },
  { en: "Security Operations (SOC)", ar: "عمليات الأمن السيبراني", category: "computer" },
  { en: "Governance, Risk & Compliance (GRC)", ar: "الحوكمة والمخاطر والالتزام", category: "computer" },
  { en: "Networking (CCNA)", ar: "الشبكات", category: "computer" },
  { en: "Technical Support", ar: "الدعم الفني", category: "computer" },
  { en: "System Administration", ar: "إدارة الأنظمة", category: "computer" },
  { en: "Automation (n8n / Zapier)", ar: "الأتمتة", category: "computer" },
  { en: "Robotics", ar: "الروبوتات", category: "computer" },
  { en: "Drones", ar: "الطائرات المسيّرة", category: "computer" },
  { en: "Internet of Things", ar: "إنترنت الأشياء", category: "computer" },
  { en: "WordPress", ar: "ووردبريس", category: "computer" },
  { en: "Shopify / Salla / Zid", ar: "شوبيفاي وسلة وزد", category: "computer" },

  // More skills: design
  { en: "Graphic Design", ar: "التصميم الجرافيكي", category: "design" },
  { en: "Adobe Photoshop", ar: "فوتوشوب", category: "design" },
  { en: "Adobe Illustrator", ar: "إليستريتور", category: "design" },
  { en: "Adobe InDesign", ar: "إن ديزاين", category: "design" },
  { en: "Canva", ar: "كانفا", category: "design" },
  { en: "Branding", ar: "الهوية البصرية", category: "design" },
  { en: "Motion Graphics", ar: "موشن جرافيك", category: "design" },
  { en: "Video Editing", ar: "المونتاج", category: "design" },
  { en: "Photography", ar: "التصوير", category: "design" },
  { en: "3D Modeling", ar: "النمذجة ثلاثية الأبعاد", category: "design" },
  { en: "AutoCAD", ar: "أوتوكاد", category: "design" },
  { en: "SolidWorks", ar: "سوليدوركس", category: "design" },
  { en: "Fashion Design", ar: "تصميم الأزياء", category: "design" },
  { en: "User Research", ar: "أبحاث المستخدم", category: "design" },
  { en: "Wireframing & Prototyping", ar: "النماذج الأولية", category: "design" },

  // More skills: business
  { en: "Product Management", ar: "إدارة المنتجات", category: "business" },
  { en: "Business Analysis", ar: "تحليل الأعمال", category: "business" },
  { en: "Business Development", ar: "تطوير الأعمال", category: "business" },
  { en: "Market Research", ar: "أبحاث السوق", category: "business" },
  { en: "Requirements Gathering", ar: "جمع المتطلبات", category: "business" },
  { en: "Customer Service", ar: "خدمة العملاء", category: "business" },
  { en: "Account Management", ar: "إدارة الحسابات", category: "business" },
  { en: "Public Relations", ar: "العلاقات العامة", category: "business" },
  { en: "Event Management", ar: "إدارة الفعاليات", category: "business" },
  { en: "Copywriting", ar: "كتابة المحتوى الإعلاني", category: "business" },
  { en: "SEO", ar: "تحسين محركات البحث", category: "business" },
  { en: "Google Ads", ar: "إعلانات جوجل", category: "business" },
  { en: "Google Analytics", ar: "تحليلات جوجل", category: "business" },
  { en: "Email Marketing", ar: "التسويق بالبريد", category: "business" },
  { en: "E-commerce", ar: "التجارة الإلكترونية", category: "business" },
  { en: "Logistics", ar: "اللوجستيات", category: "business" },
  { en: "Inventory Management", ar: "إدارة المخزون", category: "business" },
  { en: "Procurement", ar: "المشتريات", category: "business" },
  { en: "Quality Control", ar: "ضبط الجودة", category: "business" },
  { en: "Financial Modeling", ar: "النمذجة المالية", category: "business" },
  { en: "Budgeting", ar: "إعداد الميزانيات", category: "business" },
  { en: "Investment Analysis", ar: "تحليل الاستثمار", category: "business" },
  { en: "Excel", ar: "إكسل", category: "business" },
  { en: "SAP", ar: "ساب", category: "business" },
  { en: "Jira", ar: "جيرا", category: "business" },
  { en: "Notion", ar: "نوشن", category: "business" },

  // More skills: general
  { en: "English", ar: "اللغة الإنجليزية", category: "general" },
  { en: "Translation", ar: "الترجمة", category: "general" },
  { en: "Public Speaking", ar: "الإلقاء", category: "general" },
  { en: "Research", ar: "البحث", category: "general" },
  { en: "Report Writing", ar: "كتابة التقارير", category: "general" },
  { en: "Organization", ar: "التنظيم", category: "general" },
  { en: "Fast Learning", ar: "سرعة التعلم", category: "general" },
  { en: "Decision Making", ar: "اتخاذ القرار", category: "general" },
  { en: "Work Under Pressure", ar: "العمل تحت الضغط", category: "general" },
  { en: "Microsoft Office", ar: "مايكروسوفت أوفيس", category: "general" },
];

export function getSkillsByCategory(category: "computer" | "design" | "business" | "general"): SkillOption[] {
  return PROFESSIONAL_SKILLS.filter((skill) => skill.category === category);
}

export function getAllSkillsGrouped(): {
  computer: SkillOption[];
  design: SkillOption[];
  business: SkillOption[];
  general: SkillOption[];
} {
  return {
    computer: getSkillsByCategory("computer"),
    design: getSkillsByCategory("design"),
    business: getSkillsByCategory("business"),
    general: getSkillsByCategory("general"),
  };
}

export function getSkillByName(englishName: string): SkillOption | undefined {
  return PROFESSIONAL_SKILLS.find((skill) => skill.en.toLowerCase() === englishName.toLowerCase());
}

export function skillExists(englishName: string): boolean {
  return PROFESSIONAL_SKILLS.some((skill) => skill.en.toLowerCase() === englishName.toLowerCase());
}
