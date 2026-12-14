import Image from "next/image";
import type { PartnerProfile } from "./partners-browser";

const artwork = {
  web: "/images/portfolio/pf-booking-web.png",
  app: "/images/portfolio/pf-wellness-app.png",
  design: "/images/portfolio/pf-design-kit.png",
  data: "/images/portfolio/pf-saas-plan.png",
};

const covers = {
  web: [
    {
      lines: ["웹 서비스", "MVP 개발"],
      image: artwork.web,
      tone: "cobalt",
      layout: "flow",
    },
    {
      lines: ["맞춤형 웹", "플랫폼 개발"],
      image: artwork.data,
      tone: "navy",
      layout: "glass",
    },
    {
      lines: ["반응형 웹", "사이트 제작"],
      image: artwork.web,
      tone: "teal",
      layout: "glass",
    },
  ],
  landing: [
    {
      lines: ["반응형 웹", "랜딩페이지"],
      image: artwork.web,
      tone: "teal",
      layout: "glass",
    },
  ],
  backend: [
    {
      lines: ["백엔드·API", "시스템 개발"],
      image: artwork.data,
      tone: "slate",
      layout: "flow",
    },
  ],
  app: [
    {
      lines: ["모바일 앱", "맞춤 개발"],
      image: artwork.app,
      tone: "indigo",
      layout: "glass",
    },
    {
      lines: ["앱 서비스", "설계·개발"],
      image: artwork.app,
      tone: "teal",
      layout: "flow",
    },
  ],
  ios: [
    {
      lines: ["iOS 앱", "네이티브 개발"],
      image: artwork.app,
      tone: "navy",
      layout: "glass",
    },
  ],
  android: [
    {
      lines: ["Android 앱", "서비스 개발"],
      image: artwork.app,
      tone: "teal",
      layout: "flow",
    },
  ],
  design: [
    {
      lines: ["UI·UX", "화면 디자인"],
      image: artwork.design,
      tone: "violet",
      layout: "glass",
    },
    {
      lines: ["서비스 UI", "제품 디자인"],
      image: artwork.design,
      tone: "indigo",
      layout: "flow",
    },
  ],
  brand: [
    {
      lines: ["브랜드·웹", "디자인"],
      image: artwork.design,
      tone: "violet",
      layout: "flow",
    },
  ],
  appDesign: [
    {
      lines: ["앱 UI·UX", "디자인"],
      image: artwork.design,
      tone: "violet",
      layout: "glass",
    },
  ],
  ai: [
    {
      lines: ["AI 서비스", "맞춤 구축"],
      image: artwork.data,
      tone: "cobalt",
      layout: "flow",
    },
  ],
  llm: [
    {
      lines: ["LLM 기반", "AI 서비스 개발"],
      image: artwork.data,
      tone: "navy",
      layout: "glass",
    },
  ],
  data: [
    {
      lines: ["데이터 분석", "대시보드 구축"],
      image: artwork.data,
      tone: "teal",
      layout: "flow",
    },
  ],
  planning: [
    {
      lines: ["서비스 기획", "MVP 설계"],
      image: artwork.data,
      tone: "slate",
      layout: "glass",
    },
  ],
  marketing: [
    {
      lines: ["마케팅 전략", "콘텐츠 기획"],
      image: artwork.design,
      tone: "violet",
      layout: "flow",
    },
  ],
  general: [
    {
      lines: ["빌더 서비스", "프로필 확인"],
      image: artwork.design,
      tone: "slate",
      layout: "glass",
    },
  ],
};

type CoverPartner = Pick<PartnerProfile, "id" | "category" | "skills" | "bio">;

function coverFamily(person: CoverPartner): keyof typeof covers {
  const skills = person.skills.join(" ");
  const text = `${person.category} ${skills} ${person.bio}`;
  if (/디자인|UI|UX|브랜딩/i.test(person.category)) {
    if (/브랜딩|브랜드/.test(skills)) return "brand";
    if (/앱|모바일/.test(skills)) return "appDesign";
    return "design";
  }
  if (/AI|데이터/i.test(person.category)) {
    if (/LangChain|LLM|RAG/i.test(text)) return "llm";
    return /OpenAI|챗봇/i.test(text) ? "ai" : "data";
  }
  if (/Swift|SwiftUI/i.test(skills)) return "ios";
  if (/Kotlin|Android/i.test(skills)) return "android";
  if (/앱|모바일/.test(person.category) || /Flutter|React Native/i.test(skills))
    return "app";
  if (/웹|개발|프론트|백엔드/i.test(person.category)) {
    if (/Spring|백엔드|API/.test(skills)) return "backend";
    if (/랜딩|Framer Motion/i.test(text)) return "landing";
    return "web";
  }
  if (/마케팅/.test(person.category)) return "marketing";
  if (/기획|사업|전략/.test(person.category)) return "planning";
  return "general";
}

// Stable per identity, so searching or sorting never changes a builder's cover.
function identityVariant(id: string): number {
  return Array.from(id).reduce(
    (value, character) => (value * 31 + character.charCodeAt(0)) >>> 0,
    0,
  );
}

export function PartnerServiceCover({
  person,
  priority = false,
}: {
  person: CoverPartner;
  priority?: boolean;
}) {
  const family = covers[coverFamily(person)];
  const cover = family[identityVariant(person.id) % family.length];
  const skills = person.skills.slice(0, 3);
  return (
    <div
      className={`partner-service-cover partner-cover-${cover.tone} partner-cover-${cover.layout}`}
    >
      <span className="partner-cover-decoration" aria-hidden="true" />
      <div className="partner-cover-copy">
        <span className="partner-cover-kicker">
          {person.skills.slice(0, 2).join(" · ") || "BUILDUP PARTNER"}
        </span>
        <span className="partner-cover-title">
          {cover.lines.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </span>
      </div>
      <div className="partner-cover-artwork">
        <Image
          src={cover.image}
          alt={`${person.category} 서비스 화면 목업 예시`}
          width={672}
          height={378}
          sizes="(max-width: 539px) 35vw, (max-width: 1199px) 18vw, 12vw"
          preload={priority}
        />
      </div>
      {skills.length > 0 && (
        <div className="partner-cover-skills">
          {skills.map((skill) => (
            <span key={skill}>{skill}</span>
          ))}
        </div>
      )}
    </div>
  );
}
