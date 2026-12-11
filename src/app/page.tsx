import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import {
  CheckCircle2,
  ClipboardCheck,
  Code2,
  Cpu,
  FileText,
  Globe,
  Layers,
  Palette,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Timer,
  UsersRound,
} from "lucide-react";
import { isSupabaseConfigured, searchProjects } from "@/components/projects/server";
import { BASE_LIST_PARAMS, money, remainingText, type ListParams, type Project } from "@/components/projects/model";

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
    step: "02 · 2-빌더 릴레이",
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
  { value: "3주", label: "막막한 아이디어가 진짜 주소로 열리기까지" },
  { value: "100%", label: "만든 코드도, 디자인도, 도메인도 온전히 내 것" },
  { value: "0원", label: "기획서 만들고 견적 받아보는 데 드는 비용" },
];

export default function Home() {
  return (
    <main className="bg-wb-ivory text-wb-ink">
      {/* Option A: Toss-Style Clean Ivory Split Hero */}
      <section className="mx-auto w-full max-w-6xl px-5 pb-14 pt-10 sm:pb-20 sm:pt-16" aria-labelledby="home-title">
        <div className="grid items-center gap-10 lg:grid-cols-[1.12fr_0.88fr] lg:gap-12">
          {/* Left: Joyful Headline + Rounded Idea Input + Tactile Pill Chips (Zero ↗) */}
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fff0ec] px-3.5 py-1.5 text-xs font-bold text-wb-coral">
              첫 창업, 혼자 끙끙대지 마세요
            </span>

            <h1
              id="home-title"
              tabIndex={-1}
              className="mt-5 text-[2.25rem] font-extrabold leading-[1.18] tracking-[-0.03em] text-wb-ink sm:text-[3.25rem]"
            >
              머릿속에만 있던 그거,
              <br />
              이제 진짜 꺼내 볼까요?
            </h1>

            <p className="mt-5 max-w-xl text-base leading-7 text-wb-muted sm:text-lg sm:leading-8">
              기획서 쓰는 법 몰라도 괜찮아요. 하고 싶은 얘기를 들려주면
              계획부터 디자인, 개발, 출시까지 딱 맞는 팀이 이어서 완성해요.
            </p>

            {/* Sleek Toss-Style Rounded Idea Bar */}
            <form
              action="/studio"
              method="get"
              className="mt-7 flex flex-col gap-2.5 rounded-[24px] border border-wb-line bg-white p-2 shadow-[0_8px_30px_rgba(44,50,44,0.06)] sm:flex-row sm:items-center sm:rounded-full"
            >
              <label className="flex-1">
                <span className="sr-only">만들고 싶은 서비스</span>
                <input
                  name="idea"
                  maxLength={500}
                  placeholder="어떤 서비스를 만들고 싶으세요? 예) 동네 강아지 산책 친구 찾기"
                  className="w-full rounded-full bg-transparent px-4 py-3 text-sm text-wb-ink placeholder:text-wb-muted/75 focus:outline-none"
                />
              </label>
              <button
                type="submit"
                className="inline-flex shrink-0 items-center justify-center rounded-full bg-wb-coral px-6 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-wb-coral-hover"
              >
                내 아이디어 정리해 보기
              </button>
            </form>

            {/* Tactile Pill Chip Buttons (Zero ↗ arrows!) */}
            <div className="mt-6">
              <p className="mb-2.5 text-xs font-semibold text-wb-muted">바로 시작해 보세요</p>
              <div className="flex flex-wrap gap-2">
                {QUICK_CHIPS.map(({ label, href, icon: Icon, accent }) => (
                  <Link
                    key={label}
                    href={href}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition ${
                      accent
                        ? "border border-[#f5c2b6] bg-[#fff4f1] text-wb-coral hover:bg-[#fde5df]"
                        : "border border-wb-line bg-white text-wb-ink shadow-[0_1px_4px_rgba(44,50,44,0.04)] hover:-translate-y-0.5 hover:border-wb-coral/50 hover:text-wb-coral"
                    }`}
                  >
                    <Icon size={13} aria-hidden="true" />
                    <span>{label}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Floating Live Preview Card ("AI 기획서 · 2-빌더 릴레이") */}
          <div className="wb-card relative p-6 shadow-[0_20px_50px_rgba(44,50,44,0.08)] sm:p-7">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-wb-coral" aria-hidden="true" />
                <span className="text-sm font-bold text-wb-ink">AI 기획서 · 2-빌더 릴레이</span>
              </div>
              <span className="rounded-full bg-[#fdf3e3] px-3 py-1 text-xs font-bold text-[#9a5b13]">
                예상 예산 380만원
              </span>
            </div>

            <div className="mt-5 rounded-2xl border border-wb-line bg-wb-ivory p-4">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-wb-ink">기획서 초안 정리 완료</span>
                <span className="font-bold text-wb-coral">100%</span>
              </div>
              <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-wb-cream">
                <div className="h-full w-full rounded-full bg-gradient-to-r from-[#f08c7a] to-wb-coral" />
              </div>

              <div className="mt-5 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl border border-[#f5c2b6] bg-[#fff4f1] px-2.5 py-3">
                  <Palette size={15} className="mx-auto text-wb-coral" aria-hidden="true" />
                  <p className="mt-1.5 text-[11px] font-bold text-wb-ink">디자인 빌더</p>
                  <p className="text-[10px] font-semibold text-wb-coral">예산 30%</p>
                </div>
                <div className="rounded-xl border border-[#eed7a9] bg-[#fdf7ea] px-2.5 py-3">
                  <CheckCircle2 size={15} className="mx-auto text-[#a86a17]" aria-hidden="true" />
                  <p className="mt-1.5 text-[11px] font-bold text-wb-ink">창업가 확인</p>
                  <p className="text-[10px] font-semibold text-[#a86a17]">버튼 한 번</p>
                </div>
                <div className="rounded-xl border border-wb-line bg-white px-2.5 py-3">
                  <Code2 size={15} className="mx-auto text-wb-ink" aria-hidden="true" />
                  <p className="mt-1.5 text-[11px] font-bold text-wb-ink">개발 빌더</p>
                  <p className="text-[10px] font-semibold text-wb-muted">예산 70%</p>
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-wb-line bg-wb-cream/80 px-3 py-1.5 text-[11px] font-semibold text-wb-ink">
                <Timer size={12} className="text-wb-coral" aria-hidden="true" /> 예상 기간 3주
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-wb-line bg-wb-cream/80 px-3 py-1.5 text-[11px] font-semibold text-wb-ink">
                <ShieldCheck size={12} className="text-wb-coral" aria-hidden="true" /> 에스크로 안전 보호
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-wb-line bg-wb-cream/80 px-3 py-1.5 text-[11px] font-semibold text-wb-ink">
                <UsersRound size={12} className="text-wb-coral" aria-hidden="true" /> 딱 맞는 빌더 매칭
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Toss-Style 3-Column Bento Value Cards */}
      <section className="mx-auto w-full max-w-6xl px-5 pb-14 sm:pb-20" aria-label="WorkBridge 핵심 경험">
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
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#fff4f1] text-wb-coral transition group-hover:bg-wb-coral group-hover:text-white">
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

      {/* Clean 3-Stat Trust Strip */}
      <section className="mx-auto w-full max-w-6xl px-5 pb-16 sm:pb-24" aria-label="핵심 약속">
        <div className="wb-surface grid gap-6 p-7 sm:grid-cols-3 sm:p-10">
          {TRUST_STATS.map((stat) => (
            <div key={stat.value} className="flex flex-col justify-between">
              <p className="text-3xl font-extrabold tracking-tight text-wb-ink sm:text-4xl">{stat.value}</p>
              <p className="mt-2 text-sm leading-6 text-wb-muted">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Latest Recruiting Projects */}
      <section className="mx-auto w-full max-w-6xl px-5 pb-16 sm:pb-24" aria-labelledby="latest-title">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold text-wb-coral">지금 함께 만들 팀을 찾고 있어요</p>
            <h2 id="latest-title" className="mt-1.5 text-2xl font-bold tracking-tight text-wb-ink sm:text-3xl">
              따끈따끈한 최신 프로젝트
            </h2>
          </div>
          <Link
            href="/projects"
            className="inline-flex rounded-full border border-wb-line bg-white px-4 py-2 text-xs font-bold text-wb-ink transition hover:bg-wb-cream"
          >
            프로젝트 전체 보기
          </Link>
        </div>
        <Suspense
          fallback={
            <div className="grid gap-5 md:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-56 animate-pulse rounded-2xl border border-wb-line bg-wb-cream/70" />
              ))}
            </div>
          }
        >
          <LatestProjects />
        </Suspense>
      </section>

      {/* Bottom Joyful Launch CTA Banner */}
      <section className="mx-auto w-full max-w-6xl px-5 pb-20 sm:pb-24" aria-labelledby="start-title">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-wb-forest px-7 py-10 text-white sm:flex-row sm:items-center sm:px-12 sm:py-14">
          <div>
            <p className="text-xs font-bold text-[#f1a896]">첫 출시, 생각보다 가까워요</p>
            <h2 id="start-title" className="mt-2 text-2xl font-bold leading-snug tracking-tight sm:text-3xl">
              다음에 만들자고 미뤄둔 아이디어,
              <br />
              오늘 시작해 볼까요?
            </h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/studio"
              className="inline-flex rounded-full bg-wb-coral px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-wb-coral-hover"
            >
              무료로 기획서 써보기
            </Link>
            <Link
              href="/partners"
              className="inline-flex rounded-full border border-white/20 bg-white/10 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/20"
            >
              빌더 먼저 둘러보기
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

async function LatestProjects() {
  await connection();
  let result: { items: Project[] } | null = null;
  try {
    result = await searchProjects(LATEST, 3);
  } catch {
    /* Keep home usable when project query fails */
  }
  if (!result) {
    return (
      <div className="wb-surface p-8 text-center" role="status">
        <p className="text-sm text-wb-muted">잠시 프로젝트 목록을 불러오지 못했어요.</p>
        <Link href="/projects" className="mt-4 inline-flex rounded-full bg-wb-coral px-5 py-2.5 text-xs font-bold text-white">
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
          className="mt-5 inline-flex rounded-full bg-wb-coral px-6 py-3 text-xs font-bold text-white hover:bg-wb-coral-hover"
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
        {items.map((project) => (
          <HomeProjectCard key={project.id} project={project} />
        ))}
      </div>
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
            <span className="h-1.5 w-1.5 rounded-full bg-wb-coral" aria-hidden="true" />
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
