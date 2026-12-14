// One-to-one consultations, in English, from thkee.com/en/consultations (captured 14 Dec 2026).
// Titles, descriptions and outcomes are translated from Arabic. Prices are as the live page shows them (USD).
// Slots are stored relative to today (day 0 = today, 1 = tomorrow) so the page always reads as current.

export type Slot = { day: number; time: string }; // time as 24h "HH:MM"

export type Consultation = {
  id: string;
  title: string;
  titleAr: string;
  expert: string;
  expertAr: string;
  field: string;
  price: number;
  description: string;
  outcomes: string[];
  slots: Slot[];
  colors: [string, string];
};

export const consultations: Consultation[] = [
  {
    id: "google-business-profile",
    title: "Set Up and Manage Your Google Business Profile",
    titleAr: "إنشاء وإدارة الملف التجاري لنشاطك على Google (Google Business Profile)",
    expert: "Khalil Amr",
    expertAr: "خليل عمرو",
    field: "Business",
    price: 56.99,
    description: "Create your business account on Google, appear on Google Maps, manage reviews and help more customers find your business.",
    outcomes: [
      "Understand Google Business Profile and how it lifts your visibility in Google Search and Maps.",
      "Create a professional business profile with your details, location and social links.",
      "Manage your business information, photos, opening hours, services and products.",
    ],
    slots: [
      { day: 0, time: "16:45" },
      { day: 0, time: "17:30" },
      { day: 0, time: "18:15" },
    ],
    colors: ["#b45309", "#ffb20d"],
  },
  {
    id: "ready-for-change",
    title: "Get Ready for Change: One Hour That Changes Your Path",
    titleAr: "إستعد للتغيير-ساعة واحدة تغير مسارك \"في لقاء مباشر مع د. محمد ابو رحال\"",
    expert: "Mohammed Abu Rahal",
    expertAr: "محمد ابو رحال",
    field: "Personal & Professional Growth",
    price: 134.99,
    description: "A practical session that reveals your strengths and what sets you apart.",
    outcomes: ["A SWOT analysis of where you stand", "Redefine who you are and where you are going", "Pin down your strengths and weaknesses"],
    slots: [
      { day: 0, time: "21:00" },
      { day: 0, time: "22:00" },
      { day: 0, time: "23:00" },
    ],
    colors: ["#0f766e", "#2dd4bf"],
  },
  {
    id: "seo-business",
    title: "SEO for Your Business and Website",
    titleAr: "تهيئة مشروعك وموقعك الإلكتروني لمحركات البحث SEO",
    expert: "Khalil Amr",
    expertAr: "خليل عمرو",
    field: "Business",
    price: 44.99,
    description: "Practical steps to help your business show up on Google and win customers through organic search.",
    outcomes: ["Understand SEO and why it matters for business growth.", "Choose the right keywords for your business.", "Optimise your website pages for search engines."],
    slots: [
      { day: 0, time: "21:00" },
      { day: 0, time: "22:00" },
      { day: 0, time: "23:00" },
    ],
    colors: ["#b45309", "#ffb20d"],
  },
  {
    id: "ideas-to-digital-products",
    title: "Turning Ideas into Scalable Digital Products",
    titleAr: "أُحوّل الأفكار إلى منتجات رقمية قابلة للتوسع",
    expert: "Mohammed Abdulqader",
    expertAr: "محمد عبدالقادر",
    field: "Information Technology",
    price: 164.99,
    description:
      "A tech lead with 8+ years of building and scaling SaaS platforms. I help founders and companies validate ideas, build an effective first version and scale with the right architecture, team and delivery model.",
    outcomes: ["Product and technology advice, from validating the idea to launching the beta."],
    slots: [
      { day: 0, time: "22:00" },
      { day: 0, time: "23:00" },
      { day: 1, time: "00:00" },
    ],
    colors: ["#1d4ed8", "#39aeeb"],
  },
  {
    id: "ai-audit",
    title: "AI Audit & Automation Roadmap for Your Business",
    titleAr: "جلسة تدقيق وخارطة أتمتة لعملك بالـ AI",
    expert: "Mohammed Barnia",
    expertAr: "محمد برنية",
    field: "Information Technology",
    price: 89.99,
    description:
      "Is your idea worth a prototype? An AI solution design session for founders and small teams. In 45 minutes we review one task, the data you have and the cost of a trial. Within one working day you get a one-page scope, the biggest risk, the first test and its success metric.",
    outcomes: ["How to choose the key parts of a successful AI project", "New ways to launch AI projects faster", "Leave with a first draft of your project idea"],
    slots: [
      { day: 1, time: "19:00" },
      { day: 1, time: "19:45" },
      { day: 1, time: "20:30" },
    ],
    colors: ["#0d5c4b", "#12b981"],
  },
];
