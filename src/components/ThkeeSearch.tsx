import { SearchModal, type SearchModalAction, type SearchModalItem } from "./search-modal";
import { openMyLearning, useApp } from "../store";
import { programTypeLabel, searchCategories, searchCourses, searchExperts, trendingIds, type ProgramType } from "../searchCatalog";

// The Thkee navbar search: Motion Brew SearchModal fed with the English catalogue from thkee.com.

const GROUP: Record<ProgramType, string> = {
  recorded: "Recorded",
  "multi-session": "Live programmes",
  "single-session": "Live programmes",
  bookable: "Sessions",
};
const GROUPS = ["Recorded", "Live programmes", "Sessions", "Experts"];

// Light tints per category, for tiles and cards.
const TINT: Record<string, string> = {
  Design: "#f1eafb",
  "Personal & Professional Growth": "#e3f4ef",
  "Teaching & Training": "#fbe8ec",
  "Information Technology": "#e4edfb",
  Business: "#fdf1dc",
  Language: "#eef1f4",
};

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

const items: SearchModalItem[] = [
  ...searchCourses.map((c) => ({
    id: c.id,
    title: c.title,
    group: GROUP[c.type],
    meta: c.instructor ?? (c.students ? plural(c.students, "student") : c.category),
    tint: TINT[c.category],
    keywords: `${c.titleAr} ${c.instructor ?? ""} ${c.category} ${programTypeLabel[c.type]} ${c.subtitle}`,
  })),
  ...searchExperts.map((x) => ({
    id: `expert:${x.id}`,
    title: x.name,
    group: "Experts",
    meta: x.headline || "Expert",
    tint: "#e7f1ec",
    keywords: `${x.nameAr} ${x.headline}`,
  })),
];

const actions: SearchModalAction[] = [
  { id: "all", label: "Browse all courses", icon: "grid" },
  { id: "live", label: "Live programmes", icon: "chart" },
  { id: "trending", label: "Trending", icon: "trend" },
  { id: "my-learning", label: "My learning", icon: "bookmark" },
];

export default function ThkeeSearch({ className, trigger }: { className?: string; trigger?: "pill" | "icon" }) {
  const { openSearch } = useApp();
  const open = (picked: SearchModalItem | SearchModalAction) => {
    if ("icon" in picked) {
      if (picked.id === "my-learning") return openMyLearning();
      if (picked.id === "live") return openSearch({ live: true });
      return openSearch({});
    }
    if (picked.id.startsWith("expert:")) return openSearch({ q: picked.title });
    const course = searchCourses.find((c) => c.id === picked.id);
    openSearch(course ? { category: course.category } : { q: picked.title });
  };

  return (
    <SearchModal
      modal
      items={items}
      groups={GROUPS}
      recent={trendingIds.slice(0, 4)}
      actions={actions}
      placeholder="What do you want to learn?"
      examples={["network", "leadership", "aptitude test", "AI", ...searchCategories.slice(0, 1).map((c) => c.name)]}
      onSelect={open}
      className={className}
      trigger={trigger}
    />
  );
}
