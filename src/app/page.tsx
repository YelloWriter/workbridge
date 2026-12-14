import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import {
  ChevronDown,
  ClipboardCheck,
  Cpu,
  FileText,
  Globe,
  Layers,
  Palette,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { HeroHeader } from "@/components/layout/header";
import { HeroVideo } from "@/components/home/hero-video";
import { LiveRelayBanner, type LiveRelayItem } from "@/components/home/live-relay-banner";
import { SitePopupModal, type SitePopupData } from "@/components/home/site-popup-modal";
import { ChristmasPromoBanner } from "@/components/layout/christmas-promo-banner";
import { ProjectPortfolioMarquee } from "@/components/projects/portfolio-marquee";
import { ProjectsGridSkeleton, RelayBannerSkeleton } from "@/components/ui/skeleton";
import { isSupabaseConfigured, searchProjects } from "@/components/projects/server";
import { createClient } from "@/lib/supabase/server";
import { BASE_LIST_PARAMS, money, remainingText, type ListParams, type Project } from "@/components/projects/model";
import "@/components/home/home.css";

const LATEST: ListParams = { ...BASE_LIST_PARAMS, status: "recruiting" };

const QUICK_CHIPS = [
  { label: "아이디어부터 정리하기", href: "/studio", icon: Sparkles, accent: true },
  { label: "웹사이트 만들기", href: "/projects?category=%EC%9B%B9%20%EA%B0%9C%EB%B0%9C", icon: Globe, accent: false },
  { label: "앱 만들기", href: "/projects?category=%EC%95%B1%20%EA%B0%9C%EB%B0%9C", icon: Smartphone, accent: false },
  { label: "브랜드·디자인", href: "/projects?category=%EB%94%94%EC%9E%90%EC%9D%B8", icon: Palette, accent: false },
  { label: "서비스 기획", href: "/projects?category=%EA%B8%B0%ED%9A%8D", icon: FileText, accent: false },
  { label: "AI 기능 붙이기", href: "/projects?category=%EB%8D%B0%EC%9D%B4%ED%84%B0%C2%B7AI", icon: Cpu, accent: false },
];

const BENTO_FEATURES = [
  {
    step: "01 · AI 스튜디오",
    title: "말만 해도 기획서가 돼요",
    body: "“이런 거 만들고 싶어요” 한마디면 충분해요. 꼭 필요한 기능과 적정 예산, 화면 구상까지 보기 좋게 정리해 드려요.",
    href: "/studio",
    cta: "기획서 써보기",
    icon: Sparkles,
  },
  {
    step: "02 · 듀오 릴레이",
    title: "디자인 끝나면, 개발이 바통 터치",
    body: "디자이너 따로, 개발자 따로 설명하느라 지치지 마세요. 마음에 드는 시안을 고르면 개발자가 그대로 이어서 만들어요.",
    href: "/partners",
    cta: "빌더 둘러보기",
    icon: Layers,
  },
  {
    step: "03 · 체크포인트 보드",
    title: "중간중간 보고, 맘에 들면 고!",
    body: "카톡·메일 뒤적일 필요 없어요. 한 화면에서 진행 상황을 보고, 버튼 한 번 눌러 방향을 정해요.",
    href: "/help",
    cta: "진행 방식 보기",
    icon: ClipboardCheck,
  },
];

const TRUST_STATS = [
  {
    value: "3주",
    tag: "FAST LAUNCH",
    label: "막막한 아이디어가 진짜 주소로 열리기까지",
    image: "/images/home/stat-3weeks.png",
    alt: "웹 브라우저에서 로켓이 발사되는 3D 일러스트",
    accent: "from-[#fff6ef] via-[#fff2ea] to-[#fdeae1]",
    badgeClass: "bg-wb-coral text-white",
  },
  {
    value: "100%",
    tag: "FULL OWNERSHIP",
    label: "만든 코드도, 디자인도, 도메인도 온전히 내 것",
    image: "/images/home/stat-100percent.png",
    alt: "황금 열쇠와 유리 방패가 코드와 디자인을 보호하는 3D 일러스트",
    accent: "from-[#fff7f0] via-[#fdf3ea] to-[#f9eee4]",
    badgeClass: "bg-wb-forest text-white",
  },
  {
    value: "0원",
    tag: "FREE AI STUDIO",
    label: "기획서 만들고 견적 받아보는 데 드는 비용",
    image: "/images/home/stat-0won.png",
    alt: "리본이 묶인 빛나는 AI 기획서 설계도 3D 일러스트",
    accent: "from-[#fff8f0] via-[#fef4e7] to-[#fceddc]",
    badgeClass: "bg-[#c88a22] text-white",
  },
];

export default function Home() {
  return (
    <main className="wb-home-home bg-wb-ivory text-wb-ink">
      <Suspense fallback={null}>
        <HomeActivePopup />
      </Suspense>
      {/* Full-Bleed Video Hero with Option A Copy + Frosted Glass Pill Chips (Zero ↗) */}
      <section className="wb-home-hero" aria-labelledby="home-title">
        <HeroVideo />
        <div className="wb-home-heroShade" />
        <Suspense fallback={<div className="wb-home-headerPlaceholder" />}>
          <HeroHeader />
        </Suspense>

        <div className="wb-home-heroContent">
          <span className="wb-stagger-1 mb-4 inline-flex w-fit items-center gap-2 rounded-full border border-white/25 bg-white/15 px-3.5 py-1.5 text-xs font-bold text-white backdrop-blur-md">
            <span aria-hidden="true">🎄</span>
            올겨울 첫 창업, 혼자 끙끙대지 마세요
          </span>

          <h1 id="home-title" tabIndex={-1} className="wb-stagger-2">
            머릿속에만 있던 그거,
            <br />
            이제 진짜 꺼내 볼까요?
          </h1>

          <p className="wb-home-heroDescription wb-stagger-3">
            기획서 쓰는 법 몰라도 괜찮아요. 하고 싶은 얘기를 들려주면
            <br />
            계획부터 디자인, 개발, 출시까지 딱 맞는 팀이 이어서 완성해요.
          </p>

          <div className="wb-stagger-4 mt-7 w-full max-w-[680px]">
            <form
              action="/studio"
              method="get"
              className="flex flex-col gap-2 rounded-[24px] bg-white p-2 shadow-[0_14px_40px_rgba(0,0,0,0.22)] transition-shadow duration-300 focus-within:shadow-[0_18px_48px_rgba(226,99,82,0.32)] sm:flex-row sm:items-center sm:rounded-full"
            >
              <label className="flex-1">
                <span className="sr-only">만들고 싶은 서비스</span>
                <input
                  name="idea"
                  maxLength={500}
                  placeholder="어떤 서비스를 만들고 싶으세요? 예) 동네 강아지 산책 친구 찾기"
                  className="w-full rounded-full bg-transparent px-4 py-3 text-sm text-wb-ink placeholder:text-wb-muted/80 focus:outline-none"
                />
              </label>
              <button
                type="submit"
                className="wb-btn-primary shrink-0 px-6 py-3 text-sm"
              >
                내 아이디어 정리해 보기
              </button>
            </form>

            {/* Tactile Frosted Glass Pill Buttons (Zero ↗ arrows!) */}
            <div className="mt-5 flex flex-wrap items-center gap-2">
              {QUICK_CHIPS.map(({ label, href, icon: Icon, accent }) => (
                <Link
                  key={label}
                  href={href}
                  className={`wb-btn-pop inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold backdrop-blur-md ${
                    accent
                      ? "bg-wb-coral text-white shadow-sm hover:bg-wb-coral-hover"
                      : "border border-white/25 bg-white/15 text-white hover:bg-white/25"
                  }`}
                >
                  <Icon size={13} aria-hidden="true" />
                  <span>{label}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Gentle Floating Scroll Cue */}
        <a
          href="#home-relay"
          aria-label="아래로 내려서 살펴보기"
          className="wb-animate-float absolute bottom-5 left-1/2 z-10 hidden -translate-x-1/2 items-center gap-1.5 rounded-full border border-white/25 bg-black/25 px-3.5 py-1.5 text-[11px] font-semibold text-white/90 backdrop-blur-md transition hover:bg-black/40 sm:inline-flex"
        >
          <span>아래로 내려서 살펴보기</span>
          <ChevronDown size={13} aria-hidden="true" />
        </a>
      </section>

      {/* True Responsive Full-Bleed Horizontal Holiday Promotional Banner */}
      <section data-wb-reveal className="w-full" aria-label="12월 한정 크리스마스 프로모션 배너">
        <Link
          href="/studio"
          className="group relative block w-full overflow-hidden bg-gradient-to-r from-[#18271f] via-[#212b24] to-[#2c1f1d] text-white transition-all duration-300"
        >
          {/* Subtle ambient holiday glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-16 top-1/2 h-48 w-48 -translate-y-1/2 rounded-full bg-[#f6c967]/12 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-1/4 top-1/2 h-52 w-52 -translate-y-1/2 rounded-full bg-wb-coral/18 blur-3xl"
          />

          <div className="relative mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-5 sm:gap-8 sm:px-8 sm:py-6">
            {/* Responsive Copy Block */}
            <div className="z-10 min-w-0 flex-1 space-y-1.5 sm:space-y-2">
              <span className="inline-flex items-center rounded-full border border-[#f6c967]/40 bg-gradient-to-r from-[#d8aa54] to-[#c4923b] px-3 py-0.5 text-[10px] font-extrabold tracking-wide text-[#1f261e] shadow-xs sm:text-[11px]">
                MERRY WORKBRIDGE · 12월 한정
              </span>
              <h2 className="text-lg font-extrabold leading-snug tracking-tight text-white sm:text-2xl lg:text-[28px]">
                올겨울, 내 아이디어{" "}
                <span className="text-[#f6c967]">첫 출시 20% 할인</span>
              </h2>
              <p className="text-xs font-medium text-white/75 sm:text-sm">
                AI 기획서 무료 · 디자인·개발 듀오 릴레이
              </p>
            </div>

            {/* Responsive CTA + Seamless 3D Artwork */}
            <div className="flex shrink-0 items-center gap-4 sm:gap-6">
              <span className="wb-btn-primary hidden px-5 py-2.5 text-xs md:inline-flex">
                할인 받고 시작하기
              </span>
              <div
                className="relative h-24 w-28 shrink-0 overflow-hidden sm:h-32 sm:w-40 lg:h-36 lg:w-48"
                style={{
                  maskImage: "radial-gradient(ellipse 85% 85% at 50% 50%, black 58%, transparent 100%)",
                  WebkitMaskImage: "radial-gradient(ellipse 85% 85% at 50% 50%, black 58%, transparent 100%)",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/home/holiday-banner-art.png"
                  alt="크리스마스 3D 브릿지·노트북·선물 아트워크"
                  className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
                />
              </div>
            </div>
          </div>
        </Link>
      </section>

      {/* Live Animated Duo Relay Board (Real User Status when Logged In, Animated Preview otherwise) */}
      <section
        id="home-relay"
        data-wb-reveal
        className="mx-auto w-full max-w-6xl px-5 pt-12 sm:pt-16"
        aria-label="실시간 듀오 릴레이 현황"
      >
        <Suspense fallback={<RelayBannerSkeleton />}>
          <HomeLiveRelay />
        </Suspense>
      </section>

      {/* Toss-Style 3-Column Bento Value Cards */}
      <section data-wb-reveal className="mx-auto w-full max-w-6xl px-5 pb-14 pt-12 sm:pb-20 sm:pt-16" aria-label="WorkBridge 핵심 경험">
        <div className="grid gap-5 md:grid-cols-3">
          {BENTO_FEATURES.map(({ step, title, body, href, cta, icon: Icon }) => (
            <Link
              key={step}
              href={href}
              className="wb-card-interactive group flex flex-col justify-between p-7"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-wb-cream px-3 py-1 text-[11px] font-bold text-wb-coral">
                    {step}
                  </span>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#fff4f1] text-wb-coral transition duration-300 group-hover:scale-110 group-hover:-rotate-6 group-hover:bg-wb-coral group-hover:text-white">
                    <Icon size={18} aria-hidden="true" />
                  </span>
                </div>
                <h2 className="mt-5 text-xl font-bold tracking-tight text-wb-ink">{title}</h2>
                <p className="mt-2.5 text-sm leading-6 text-wb-muted">{body}</p>
              </div>
              <span className="mt-6 inline-flex w-fit rounded-full bg-wb-cream px-4 py-2 text-xs font-bold text-wb-ink transition group-hover:bg-wb-forest group-hover:text-white">
                {cta}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Radiant 3D Generative AI Promise Cards */}
      <section data-wb-reveal className="mx-auto w-full max-w-6xl px-5 pb-16 sm:pb-24" aria-label="핵심 약속">
        <div className="grid gap-5 md:grid-cols-3">
          {TRUST_STATS.map((stat) => (
            <article
              key={stat.value}
              className="wb-card-interactive group relative overflow-hidden rounded-[28px] border border-wb-line bg-white"
            >
              <div className={`relative flex h-48 items-center justify-center overflow-hidden bg-gradient-to-br ${stat.accent} p-4`}>
                <span
                  className={`absolute left-4 top-4 z-10 rounded-full px-3 py-1 text-[10px] font-extrabold tracking-wider shadow-xs ${stat.badgeClass}`}
                >
                  {stat.tag}
                </span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={stat.image}
                  alt={stat.alt}
                  className="h-44 w-44 object-contain transition-transform duration-500 ease-out group-hover:scale-110 group-hover:-translate-y-1.5"
                />
              </div>
              <div className="p-6 sm:p-7">
                <p className="bg-gradient-to-r from-wb-ink via-wb-ink to-wb-coral bg-clip-text text-4xl font-extrabold tracking-tight text-transparent sm:text-[42px]">
                  {stat.value}
                </p>
                <p className="mt-2.5 text-sm font-medium leading-6 text-wb-muted">{stat.label}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Mid-Page Christmas Promotional Banner */}
      <section className="mx-auto w-full max-w-6xl px-5 pb-16 sm:pb-20" aria-label="크리스마스 프로모션 안내">
        <ChristmasPromoBanner variant="founder" />
      </section>

      {/* Latest Recruiting Projects */}
      <section data-wb-reveal className="mx-auto w-full max-w-6xl px-5 pb-16 sm:pb-24" aria-labelledby="latest-title">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold text-wb-coral">지금 함께 만들 팀을 찾고 있어요</p>
            <h2 id="latest-title" className="mt-1.5 text-2xl font-bold tracking-tight text-wb-ink sm:text-3xl">
              따끈따끈한 최신 프로젝트
            </h2>
          </div>
          <Link
            href="/projects"
            className="wb-btn-pop inline-flex rounded-full border border-wb-line bg-white px-4 py-2 text-xs font-bold text-wb-ink hover:bg-wb-cream"
          >
            프로젝트 전체 보기
          </Link>
        </div>
        <Suspense fallback={<ProjectsGridSkeleton showFilter={false} />}>
          <LatestProjects />
        </Suspense>
      </section>

      {/* Bottom Joyful Holiday Launch CTA Banner (Full-Bleed Slim) */}
      <section data-wb-reveal className="w-full" aria-labelledby="start-title">
        <div className="relative overflow-hidden bg-gradient-to-br from-[#233127] via-wb-forest to-[#2f2321] text-white">
          <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-wb-coral/20 blur-3xl" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-10 left-1/3 h-36 w-36 rounded-full bg-[#f6c967]/15 blur-3xl" />
          <div className="relative mx-auto flex w-full max-w-6xl flex-col items-start justify-between gap-5 px-5 py-7 sm:flex-row sm:items-center sm:py-9">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#f6c967]">
                <span aria-hidden="true">✨</span>
                Merry WorkBridge · 첫 출시, 생각보다 가까워요
              </p>
              <h2 id="start-title" className="mt-1.5 text-xl font-bold leading-snug tracking-tight sm:text-2xl">
                다음에 만들자고 미뤄둔 아이디어, 올겨울 진짜 시작해 볼까요?
              </h2>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2.5">
              <Link
                href="/studio"
                className="wb-btn-primary px-5 py-3 text-xs sm:text-sm"
              >
                🎄 20% 할인 받고 기획서 써보기
              </Link>
              <Link
                href="/partners"
                className="wb-btn-pop inline-flex items-center justify-center rounded-full border border-white/25 bg-white/10 px-5 py-3 text-xs font-bold text-white hover:bg-white/20 sm:text-sm"
              >
                빌더 먼저 둘러보기
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

async function HomeActivePopup() {
  await connection();
  if (!isSupabaseConfigured()) return null;
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("site_popups")
      .select("id, title, subtitle, image_url, link_url, cta_label")
      .eq("is_active", true)
      .is("deleted_at", null)
      .order("created_at", { ascending: true })
      .limit(3);
    if (!data || data.length === 0) return null;
    return <SitePopupModal popups={data as SitePopupData[]} />;
  } catch {
    return null;
  }
}

async function HomeLiveRelay() {
  await connection();

  const defaultPreview: LiveRelayItem = {
    mode: "preview",
    badgeLabel: "AI 기획서 · 듀오 릴레이",
    title: "기획서 초안 정리 완료 · 바통 터치 미리보기",
    budgetLabel: "예상 예산 380만원",
    durationLabel: "예상 기간 3주",
    activeStageIndex: 1,
    progressPercent: 55,
    href: "/studio",
    ctaLabel: "내 아이디어로 시작하기",
    statusNote: "단계를 눌러 듀오 릴레이 흐름을 미리 체험해 보세요.",
  };

  if (!isSupabaseConfigured()) {
    return <LiveRelayBanner item={defaultPreview} />;
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return <LiveRelayBanner item={defaultPreview} />;
    }

    // 1. Check signed-in user's most recent active project (as client)
    const { data: myProject } = await supabase
      .from("projects")
      .select("id, title, status, budget, monthly_amount, project_type, launch_pack")
      .eq("client_id", user.id)
      .in("status", ["recruiting", "in_progress"])
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (myProject) {
      const inProgress = myProject.status === "in_progress";
      const amount = myProject.project_type === "term" ? myProject.monthly_amount ?? 0 : myProject.budget ?? 0;
      const weeks =
        myProject.launch_pack === "landing_1w"
          ? 1
          : myProject.launch_pack === "app_launch_4w"
            ? 4
            : 3;
      const liveItem: LiveRelayItem = {
        mode: "live",
        badgeLabel: "내 진행 중 프로젝트 · 듀오 릴레이",
        title: myProject.title,
        budgetLabel: `예산 ${money(Number(amount))}`,
        durationLabel: `예상 기간 ${weeks}주`,
        activeStageIndex: inProgress ? 3 : 1,
        progressPercent: inProgress ? 82 : 45,
        href: `/projects/${myProject.id}`,
        ctaLabel: "내 프로젝트 바로 보기",
        statusNote: inProgress
          ? "계약이 체결되어 빌더와 릴레이가 활발히 진행 중이에요."
          : "지원 중인 빌더를 확인하고 바통을 넘길 준비를 해 보세요.",
      };
      return <LiveRelayBanner item={liveItem} />;
    }

    // 2. Check signed-in user's most recent AI blueprint
    const { data: myBlueprint } = await supabase
      .from("project_blueprints")
      .select("id, title, total_amount, estimated_days")
      .eq("author_id", user.id)
      .is("deleted_at", null)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (myBlueprint) {
      const days = myBlueprint.estimated_days ?? 21;
      const liveItem: LiveRelayItem = {
        mode: "live",
        badgeLabel: "내 AI 기획서 · 듀오 릴레이",
        title: `${myBlueprint.title} · 기획서 정리 완료`,
        budgetLabel: `예상 예산 ${money(Number(myBlueprint.total_amount ?? 0))}`,
        durationLabel: `예상 기간 ${Math.max(1, Math.round(days / 7))}주`,
        activeStageIndex: 0,
        progressPercent: 25,
        href: `/studio/${myBlueprint.id}`,
        ctaLabel: "기획서 이어서 발주하기",
        statusNote: "AI 기획서가 준비됐어요! 이제 디자인·개발 빌더에게 바통을 넘겨 보세요.",
      };
      return <LiveRelayBanner item={liveItem} />;
    }
  } catch {
    /* Fall back gracefully to preview */
  }

  return <LiveRelayBanner item={defaultPreview} />;
}

async function LatestProjects() {
  await connection();
  let result: { items: Project[] } | null = null;
  try {
    result = await searchProjects(LATEST, 12);
  } catch {
    /* Keep home usable when project query fails */
  }
  if (!result) {
    return (
      <div className="wb-surface p-8 text-center" role="status">
        <p className="text-sm text-wb-muted">잠시 프로젝트 목록을 불러오지 못했어요.</p>
        <Link href="/projects" className="wb-btn-primary mt-4 px-5 py-2.5 text-xs">
          프로젝트 목록에서 확인하기
        </Link>
      </div>
    );
  }
  const { items } = result;
  if (!items.length) {
    return (
      <div className="wb-surface p-10 text-center">
        <h3 className="text-lg font-bold text-wb-ink">아직 첫 프로젝트가 없네요!</h3>
        <p className="mt-2 text-sm text-wb-muted">
          거창한 계획이 없어도 괜찮아요. 지금 떠오른 생각부터 가볍게 꺼내 볼까요?
        </p>
        <Link
          href="/studio"
          className="wb-btn-primary mt-5 px-6 py-3 text-xs"
        >
          첫 아이디어 정리하러 가기
        </Link>
      </div>
    );
  }
  return (
    <>
      {!isSupabaseConfigured() && (
        <p className="mb-4 text-xs text-wb-muted">미리보기용 프로젝트입니다. 서비스 연결 후 실제 모집 정보를 보여드려요.</p>
      )}
      <div className="grid gap-5 md:grid-cols-3">
        {items.slice(0, 3).map((project) => (
          <HomeProjectCard key={project.id} project={project} />
        ))}
      </div>
      {items.length > 3 && <ProjectPortfolioMarquee projects={items} />}
    </>
  );
}

function HomeProjectCard({ project }: { project: Project }) {
  const term = project.project_type === "term";
  return (
    <Link href={`/projects/${project.id}`} className="wb-card-interactive flex flex-col justify-between p-6">
      <div>
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fff4f1] px-2.5 py-0.5 font-bold text-wb-coral">
            <span className="relative inline-flex h-2 w-2 items-center justify-center" aria-hidden="true">
              <span className="wb-pulse-ring absolute inline-flex h-full w-full rounded-full bg-wb-coral/60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-wb-coral" />
            </span>
            모집 중
          </span>
          <span className="text-wb-muted">
            {term ? "기간제" : "외주"} · {project.category}
          </span>
        </div>
        <h3 className="mt-3 line-clamp-2 text-base font-bold leading-snug text-wb-ink">{project.title}</h3>
        <p className="mt-2 line-clamp-2 text-xs leading-5 text-wb-muted">{project.description}</p>
        {project.skills.length > 0 && (
          <div className="mt-3.5 flex flex-wrap gap-1.5">
            {project.skills.slice(0, 3).map((skill) => (
              <span key={skill} className="rounded-full bg-wb-cream px-2.5 py-0.5 text-[11px] font-medium text-wb-ink">
                {skill}
              </span>
            ))}
            {project.skills.length > 3 && (
              <span className="rounded-full bg-wb-cream px-2.5 py-0.5 text-[11px] font-medium text-wb-muted">
                +{project.skills.length - 3}
              </span>
            )}
          </div>
        )}
      </div>

      <div className="mt-5 border-t border-wb-line pt-4">
        <div className="flex items-end justify-between gap-2">
          <div>
            <span className="block text-[11px] text-wb-muted">{term ? "월 금액" : "프로젝트 예산"}</span>
            <strong className="text-base font-extrabold text-wb-ink">
              {money(term ? project.monthly_amount ?? 0 : project.budget)}
              {term && <small className="font-semibold text-wb-muted"> / 월</small>}
            </strong>
          </div>
          <span className="rounded-full bg-wb-cream px-3 py-1 text-[11px] font-semibold text-wb-ink">
            살펴보기
          </span>
        </div>
        <div className="mt-2.5 flex items-center justify-between text-[11px] text-wb-muted">
          <span className="font-semibold text-wb-coral">{remainingText(project.recruit_end_at)}</span>
          <span>지원자 {project.applicant_count}명</span>
        </div>
      </div>
    </Link>
  );
}
