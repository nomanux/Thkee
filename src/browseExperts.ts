// Browse experts, in English, from thkee.com/en/browse-experts (captured 14 Dec 2026), in the live "Recommended" order.
// Headlines are translated from Arabic. Prices are as the live page shows them (USD, "from" the cheapest session).
// The next open slot is stored relative to today (day 0 = today) so the page always reads as current.

export type BrowseExpert = {
  id: string;
  name: string;
  nameAr: string;
  headline: string;
  rating?: number;
  reviews?: number;
  /** Next open time; absent when the expert has no open times. */
  next?: { day: number; time: string };
  /** Lowest session price in USD. 0 = free. Absent when no sessions are on sale. */
  from?: number;
  /** Takes bookings now. Experts without it show "View profile". */
  bookable: boolean;
  /** Profile photo on the Thkee CDN, when the expert has uploaded one. */
  photo?: string;
  /** Length of their intro video, when they have one. */
  intro?: string;
  /** Main field, when their profile makes it clear. Used by the topic filter. */
  topic?: Topic;
};

export type Topic = "business" | "tech" | "careers" | "finance" | "marketing" | "health" | "training";

const CDN = "https://files-1.thkeecdn.com/user=";

export const browseExperts: BrowseExpert[] = [
  { id: "thkee-team", photo: `${CDN}109/content_type=images/library=c1301c9d-637f-4645-b9e1-b3b71800c1b5/c1301c9d-637f-4645-b9e1-b3b71800c1b5.jpg?format=auto`, name: "Thkee Team", nameAr: "فريق ذكي", headline: "The official Thkee platform team", rating: 5, reviews: 1, next: { day: 1, time: "20:00" }, from: 0, bookable: true, intro: "0:44", topic: "training" },
  { id: "mohammed-barnia", photo: `${CDN}609/content_type=images/library=88b352fd-dc5c-4fea-aa9d-0112bf2c7c7a/88b352fd-dc5c-4fea-aa9d-0112bf2c7c7a.png?format=auto`, name: "Mohammed Barnia", nameAr: "محمد برنية", headline: "Makkah", next: { day: 1, time: "19:00" }, from: 89.99, bookable: true },
  { id: "mohammed-abdulqader", photo: `${CDN}679/content_type=images/library=cd41a46a-febc-4a1c-b2dc-f8ef183943fd/cd41a46a-febc-4a1c-b2dc-f8ef183943fd.png?format=auto`, name: "Mohammed Abdulqader", nameAr: "محمد عبدالقادر", headline: "Jeddah, Saudi Arabia", next: { day: 0, time: "22:00" }, from: 164.99, bookable: true },
  { id: "khalil-amr", photo: `${CDN}827/content_type=images/upload=077c9020-dad3-43d9-aec6-84202a691f43/077c9020-dad3-43d9-aec6-84202a691f43.jpg?format=auto`, name: "Khalil Amr", nameAr: "خليل عمرو", headline: "Al Rabwah, Riyadh, Saudi Arabia", next: { day: 0, time: "21:00" }, from: 44.99, bookable: true },
  { id: "ahmed-fares", photo: `${CDN}146/content_type=images/library=dced902c-bf3b-45d8-bc9b-72447ac18d74/dced902c-bf3b-45d8-bc9b-72447ac18d74.jpg?format=auto`, name: "Ahmed Fares", nameAr: "أحمد فارس", headline: "Entrepreneur and digital product designer with 15+ years of experience", next: { day: 1, time: "23:00" }, from: 44.99, bookable: true, topic: "business" },
  { id: "mohammed-abu-rahal", photo: `${CDN}599/content_type=images/upload=d2bc4f9f-013b-4f7d-9693-0b564eab29c9/d2bc4f9f-013b-4f7d-9693-0b564eab29c9.png?format=auto`, name: "Mohammed Abu Rahal", nameAr: "محمد ابو رحال", headline: "Jeddah", next: { day: 0, time: "21:00" }, from: 134.99, bookable: true },
  { id: "sara-tuza", name: "Sara Tuza", nameAr: "Sara Tuza", headline: "Change management, digital transformation and product management consulting", next: { day: 0, time: "21:00" }, from: 239.99, bookable: true, topic: "business" },
  { id: "naguib-bashir", name: "Dr. Naguib Kamal Bashir", nameAr: "دكتور نجيب كمال بشير", headline: "Shifaa Technology Training Centre", next: { day: 0, time: "19:30" }, from: 44.99, bookable: true, topic: "training" },
  { id: "thamer-bin-ali", name: "Thamer bin Ali", nameAr: "ثامر بن علي", headline: "", from: 746.99, bookable: true },
  { id: "mostafa-ahmed", name: "Mostafa Ahmed", nameAr: "مصطفى أحمد", headline: "HR expert | Labour market researcher | Lecturer and career trainer", next: { day: 4, time: "10:00" }, from: 14.99, bookable: true, topic: "careers" },
  { id: "salama-al-anezi", photo: `${CDN}473/content_type=images/upload=62a51db1-4be2-445b-a720-847c248ea840/62a51db1-4be2-445b-a720-847c248ea840.png?format=auto`, name: "Dr. Salama Al-Anezi", nameAr: "د. سلامة العنزي", headline: "Saudi Arabia", next: { day: 7, time: "00:00" }, from: 23.99, bookable: false },
  { id: "mahmoud-rizk", photo: `${CDN}317/content_type=images/library=998941ed-09f6-4a84-b4c1-5e08f4fc6d0b/998941ed-09f6-4a84-b4c1-5e08f4fc6d0b.jpg?format=auto`, name: "Dr. Mahmoud Rizk", nameAr: "د / محمود رزق", headline: "Madinah, Saudi Arabia", bookable: false },
  { id: "omnia-nabil", name: "Omnia Nabil", nameAr: "Omnia Nabil", headline: "Senior clinical psychologist | Clinical training and supervision", bookable: false, topic: "health" },
  { id: "walid-al-safouri", name: "Walid Al-Safouri", nameAr: "وليد الصافوري", headline: "Radio Planning and Optimization Consultant", rating: 5, reviews: 1, bookable: false, topic: "tech" },
  { id: "mohamed-adly", name: "Mohamed Adly", nameAr: "محمد عدلى", headline: "Lecturer in computer networks and cybersecurity", bookable: false, topic: "tech" },
  { id: "ehab-bahnan", name: "Ehab Bahnan", nameAr: "ehab bahnan", headline: "", bookable: false },
  { id: "hudhaifa-abdelmoti", name: "Hudhaifa Abdelmoti", nameAr: "حذيفة عبدالمعطي", headline: "", bookable: false },
  { id: "mostafa-attia", name: "Mostafa Attia", nameAr: "مصطفى عطية", headline: "Learning and development consultant", bookable: false, topic: "training" },
  { id: "lang-vara", name: "Lang Vara Training Company", nameAr: "شركة لانج فارا للتدريب", headline: "", bookable: false, topic: "training" },
  { id: "khalid-al-haddad", name: "Khalid Al-Haddad", nameAr: "خالد الحـــدّاد", headline: "Financial management and project valuation consultant", bookable: false, topic: "finance" },
  { id: "mohamed-el-salamony", name: "Mohamed El-Salamony", nameAr: "محمد السلامونى", headline: "Banking expert | Certified trainer and career mentor", bookable: false, topic: "finance" },
  { id: "shehab-rashad", name: "Shehab Rashad", nameAr: "شهاب رشاد", headline: "Marketing consultant", bookable: false, topic: "marketing" },
  { id: "mahmoud-mohie", name: "Mahmoud Mohie", nameAr: "محمود محي", headline: "", bookable: false },
  { id: "khalid-daqrouq", name: "Prof. Khalid Daqrouq", nameAr: "أ.د.خالد دقروق", headline: "Has trained hundreds of trainers and practitioners in hypnotherapy", bookable: false, topic: "health" },
  { id: "ahmed-younis", name: "Ahmed Younis", nameAr: "أحمد يونس", headline: "Egypt", bookable: false },
];
