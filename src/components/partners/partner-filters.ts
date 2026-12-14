export const ROLE_FILTERS = [
  { id: "all", label: "전체 분야" },
  { id: "design", label: "디자인" },
  { id: "dev", label: "웹·앱 개발" },
  { id: "ai", label: "AI·데이터" },
  { id: "etc", label: "기획·마케팅" },
] as const;
export type RoleFilter = (typeof ROLE_FILTERS)[number]["id"];
export const EXPERIENCE_FILTERS = [
  { id: "junior", label: "0–2년", min: 0, max: 2 },
  { id: "mid", label: "3–7년", min: 3, max: 7 },
  { id: "senior", label: "8–15년", min: 8, max: 15 },
  { id: "expert", label: "16년 이상", min: 16, max: Infinity },
] as const;
export type ExperienceFilter = (typeof EXPERIENCE_FILTERS)[number]["id"];
export type PartnerSort = "recommended" | "name" | "experience" | "rate";
type SearchablePartner = {
  name: string;
  category: string;
  skills: string[];
  bio: string;
  careerYears: number | null;
  hourlyRate: number | null;
  reviewCount: number;
  averageRating: number;
};
export type PartnerFilters = {
  query: string;
  role: RoleFilter;
  experience: ExperienceFilter[];
  minRate: number | null;
  maxRate: number | null;
  sort: PartnerSort;
};
export function matchesRole(category: string, filter: RoleFilter) {
  if (filter === "all") return true;
  if (filter === "design") return /디자인|UI|UX|브랜딩/i.test(category);
  if (filter === "dev")
    return /웹|앱|개발|풀스택|백엔드|프론트/i.test(category);
  if (filter === "ai") return /AI|데이터/i.test(category);
  return !/디자인|UI|UX|브랜딩|웹|앱|개발|AI|데이터/i.test(category);
}
export function filterPartners<T extends SearchablePartner>(
  partners: T[],
  filters: PartnerFilters,
): T[] {
  const tokens = filters.query
    .trim()
    .toLocaleLowerCase("ko")
    .split(/\s+/)
    .filter(Boolean);
  const rateActive = filters.minRate !== null || filters.maxRate !== null;
  return partners
    .filter((person) => {
      if (!matchesRole(person.category, filters.role)) return false;
      const text =
        `${person.name} ${person.category} ${person.bio} ${person.skills.join(" ")}`.toLocaleLowerCase(
          "ko",
        );
      if (!tokens.every((token) => text.includes(token))) return false;
      if (
        filters.experience.length &&
        (person.careerYears === null ||
          !EXPERIENCE_FILTERS.some(
            (range) =>
              filters.experience.includes(range.id) &&
              person.careerYears! >= range.min &&
              person.careerYears! <= range.max,
          ))
      )
        return false;
      if (rateActive && (person.hourlyRate === null || person.hourlyRate <= 0))
        return false;
      if (filters.minRate !== null && person.hourlyRate! < filters.minRate)
        return false;
      if (filters.maxRate !== null && person.hourlyRate! > filters.maxRate)
        return false;
      return true;
    })
    .sort((a, b) => {
      const byName = () => a.name.localeCompare(b.name, "ko");
      if (filters.sort === "name") return byName();
      if (filters.sort === "experience")
        return (b.careerYears ?? -1) - (a.careerYears ?? -1) || byName();
      if (filters.sort === "rate")
        return (
          ((a.hourlyRate ?? 0) > 0 ? a.hourlyRate! : Infinity) -
            ((b.hourlyRate ?? 0) > 0 ? b.hourlyRate! : Infinity) || byName()
        );
      return (
        b.reviewCount - a.reviewCount ||
        b.averageRating - a.averageRating ||
        byName()
      );
    });
}
