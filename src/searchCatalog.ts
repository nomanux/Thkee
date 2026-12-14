// English version of the live Thkee search catalogue (thkee.com, Ctrl+K search).
// Source: api.thkee.com/api/v2/courses/search/autocomplete, captured 14 Dec 2026.
// Titles and subtitles are translated from Arabic. `titleAr` keeps the original so Arabic queries still match.
// Instructor is set only where the live site shows it; the autocomplete API does not return it.

export type ProgramType = "recorded" | "multi-session" | "single-session" | "bookable";

export const programTypeLabel: Record<ProgramType, string> = {
  recorded: "Recorded program",
  "multi-session": "Multi-session program",
  "single-session": "Single-session program",
  bookable: "Bookable session",
};

export type CatalogCourse = {
  id: string;
  type: ProgramType;
  title: string;
  titleAr: string;
  subtitle: string;
  category: string;
  instructor?: string;
  rating: number | null;
  reviews: number;
  students: number;
};

export type CatalogExpert = { id: string; name: string; nameAr: string; headline: string; rating: number; reviews: number };
export type CatalogCategory = { name: string; count: number };

export const searchCategories: CatalogCategory[] = [
  { name: "Design", count: 35 },
  { name: "Personal & Professional Growth", count: 93 },
  { name: "Teaching & Training", count: 33 },
  { name: "Information Technology", count: 55 },
  { name: "Business", count: 58 },
  { name: "Language", count: 21 },
];

export const popularSearches = [{ text: "test", count: 3 }];

const c = (
  id: string,
  type: ProgramType,
  title: string,
  titleAr: string,
  subtitle: string,
  category: string,
  students = 0,
  extra: Partial<CatalogCourse> = {},
): CatalogCourse => ({ id, type, title, titleAr, subtitle, category, rating: null, reviews: 0, students, ...extra });

export const searchCourses: CatalogCourse[] = [
  c("ai-audit", "bookable", "AI Audit & Automation Roadmap for Your Business", "جلسة تدقيق وخارطة أتمتة لعملك بالـ AI", "Is your idea worth a prototype? An AI solution design session for founders and small teams. In 45 minutes we review one task, your data and the cost of a trial. Within one working day you get a one-page scope, the biggest risk, the first test and its success metric.", "Information Technology", 0, { instructor: "Mohammed Barnia" }),
  c("behavioural-interviews", "recorded", "Mastering Behavioural Assessment in Job Interviews", "احتراف التقييم السلوكي في المقابلات الوظيفية", "Your entry point to running professional interviews and choosing the right hire.", "Business"),
  c("aptitude-quant-verbal", "multi-session", "Mastering the Quantitative & Verbal Aptitude Test", "إتقان اختبار القدرات الكمي واللفظي", "A solid foundation for the verbal and quantitative aptitude test: sections, timing, question types, core rules, elimination, trial and estimation through selected drills.", "Teaching & Training", 1, { instructor: "Dr. Salama Al-Anezi" }),
  c("logo-illustrator", "recorded", "Master Logo Design with Illustrator and Start Your Career", "احترف تصميم الشعارات باستخدام Illustratorوأبدأ رحلتك المهنية", "A complete course combining Adobe Illustrator skills with professional logo design.", "Design"),
  c("aptitude-verbal", "recorded", "Excellence in Verbal Aptitude Test Training", "التميز في التدريب على اختبار القدرات اللفظي", "A complete foundation for the verbal aptitude test: analogies, odd word out, sentence completion, contextual errors and reading comprehension, with reasoning and time strategies.", "Teaching & Training", 0, { instructor: "Dr. Salama Al-Anezi" }),
  c("hospital-management", "recorded", "Hospital Management Diploma: Healthcare Leadership and Administration", "دبلومة إدارة المستشفيات: القيادة الصحية وإدارة المستشفيات", "A complete path to managing and running hospitals and healthcare facilities.", "Business"),
  c("leadership-essentials", "recorded", "Effective Leadership Essentials at Work and in Daily Life", "أساسيات القيادة الفعّالة في بيئة العمل والحياة اليومية", "Take your first steps toward building your leadership skills.", "Business"),
  c("gamification-training", "recorded", "Gamification in Training: From Motivation to Achievement", "التلعيب في التدريب: من الحافز إلى الإنجاز", "Your complete guide to bringing gamification into education and training organisations.", "Teaching & Training"),
  c("2g-networks", "recorded", "2G Mobile Networks: From Basics to Professional", "شبكات الجيل الثاني للهاتف النقال من البداية وحتى الأحتراف", "Second-generation mobile networks.", "Information Technology", 51, { instructor: "Walid Al-Safouri" }),
  c("google-business-profile", "bookable", "Set Up and Manage Your Google Business Profile", "إنشاء وإدارة الملف التجاري لنشاطك على Google (Google Business Profile)", "Create your business account on Google, appear on Google Maps and manage your profile.", "Business", 0, { instructor: "Khalil Amr" }),
  c("seo-business", "bookable", "SEO for Your Business and Website", "تهيئة مشروعك وموقعك الإلكتروني لمحركات البحث SEO", "Practical steps to improve your business's visibility on Google and attract customers.", "Business"),
  c("ideas-to-ventures", "bookable", "Turning Ideas, Assets and Opportunities into Scalable, Investable Ventures", "تحويل الأفكار والأصول والفرص التجارية إلى مشاريع قابلة للتطوير والاستثمار والاستحواذ", "Years of hands-on experience in founding and leading businesses, shared with you.", "Business"),
  c("small-business-finance", "recorded", "Financial Management for Small Businesses", "الإدارة الماليّة للمشاريع الصغيرة", "Learn to manage your business finances the right way.", "Business", 0, { instructor: "Khalid Al-Haddad" }),
  c("3g-networks", "recorded", "3G Mobile Networks: From Basics to Professional", "شبكات الجيل الثالث للهاتف النقال من البداية وحتى الأحتراف", "3G networks and their evolutions from A to Z.", "Information Technology", 1, { instructor: "Walid Al-Safouri", rating: 5, reviews: 1 }),
  c("change-consultation", "bookable", "From Challenge to Action Plan: Change, Digital Transformation and Product Consultation", "من التحدي إلى خطة عمل | استشارة في التغيير والتحول الرقمي وإدارة المنتجات", "Leading a change, a digital transformation or a product? Bring it to this session and leave with a plan.", "Business", 0, { instructor: "Sara Tuza" }),
  c("4g-networks", "recorded", "4G Mobile Networks: From Basics to Professional", "شبكات الجيل الرابع للهاتف النقال من البداية وحتى الأحتراف", "4G mobile networks from basics to professional level.", "Information Technology"),
  c("thkee-orientation", "single-session", "Thkee Platform Orientation Sessions", "اللقاءات التعريفية الدورية لمنصة ذكي", "Live sessions from the Thkee team on how to use the platform and its features.", "Business", 28, { instructor: "Thkee Team", rating: 5, reviews: 1 }),
  c("fibre-networks", "recorded", "Fibre Optic Networks: From Basics to Professional", "شبكات الألياف البصرية من البداية  وحتى الأحتراف", "Fibre optic network fundamentals.", "Information Technology"),
  c("network-cybersecurity", "recorded", "Cybersecurity for Computer and Information Networks", "الأمن السيبرانى لشبكات الحاسبات والمعلومات", "Gain advanced network security skills and learn how attacks work and how to stop them.", "Information Technology"),
  c("5g-networks", "recorded", "5G Mobile Networks: From Basics to Professional", "شبكات الجيل الخامس للهاتف النقال من البداية وحتى الأحتراف", "5G mobile communications technology.", "Information Technology"),
  c("sovereign-cognition", "multi-session", "Sovereign Cognition: Meaning-Making, Attention and Cognitive Leadership for Decisions", "الإدراك السيادي: برنامج تدريبي في بناء المعنى والانتباه والقيادة المعرفية للقرار", "A neuroscience theory of cognitive control and self-programming.", "Personal & Professional Growth"),
  c("cipd-level-5", "recorded", "CIPD Level 5 Diploma Preparation in Learning and Development", "التحضير لدبلومة CIPD–المستوى الخامس في إدارة التعلم والتطوير", "A complete curriculum to prepare you fully for the diploma.", "Business"),
  c("medical-coding", "bookable", "Medical Coding: Skills, Practice and Its Role in Medical Billing", "الترميز الطبي مهارات وتطبيق  لماذا هو مهم في الفوتره الطبيه وفي  الصحه الحكيمه", "Learn medical coding from scratch.", "Personal & Professional Growth"),
  c("thirty-years", "recorded", "Thirty Years of Experience: Essential Skills for a Happier Life", "ثلاثون عامًا من الخبرة: مهارات أساسية لحياة أكثر سعادة", "Start your path to the best version of yourself.", "Personal & Professional Growth"),
  c("ai-marketing", "recorded", "AI-Powered Marketing", "التسويق بالذكاء الاصطناعي", "Learn the most important skill of the modern age.", "Business"),
  c("ideas-to-digital-products", "bookable", "Turning Ideas into Scalable Digital Products", "أُحوّل الأفكار إلى منتجات رقمية قابلة للتوسع", "A technical leader with 8+ years of building and scaling SaaS platforms.", "Information Technology", 0, { instructor: "Mohammed Abdulqader" }),
  c("computer-networks", "recorded", "Computer and Information Networks", "شبكات الحاسبات والمعلومات", "A complete introduction to designing and running computer networks.", "Information Technology"),
  c("personal-skills", "bookable", "Mastering Personal Skills", "إتقان المهارات الشخصية", "A one-to-one interactive session to build your personal skills, communication and flexibility.", "Personal & Professional Growth"),
  c("graphic-design-ai", "recorded", "Master Graphic Design and AI: The Modern Designer Course", "احترف تصميم الجرافيك والذكاء الإصطناعي - دورة المصمم الحديث", "Learn graphic design the modern way, from design fundamentals to AI tools.", "Design"),
  c("teenage-parenting", "recorded", "How Do I Deal with My Teenage Child?", "كيف أتعامل مع ابني في مرحلة المراهقة؟", "A parents' guide to the physical, psychological and behavioural changes of adolescence.", "Personal & Professional Growth"),
  c("financial-inclusion-trust", "recorded", "Enabling Financial Inclusion: Building Trust and Financial Literacy", "تمكين الشمول المالي - بناء الثقة وتوسيع المعرفة المالية", "Learn about financial inclusion and digital financial services.", "Business"),
  c("bancassurance", "recorded", "Mastering Bancassurance", "احتراف التأمين البنكي", "From theory to practice: how to succeed in bancassurance.", "Business"),
  c("digital-financial-inclusion", "recorded", "Digital Financial Inclusion: Using Technology to Widen Access", "الشمول المالي الرقمى- الاستفادة من التكنولوجيا لزيادة الوصول", "Digital finance, consumer protection and regulatory frameworks.", "Business"),
  c("modern-leadership", "recorded", "Keys to Successful Leadership in the Modern Workplace", "مفاتيح القيادة الناجحة في بيئة العمل الحديثة", "Your guide to building leadership skills and managing teams well.", "Business"),
  c("inclusion-transformation", "recorded", "Financial Inclusion and Digital Transformation", "الشمول المالي والتحول الرقمي", "Financial inclusion as a driver for empowering people and organisations in the digital age.", "Business", 20),
  c("ai-job-interviews", "recorded", "Your Guide to Landing Any Job Interview with AI", "دليلك للوصول لأي مقابلة عمل بمساعدة الذكاء الاصطناعي", "Use AI to raise your chances of landing interviews.", "Personal & Professional Growth"),
  c("double-sales-300", "multi-session", "Learn to Double Your Sales in 300 Minutes", "تعلم مضاعفة المبيعات في 300 دقيقة", "Selling any product or service to any customer is an art in harmony.", "Personal & Professional Growth"),
  c("sniper-salesperson", "recorded", "The Sniper Professional Salesperson", "البائع المحترف القناص", "Control the sale, steer the customer's decision and close deals.", "Personal & Professional Growth", 0, { instructor: "Dr. Mahmoud Rizk" }),
  c("5g-planning", "recorded", "5G Network Planning: From Basics to Professional", "تخطيط شبكات الجيل الخامس من البداية وحتى الأحتراف", "5G network planning from A to Z.", "Information Technology"),
  c("first-100-days", "recorded", "Your Career Launch: Making a Difference in Your First 100 Days", "انطلاقتك المهنية: كيف تصنع الفرق خلال الـ 100 يوم الأولى", "Your practical guide to settling in and standing out in a new job.", "Personal & Professional Growth"),
  c("quality-300", "multi-session", "Learn to Live and Work with Quality in 300 Minutes", "تعلم كيف تعيش وتعمل بجودة في 300 دقيقة", "Quality is a practice that changes your whole life for the better.", "Personal & Professional Growth"),
  c("clinical-formulation", "multi-session", "Clinical Case Formulation: From Assessment to Treatment Plan", "صياغة الحالة الإكلينيكية: من التقييم إلى الخطة العلاجية", "You have gathered the case information. Now what? Learn to connect the details and build the picture.", "Personal & Professional Growth"),
  c("email-writing", "recorded", "Mastering Professional Email Writing", "احتراف كتابة البريد الإلكتروني", "A complete guide to writing professional emails.", "Business"),
  c("ready-for-change", "bookable", "Get Ready for Change: One Hour That Changes Your Path (Live with Dr. Mohammed Abu Rahal)", "إستعد للتغيير-ساعة واحدة تغير مسارك \"في لقاء مباشر  مع د. محمد ابو رحال\"", "A practical session that reveals your strengths and what sets you apart.", "Personal & Professional Growth", 0, { instructor: "Mohammed Abu Rahal" }),
  c("after-divorce", "recorded", "Start Again: Your Journey to Recovery After Divorce", "ابدئي من جديد: رحلتك للتعافي واستعادة ذاتك بعد الطلاق", "A guided journey that gives you strength, stability and confidence through the hardest stages.", "Personal & Professional Growth"),
  c("new-employee", "recorded", "New Employee Challenges", "تحديات الموظف الجديد", "A practical guide to early obstacles and building a successful career.", "Personal & Professional Growth"),
  c("business-etiquette", "recorded", "Business Etiquette", "الإتيكيت في عالم الأعمال", "Principles and rules of professional conduct at work.", "Personal & Professional Growth"),
];

// Same order as the live "Trending" list. The first item carries the Live badge.
export const trendingIds = ["aptitude-quant-verbal", "ready-for-change", "ai-audit", "ideas-to-digital-products", "sniper-salesperson"];

const e = (id: string, name: string, nameAr: string, headline = "", rating = 0, reviews = 0): CatalogExpert => ({ id, name, nameAr, headline, rating, reviews });

export const searchExperts: CatalogExpert[] = [
  e("mohamed-adly", "Mohamed Adly", "محمد عدلى", "Lecturer in computer networks and cybersecurity"),
  e("thkee-team", "Thkee Team", "فريق ذكي", "The official Thkee platform team", 5, 1),
  e("ehab-bahnan", "Ehab Bahnan", "ehab bahnan"),
  e("walid-al-safouri", "Walid Al-Safouri", "وليد الصافوري", "Radio Planning and Optimization Consultant", 5, 1),
  e("hudhaifa-abdelmoti", "Hudhaifa Abdelmoti", "حذيفة عبدالمعطي"),
  e("mostafa-attia", "Mostafa Attia", "مصطفى عطية", "Learning and development consultant"),
  e("ahmed-fares", "Ahmed Fares", "أحمد فارس", "Entrepreneur and digital product designer with 15+ years of experience"),
  e("lang-vara", "Lang Vara Training Company", "شركة لانج فارا للتدريب"),
  e("khalid-al-haddad", "Khalid Al-Haddad", "خالد الحـــدّاد", "Financial management and project valuation consultant"),
  e("ahmed-younis", "Ahmed Younis", "أحمد يونس", "Egypt"),
  e("mohamed-el-salamony", "Mohamed El-Salamony", "محمد السلامونى", "Banking expert | Certified trainer and career mentor"),
  e("shehab-rashad", "Shehab Rashad", "شهاب رشاد", "Marketing consultant"),
  e("mahmoud-rizk", "Dr. Mahmoud Rizk", "د / محمود رزق", "Madinah, Saudi Arabia"),
  e("mostafa-ahmed", "Mostafa Ahmed", "مصطفى أحمد", "HR expert | Labour market researcher | Career trainer"),
  e("salama-al-anezi", "Dr. Salama Al-Anezi", "د. سلامة العنزي", "Saudi Arabia"),
  e("omnia-nabil", "Omnia Nabil", "Omnia Nabil", "Senior clinical psychologist | Clinical training and supervision"),
  e("sara-tuza", "Sara Tuza", "Sara Tuza", "Change management, digital transformation and product management consulting"),
  e("mohammed-abu-rahal", "Mohammed Abu Rahal", "محمد ابو رحال", "Jeddah"),
  e("mohammed-barnia", "Mohammed Barnia", "محمد برنية", "Makkah"),
  e("mohammed-abdulqader", "Mohammed Abdulqader", "محمد عبدالقادر", "Jeddah, Saudi Arabia"),
  e("khalid-daqrouq", "Prof. Khalid Daqrouq", "أ.د.خالد دقروق", "Has trained hundreds of trainers and practitioners in hypnotherapy"),
  e("naguib-bashir", "Dr. Naguib Kamal Bashir", "دكتور نجيب كمال بشير", "Shifaa Technology Training Centre"),
  e("thamer-bin-ali", "Thamer bin Ali", "ثامر بن علي"),
  e("khalil-amr", "Khalil Amr", "خليل عمرو", "Al Rabwah, Riyadh, Saudi Arabia"),
];
