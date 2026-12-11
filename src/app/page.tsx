import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { connection } from "next/server";
import { ArrowRight, ArrowUpRight, BadgeCheck, FileCheck2, Handshake, ShieldCheck, Sparkles, UsersRound, Code2, Palette, ChartNoAxesCombined, Check, Search } from "lucide-react";
import { HeroHeader } from "@/components/layout/header";
import { HeroVideo } from "@/components/home/hero-video";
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
  { number: "01", title: "아이디어를 한 줄로 알려주세요", text: "기획서 몰라도 괜찮아요. AI 런칭 스튜디오가 기능·우선순위·견적·랜딩 초안을 1분 만에 짜드려요.", icon: FileCheck2 },
  { number: "02", title: "디자이너·개발자 빌더와 만나세요", text: "런칭 팩에 맞춰 스타트업 전문 디자이너와 개발자 빌더를 고르고 깔끔하게 계약해요.", icon: UsersRound },
  { number: "03", title: "체크포인트 보드로 출시까지 끝내요", text: "디자인 확정 → 개발자 전달 → 출시 체크리스트 검수까지. 흩어진 메신저 없이 한곳에서 끝내요.", icon: Handshake },
];

export default function Home() {
  return <main className="wb-home-home">
    <div className="wb-home-audienceBar" aria-label="이용 목적">
      <Link href="/studio">AI 런칭 스튜디오 시작하기</Link><Link href="/projects">빌더로 참여하기</Link>
      <span>아이디어 한 줄, 3주 뒤엔 내 서비스.</span>
    </div>
    <section className="wb-home-hero" aria-labelledby="home-title">
      <HeroVideo />
      <div className="wb-home-heroShade" />
      <Suspense fallback={<div className="wb-home-headerPlaceholder" />}><HeroHeader /></Suspense>
      <div className="wb-home-heroContent">
        <h1 id="home-title" tabIndex={-1}>아이디어 한 줄,<br />3주 뒤엔 내 서비스.</h1>
        <p className="wb-home-heroDescription">AI가 기획·견적을 1분 만에 짜주고,<br />스타트업 빌더가 출시까지 끝내요.</p>
        <div className="wb-home-searchWrap">
          <HeroSearch />
          <div className="wb-home-quickSearch"><span>빠른 시작</span><Link href="/studio">AI 런칭 스튜디오<ArrowUpRight size={11} aria-hidden="true" /></Link>{CATEGORIES.map(category => <Link key={category} href={`/projects?category=${encodeURIComponent(category)}`}>{category}<ArrowUpRight size={11} aria-hidden="true" /></Link>)}</div>
        </div>
      </div>
    </section>

    <section className="wb-home-trustStrip" aria-label="WorkBridge에서 이어지는 경험">
      <div><BadgeCheck size={25} strokeWidth={1.4} aria-hidden="true" /><p><strong>1분 AI 기획·견적 패키지</strong><span>기능 우선순위와 랜딩 초안까지 한 번에</span></p></div>
      <div><FileCheck2 size={25} strokeWidth={1.4} aria-hidden="true" /><p><strong>디자이너 → 개발자 릴레이 협업</strong><span>창업가 확인 후 확정 시안을 바로 전달해요</span></p></div>
      <div><ShieldCheck size={25} strokeWidth={1.4} aria-hidden="true" /><p><strong>체크포인트 보드 &amp; 에스크로</strong><span>보고·확인부터 출시 검수·정산까지 한곳에서</span></p></div>
    </section>

    <section className="wb-home-expertiseSection" aria-labelledby="expertise-title">
      <div className="wb-home-sectionHeading"><div><p className="wb-home-eyebrow">STARTUP BUILDERS</p><h2 id="expertise-title">아이디어를 실제 서비스로 만드는<br />스타트업 빌더를 만나보세요.</h2></div><Link href="/partners" className="wb-home-textLink">모든 빌더 살펴보기 <ArrowUpRight size={17} aria-hidden="true" /></Link></div>
      <div className="wb-home-expertiseGrid">{EXPERTISE.map(({ icon: Icon, ...item }) => <Link key={item.name} href={`/projects?category=${encodeURIComponent(item.category)}`} className={`${"wb-home-expertiseCard"} ${`wb-home-${item.color}`}`}>
        <div className="wb-home-expertiseImage"><Image src={`/images/home/${item.image}`} alt="" fill sizes="(max-width: 650px) 100vw, 33vw" /><span className="wb-home-expertiseIcon"><Icon size={20} strokeWidth={1.5} aria-hidden="true" /></span></div>
        <div className="wb-home-expertiseInfo"><p>{item.title}</p><h3>{item.name}<ArrowUpRight size={21} aria-hidden="true" /></h3><span>{item.caption}</span></div>
      </Link>)}</div>
    </section>

    <section className="wb-home-latestSection" aria-labelledby="latest-title">
      <div className="wb-home-sectionHeading"><div><p className="wb-home-eyebrow">LAUNCH PACKS &amp; PROJECTS</p><h2 id="latest-title">지금 빌더를 기다리는<br />최신 런칭 프로젝트예요.</h2></div><Link href="/projects" className="wb-home-textLink">프로젝트 전체 보기 <ArrowUpRight size={17} aria-hidden="true" /></Link></div>
      <Suspense fallback={<div className="wb-home-projectGrid" aria-label="프로젝트를 불러오는 중">{[1, 2, 3].map(n => <div key={n} className="wb-home-projectSkeleton" />)}</div>}><LatestProjects /></Suspense>
    </section>

    <section className="wb-home-processSection" id="how-it-works" aria-labelledby="process-title"><div className="wb-home-processInner">
      <div className="wb-home-centerHeading"><p className="wb-home-eyebrow">IDEA TO LAUNCH IN 3 WEEKS</p><h2 id="process-title">기획서 없이 시작해,<br className="wb-home-mobileBreak" /> 출시까지 한 번에 끝내요.</h2><p>외주 구인의 막막함은 AI가 풀고, 완성은 스타트업 빌더가 책임져요.</p></div>
      <div className="wb-home-steps">{STEPS.map(({ icon: Icon, ...step }) => <article key={step.number}><div className="wb-home-stepTop"><span>{step.number}</span><Icon size={25} strokeWidth={1.35} aria-hidden="true" /></div><h3>{step.title}</h3><p>{step.text}</p></article>)}</div>
      <Link href="/studio" className="wb-home-outlineButton">AI 런칭 스튜디오 체험하기 <ArrowUpRight size={15} aria-hidden="true" /></Link>
    </div></section>

    <section className="wb-home-connectionSection" aria-labelledby="connection-title">
      <div className="wb-home-connectionVisual"><Image src="/images/home/collaboration.jpg" alt="창업가와 스타트업 빌더가 함께 일하는 공간" fill sizes="(max-width: 800px) 100vw, 50vw" />
        <div className="wb-home-journeyCard"><p>출시까지 막힘없는 3단계 릴레이</p>{["AI 런칭 스튜디오 1분 기획", "디자이너 확정 → 개발자 전달", "체크포인트 보드 & 에스크로 정산"].map((text, i) => <div key={text}><span><Check size={12} aria-hidden="true" /></span>{text}<small>0{i + 1}</small></div>)}</div>
      </div>
      <div className="wb-home-connectionCopy"><p className="wb-home-eyebrow">ONE STUDIO. FASTER LAUNCH.</p><h2 id="connection-title">고민은 AI에게.<br />출시는 빌더와 함께.</h2><p>개발을 모르는 1인 창업가도,<br />명확한 스펙으로 달리고 싶은 스타트업 빌더도.<br />WorkBridge에서 가장 빠르게 첫 서비스를 열어요.</p><div className="wb-home-connectionLinks"><Link href="/studio">AI 런칭 스튜디오로 시작 <ArrowUpRight size={18} aria-hidden="true" /></Link><Link href="/projects">빌더로 프로젝트 찾기 <ArrowUpRight size={18} aria-hidden="true" /></Link></div></div>
    </section>

    <section className="wb-home-similarSection" aria-labelledby="similar-title"><div className="wb-home-similarIcon"><Sparkles size={26} strokeWidth={1.4} aria-hidden="true" /></div><div><p className="wb-home-eyebrow">AI LAUNCH STUDIO</p><h2 id="similar-title">아이디어 한 줄이면 기획·견적이 끝나요.</h2><p>만들고 싶은 서비스를 적으면 AI가 기능·우선순위·예상 기간을 바로 짜드려요.</p></div><form action="/studio" method="get" className="wb-home-similarForm"><label><span className="sr-only">만들고 싶은 서비스</span><input name="idea" required maxLength={500} placeholder="예: 동네 카페 예약·노쇼 방지 앱 만들고 싶어요" /></label><button type="submit" aria-label="AI 런칭 스튜디오로 이동"><Search size={19} aria-hidden="true" /></button></form></section>

    <section className="wb-home-finalCta" aria-labelledby="start-title"><div><p>READY TO LAUNCH?</p><h2 id="start-title">고민 끝,<br />이번 달에 내 서비스를 런칭하세요.</h2></div><Link href="/studio">AI 런칭 스튜디오 시작 <ArrowUpRight size={22} aria-hidden="true" /></Link><span className="wb-home-ctaDecoration" aria-hidden="true">↗</span></section>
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
