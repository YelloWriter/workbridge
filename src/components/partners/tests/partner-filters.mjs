import test from "node:test";
import assert from "node:assert/strict";
import { filterPartners } from "../partner-filters.ts";
const profiles = [
  {
    name: "민서",
    category: "디자인",
    skills: ["Figma", "브랜딩"],
    bio: "커머스 UX",
    careerYears: 2,
    hourlyRate: 50000,
    reviewCount: 0,
    averageRating: 0,
  },
  {
    name: "서준",
    category: "웹 개발",
    skills: ["React", "Next.js"],
    bio: "커머스 MVP",
    careerYears: 7,
    hourlyRate: 80000,
    reviewCount: 2,
    averageRating: 4.5,
  },
  {
    name: "도현",
    category: "데이터·AI",
    skills: ["Python", "OpenAI"],
    bio: "자동화",
    careerYears: 8,
    hourlyRate: 120000,
    reviewCount: 1,
    averageRating: 5,
  },
  {
    name: "지원",
    category: "디자인",
    skills: ["Figma"],
    bio: "프로토타이핑",
    careerYears: 0,
    hourlyRate: 0,
    reviewCount: 0,
    averageRating: 0,
  },
  {
    name: "신규",
    category: "분야 미정",
    skills: [],
    bio: "",
    careerYears: null,
    hourlyRate: null,
    reviewCount: 0,
    averageRating: 0,
  },
];
const defaults = {
  query: "",
  role: "all",
  experience: [],
  minRate: null,
  maxRate: null,
  sort: "name",
};
const search = (options) =>
  filterPartners(profiles, { ...defaults, ...options }).map((p) => p.name);
test("unbounded search includes negotiable and missing prices", () =>
  assert.equal(search({}).length, 5));
test("query matches all words regardless of casing or whitespace", () =>
  assert.deepEqual(search({ query: "  NEXT.js   커머스  " }), ["서준"]));
test("cost boundaries are inclusive", () =>
  assert.deepEqual(search({ minRate: 50000, maxRate: 80000 }), [
    "민서",
    "서준",
  ]));
test("a zero minimum is still an explicit cost filter and excludes negotiable/missing prices", () =>
  assert.deepEqual(search({ minRate: 0 }), ["도현", "민서", "서준"]));
test("zero maximum does not accidentally disable filtering", () =>
  assert.deepEqual(search({ maxRate: 0 }), []));
test("all filter families intersect", () =>
  assert.deepEqual(
    search({
      role: "dev",
      query: "React",
      experience: ["mid"],
      minRate: 80000,
      maxRate: 80000,
    }),
    ["서준"],
  ));
test("multiple experience selections use union and exclude unknown years", () =>
  assert.deepEqual(search({ experience: ["junior", "senior"] }), [
    "도현",
    "민서",
    "지원",
  ]));
test("zero years is a valid junior career", () =>
  assert.ok(search({ experience: ["junior"] }).includes("지원")));
test("price sort places unpriced profiles after priced profiles", () =>
  assert.deepEqual(search({ sort: "rate" }).slice(0, 3), [
    "민서",
    "서준",
    "도현",
  ]));
test("recommendations use real review counts before rating", () =>
  assert.deepEqual(search({ sort: "recommended" }).slice(0, 2), [
    "서준",
    "도현",
  ]));
test("filtering and sorting never mutate source order", () => {
  const before = profiles.map((p) => p.name);
  search({ sort: "experience" });
  assert.deepEqual(
    profiles.map((p) => p.name),
    before,
  );
});
