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
      kicker: "WEB DEVELOPMENT",
      lines: ["아이디어에 맞춘", "웹 서비스 개발"],
      image: artwork.web,
      tone: "peach",
      layout: "window",
    },
    {
      kicker: "WEB APPLICATION",
      lines: ["사용하기 편한", "웹 경험을 만들어요"],
      image: artwork.data,
      tone: "sage",
      layout: "tilt",
    },
    {
      kicker: "RESPONSIVE WEB",
      lines: ["모든 화면에서", "자연스럽게"],
      image: artwork.web,
      tone: "sky",
      layout: "tilt",
    },
  ],
  app: [
    {
      kicker: "MOBILE APPLICATION",
      lines: ["손안에서 시작되는", "새로운 서비스"],
      image: artwork.app,
      tone: "mint",
      layout: "tilt",
    },
    {
      kicker: "APP DEVELOPMENT",
      lines: ["아이디어를 담은", "나만의 앱 만들기"],
      image: artwork.app,
      tone: "lavender",
      layout: "window",
    },
  ],
  design: [
    {
      kicker: "UI / UX DESIGN",
      lines: ["좋은 경험을 위한", "인터페이스 디자인"],
      image: artwork.design,
      tone: "sand",
      layout: "window",
    },
    {
      kicker: "BRAND & DIGITAL",
      lines: ["브랜드의 개성을", "화면에 담아요"],
      image: artwork.design,
      tone: "peach",
      layout: "tilt",
    },
    {
      kicker: "PRODUCT DESIGN",
      lines: ["취향을 넘어", "경험을 디자인해요"],
      image: artwork.app,
      tone: "lavender",
      layout: "tilt",
    },
  ],
  ai: [
    {
      kicker: "AI & DATA",
      lines: ["데이터가 만드는", "새로운 가능성"],
      image: artwork.data,
      tone: "sky",
      layout: "window",
    },
    {
      kicker: "AI SOLUTIONS",
      lines: ["복잡한 업무를", "더 간결하게"],
      image: artwork.data,
      tone: "mint",
      layout: "tilt",
    },
  ],
  planning: [
    {
      kicker: "SERVICE PLANNING",
      lines: ["막연한 아이디어를", "실행 가능한 계획으로"],
      image: artwork.data,
      tone: "sand",
      layout: "tilt",
    },
    {
      kicker: "STRATEGY & GROWTH",
      lines: ["서비스의 다음을", "함께 설계해요"],
      image: artwork.web,
      tone: "peach",
      layout: "window",
    },
  ],
  general: [
    {
      kicker: "BUILD YOUR NEXT",
      lines: ["생각을 구체적으로", "가능성을 현실로"],
      image: artwork.design,
      tone: "sage",
      layout: "window",
    },
  ],
};

type CoverPartner = Pick<PartnerProfile, "id" | "category" | "skills">;

function coverFamily(person: CoverPartner): keyof typeof covers {
  const text = `${person.category} ${person.skills.join(" ")}`;
  if (/디자인|UI|UX|브랜딩/i.test(person.category)) return "design";
  if (/AI|데이터/i.test(person.category)) return "ai";
  if (
    /앱|모바일/.test(person.category) ||
    /Flutter|React Native|Swift|Kotlin/i.test(text)
  )
    return "app";
  if (/웹|개발|프론트|백엔드/i.test(person.category)) return "web";
  if (/기획|마케팅|사업|전략/.test(person.category)) return "planning";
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
  return (
    <div
      className={`partner-service-cover partner-cover-${cover.tone} partner-cover-${cover.layout}`}
    >
      <div className="partner-cover-copy">
        <span className="partner-cover-kicker">{cover.kicker}</span>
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
          sizes="(max-width: 539px) 90vw, (max-width: 1199px) 40vw, 25vw"
          preload={priority}
        />
      </div>
      <span className="partner-cover-decoration" aria-hidden="true" />
    </div>
  );
}
