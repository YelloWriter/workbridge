import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { connection } from "next/server";
import { ArrowRight, ArrowUpRight, BadgeCheck, FileCheck2, Handshake, ShieldCheck, Sparkles, UsersRound, Code2, Palette, ChartNoAxesCombined, Check, Search } from "lucide-react";
import { HeroSearch } from "@/components/home/hero-search";
import { CATEGORIES } from "@/lib/constants";
import { isSupabaseConfigured, searchProjects } from "@/components/projects/server";
import { BASE_LIST_PARAMS, money, remainingText, type ListParams, type Project } from "@/components/projects/model";
import "@/components/home/home.css";

const LATEST: ListParams = { ...BASE_LIST_PARAMS, status: "recruiting" };
const EXPERTISE = [
  { title: "생각을 서비스로 만드는", name: "개발 & 테크", category: "웹 개발", caption: "웹 개발 · 앱 개발 · 서비스 구축", image: "development.jpg", icon: Code2, color: "green" },
  { title: "브랜드의 가능성을 넓히는", name: "디자인 & 크리에이티브", category: "디자인", caption: "브랜딩 · UX/UI · 그래픽 디자인", image: "design.jpg", icon: Palette, color: "peach" },
  { title: "데이터에서 다음 답을 찾는", name: "데이터 & AI", category: "데이터·AI", caption: "데이터 분석 · 자동화 · AI 서비스", image: "data.jpg", icon: ChartNoAxesCombined, color: "blue" },
];
const STEPS = [
  { number: "01", title: "필요한 일을 알려주세요", text: "프로젝트의 내용과 예산을 등록해 주세요. 함께할 파트너를 찾는 첫걸음입니다.", icon: FileCheck2 },
  { number: "02", title: "함께할 파트너를 만나세요", text: "지원서와 프로필을 비교하고, 우리 프로젝트에 맞는 전문가를 선택하세요.", icon: UsersRound },
  { number: "03", title: "완성까지 함께 나아가세요", text: "금액 합의와 계약부터 납품, 완료 승인까지. 일의 모든 단계를 이어갑니다.", icon: Handshake },
];

export default function Home() {
  return <main className="wb-home-home">
    <section className="wb-home-hero" aria-labelledby="home-title">
      <Image src="/images/home/collaboration.jpg" alt="같은 테이블에서 아이디어를 나누며 프로젝트에 집중하는 동료들" fill sizes="100vw" preload className="wb-home-heroImage" />
      <div className="wb-home-heroShade" />
      <div className="wb-home-heroContent">
        <p className="wb-home-heroEyebrow"><span /> PEOPLE. PROJECTS. POSSIBILITIES.</p>
        <h1 id="home-title">좋은 연결이,<br />더 나은 일을<br /><span>만듭니다.</span></h1>
        <p className="wb-home-heroDescription">당신의 아이디어에 꼭 맞는 전문성.<br />프로젝트의 시작부터 완성까지, WorkBridge와 함께하세요.</p>
        <Link href="/projects/new" className="wb-home-heroCta">내 프로젝트 시작하기 <ArrowUpRight size={18} aria-hidden="true" /></Link>
      </div>
      <div className="wb-home-heroNote"><span className="wb-home-noteIcon"><UsersRound size={18} aria-hidden="true" /></span><div>각자의 전문성이 만나<br /><strong>새로운 가능성이 되는 곳</strong></div></div>
      <div className="wb-home-heroCaption"><span className="wb-home-captionLine" /> BETTER WORK, TOGETHER.</div>
    </section>

    <div className="wb-home-searchWrap">
      <HeroSearch />
      <div className="wb-home-quickSearch"><span>관심 있는 분야</span>{CATEGORIES.map(category => <Link key={category} href={`/projects?category=${encodeURIComponent(category)}`}>{category}<ArrowUpRight size={11} aria-hidden="true" /></Link>)}</div>
    </div>

    <section className="wb-home-trustStrip" aria-label="WorkBridge에서 이어지는 경험">
      <div><BadgeCheck size={25} strokeWidth={1.4} aria-hidden="true" /><p><strong>전문성을 발견하는 연결</strong><span>프로필과 포트폴리오로 알아가세요</span></p></div>
      <div><FileCheck2 size={25} strokeWidth={1.4} aria-hidden="true" /><p><strong>같은 이해에서 시작하는 계약</strong><span>금액을 합의하고 전자 서명으로 약속해요</span></p></div>
      <div><ShieldCheck size={25} strokeWidth={1.4} aria-hidden="true" /><p><strong>완료까지 이어지는 과정</strong><span>납품부터 승인, 리뷰까지 한곳에서</span></p></div>
    </section>

    <section className="wb-home-expertiseSection" aria-labelledby="expertise-title">
      <div className="wb-home-sectionHeading"><div><p className="wb-home-eyebrow">FIND YOUR EXPERTISE</p><h2 id="expertise-title">가능성을 현실로 만드는<br />다양한 전문성을 만나보세요.</h2></div><Link href="/partners" className="wb-home-textLink">모든 파트너 살펴보기 <ArrowUpRight size={17} aria-hidden="true" /></Link></div>
      <div className="wb-home-expertiseGrid">{EXPERTISE.map(({ icon: Icon, ...item }) => <Link key={item.name} href={`/projects?category=${encodeURIComponent(item.category)}`} className={`${"wb-home-expertiseCard"} ${`wb-home-${item.color}`}`}>
        <div className="wb-home-expertiseImage"><Image src={`/images/home/${item.image}`} alt="" fill sizes="(max-width: 650px) 100vw, 33vw" /><span className="wb-home-expertiseIcon"><Icon size={20} strokeWidth={1.5} aria-hidden="true" /></span></div>
        <div className="wb-home-expertiseInfo"><p>{item.title}</p><h3>{item.name}<ArrowUpRight size={21} aria-hidden="true" /></h3><span>{item.caption}</span></div>
      </Link>)}</div>
    </section>

    <section className="wb-home-latestSection" aria-labelledby="latest-title">
      <div className="wb-home-sectionHeading"><div><p className="wb-home-eyebrow">YOUR NEXT OPPORTUNITY</p><h2 id="latest-title">다음 프로젝트가<br />당신을 기다리고 있어요.</h2></div><Link href="/projects" className="wb-home-textLink">프로젝트 전체 보기 <ArrowUpRight size={17} aria-hidden="true" /></Link></div>
      <Suspense fallback={<div className="wb-home-projectGrid" aria-label="프로젝트를 불러오는 중">{[1, 2, 3].map(n => <div key={n} className="wb-home-projectSkeleton" />)}</div>}><LatestProjects /></Suspense>
    </section>

    <section className="wb-home-processSection" id="how-it-works" aria-labelledby="process-title"><div className="wb-home-processInner">
      <div className="wb-home-centerHeading"><p className="wb-home-eyebrow">LESS FRICTION. MORE POSSIBILITIES.</p><h2 id="process-title">함께 일하는 방법,<br className="wb-home-mobileBreak" /> 생각보다 간단해요.</h2><p>복잡한 과정은 줄이고, 좋은 일에 더 집중할 수 있도록.</p></div>
      <div className="wb-home-steps">{STEPS.map(({ icon: Icon, ...step }) => <article key={step.number}><div className="wb-home-stepTop"><span>{step.number}</span><Icon size={25} strokeWidth={1.35} aria-hidden="true" /></div><h3>{step.title}</h3><p>{step.text}</p></article>)}</div>
      <Link href="/help" className="wb-home-outlineButton">이용방법 자세히 보기 <ArrowUpRight size={15} aria-hidden="true" /></Link>
    </div></section>

    <section className="wb-home-connectionSection" aria-labelledby="connection-title">
      <div className="wb-home-connectionVisual"><Image src="/images/home/collaboration.jpg" alt="전문가들이 함께 일하는 공간" fill sizes="(max-width: 800px) 100vw, 50vw" />
        <div className="wb-home-journeyCard"><p>프로젝트의 모든 순간을 함께</p>{["나에게 맞는 파트너 발견", "조건 합의와 전자 계약", "납품과 완료 승인"].map((text, i) => <div key={text}><span><Check size={12} aria-hidden="true" /></span>{text}<small>0{i + 1}</small></div>)}</div>
      </div>
      <div className="wb-home-connectionCopy"><p className="wb-home-eyebrow">ONE BRIDGE. EVERY STEP.</p><h2 id="connection-title">시작은 아이디어로.<br />완성은 함께.</h2><p>새로운 서비스를 만들고 싶은 팀도,<br />더 큰 도전을 찾는 프리랜서도.<br />서로의 가능성을 발견하고, 다음을 만들어가세요.</p><div className="wb-home-connectionLinks"><Link href="/projects/new">프로젝트를 맡기고 싶어요 <ArrowUpRight size={18} aria-hidden="true" /></Link><Link href="/projects">함께 일하고 싶어요 <ArrowUpRight size={18} aria-hidden="true" /></Link></div></div>
    </section>

    <section className="wb-home-similarSection" aria-labelledby="similar-title"><div className="wb-home-similarIcon"><Sparkles size={26} strokeWidth={1.4} aria-hidden="true" /></div><div><p className="wb-home-eyebrow">A LITTLE INSPIRATION</p><h2 id="similar-title">막연한 아이디어도, 좋은 시작이 될 수 있어요.</h2><p>만들고 싶은 것을 적으면 비슷한 프로젝트를 찾아드려요.</p></div><form action="/projects/similar" method="get" className="wb-home-similarForm"><label><span className="sr-only">만들고 싶은 것</span><input name="text" required maxLength={500} placeholder="예: 상품을 추천하는 쇼핑몰" /></label><button type="submit" aria-label="비슷한 프로젝트 찾기"><Search size={19} aria-hidden="true" /></button></form></section>

    <section className="wb-home-finalCta" aria-labelledby="start-title"><div><p>LET’S BUILD WHAT’S NEXT.</p><h2 id="start-title">당신의 다음 가능성,<br />여기서 시작하세요.</h2></div><Link href="/signup">WorkBridge 시작하기 <ArrowUpRight size={22} aria-hidden="true" /></Link><span className="wb-home-ctaDecoration" aria-hidden="true">↗</span></section>
  </main>;
}

async function LatestProjects() {
  await connection();
  let result: { items: Project[] } | null = null;
  try { result = await searchProjects(LATEST, 3); } catch { /* Keep the landing usable when the project service is unavailable. */ }
  if (!result) return <div className="wb-home-emptyState" role="status"><p>지금은 프로젝트를 불러오지 못했어요.</p><Link href="/projects">프로젝트 목록에서 다시 확인하기 <ArrowRight size={16} aria-hidden="true" /></Link></div>;
  const { items } = result;
  return <>
    {!isSupabaseConfigured() && <p className="wb-home-previewNote">미리보기용 프로젝트입니다. 서비스 연결 후 실제 모집 정보를 보여드려요.</p>}
    {items.length ? <div className="wb-home-projectGrid">{items.map(project => <HomeProjectCard key={project.id} project={project} />)}</div> : <div className="wb-home-emptyState"><Search size={26} aria-hidden="true" /><h3>새로운 프로젝트를 준비하고 있어요.</h3><p>먼저 프로젝트를 등록하고 함께할 파트너를 만나보세요.</p><Link href="/projects/new">프로젝트 등록하기 <ArrowRight size={16} aria-hidden="true" /></Link></div>}
  </>;
}
function HomeProjectCard({ project }: { project: Project }) {
  const term = project.project_type === "term";
  return <Link href={`/projects/${project.id}`} className="wb-home-projectCard">
    <div className="wb-home-projectTop"><span className="wb-home-status"><span />모집 중</span><span>{term ? "기간제" : "외주"} · {project.category}</span></div>
    <h3>{project.title}</h3><p className="wb-home-projectDescription">{project.description}</p>
    <div className="wb-home-projectSkills">{project.skills.slice(0, 3).map(skill => <span key={skill}>{skill}</span>)}{project.skills.length > 3 && <span>+{project.skills.length - 3}</span>}</div>
    <div className="wb-home-projectBottom"><div><span>{term ? "월 금액" : "프로젝트 예산"}</span><strong>{money(term ? project.monthly_amount ?? 0 : project.budget)}{term && <small> / 월</small>}</strong></div><span className="wb-home-projectArrow"><ArrowUpRight size={21} aria-hidden="true" /></span></div>
    <div className="wb-home-projectMeta"><span>{remainingText(project.recruit_end_at)}</span><span>지원자 {project.applicant_count}명</span></div>
  </Link>;
}
