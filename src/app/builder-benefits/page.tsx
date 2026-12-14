import type { Metadata } from "next";
import Link from "next/link";
import {
  Award,
  CheckCircle2,
  ClipboardCheck,
  Coins,
  FileCheck2,
  Gift,
  Layers,
  Rocket,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";

export const metadata: Metadata = {
  title: "빌더 혜택 · WorkBridge",
  description:
    "AI 기획서 기반 명확한 스펙, 착수 전 100% 에스크로 보호, 듀오 릴레이 자동 일감 연결, 등급별 수수료 페이백까지 스타트업 빌더 전용 혜택을 확인하세요.",
};

const CORE_PERKS = [
  {
    num: "01",
    title: "스펙이 정리된 프로젝트만 지원",
    desc: "AI 런칭 스튜디오로 기능 우선순위(Must/Should/Later)와 예상 예산이 정리된 프로젝트라 끝없는 견적 수정과 소통 낭비가 없어요.",
    icon: FileCheck2,
    tint: "bg-[#fff4f1] text-wb-coral",
  },
  {
    num: "02",
    title: "착수 전 100% 에스크로 대금 보호",
    desc: "전자계약 체결 후 창업가가 대금을 먼저 예치해야 작업이 시작돼요. 대금 미지급이나 잠수 걱정 없이 온전히 작업에만 집중하세요.",
    icon: ShieldCheck,
    tint: "bg-[#eef7f1] text-[#2f7d4e]",
  },
  {
    num: "03",
    title: "듀오 릴레이로 꾸준한 일감 연결",
    desc: "디자인 30% 확정 후 개발 70%로 자연스럽게 이어지는 듀오 릴레이 구조 덕분에 내 전문 분야에만 집중해 더 빠르게 수익을 만들어요.",
    icon: Layers,
    tint: "bg-[#fef8eb] text-[#b87918]",
  },
  {
    num: "04",
    title: "체크포인트 보드 방향 확정 기록",
    desc: "단계별 보고와 창업가의 확정 버튼이 타임라인으로 남아, 작업 중 무리한 범위 추가나 애매한 수정 분쟁을 깔끔하게 방지해요.",
    icon: ClipboardCheck,
    tint: "bg-[#eef2ff] text-[#4355c4]",
  },
  {
    num: "05",
    title: "투명한 10% 수수료 · 빠른 정산",
    desc: "납품 승인 즉시 수수료 10%를 제외한 90%가 정산돼요. 부분 정산 기록과 세금계산서 발급까지 워크스페이스 안에서 한 번에 끝나요.",
    icon: Coins,
    tint: "bg-[#fff4f1] text-wb-coral",
  },
  {
    num: "06",
    title: "포트폴리오 배지 · 상단 우선 추천",
    desc: "완료 프로젝트와 실제 별점이 쌓일수록 빌더 등급이 올라가고, 빌더 찾기 상단 노출과 창업가 직접 지원 요청이 크게 늘어나요.",
    icon: TrendingUp,
    tint: "bg-[#eef7f1] text-[#2f7d4e]",
  },
] as const;

const GRADE_TIERS = [
  {
    grade: "활동 빌더",
    condition: "완료 1건 이상 · 리뷰 1건+",
    accent: "border-wb-line bg-white",
    badge: "bg-wb-cream text-wb-ink",
    perks: [
      "프로필 '활동 빌더' 인증 배지 노출",
      "체크포인트 보드 · 전자계약 무료 이용",
      "지원 요청 알림 실시간 수신",
    ],
  },
  {
    grade: "우수 빌더",
    condition: "완료 3건 이상 · 평균 4.0★+",
    accent: "border-[#f3c4b9] bg-[#fffaf8]",
    badge: "bg-[#fff4f1] text-wb-coral",
    perks: [
      "빌더 찾기 목록 상단 우선 추천",
      "듀오 릴레이 파트너 우선 매칭",
      "시즌별 정산 수수료 2% 페이백 쿠폰",
    ],
  },
  {
    grade: "최우수 빌더",
    condition: "완료 5건 이상 · 평균 4.5★+",
    accent: "border-2 border-wb-coral bg-white shadow-[0_18px_42px_rgba(226,99,82,0.14)]",
    badge: "bg-wb-coral text-white",
    featured: true,
    perks: [
      "메인 · 빌더 찾기 최상단 스페셜 하이라이트",
      "정산 수수료 20% 상시 감면 (실질 8%)",
      "기업용 비즈니스 릴레이 프로젝트 우선 초대",
      "전담 세무·계약서 템플릿 팩 무료 제공",
    ],
  },
] as const;

const EXTRA_SUPPORTS = [
  "포트폴리오·학력·자격·수상 이력 전용 쇼케이스 무료 제공",
  "완료 후 7일 작업 로그 · 30일 산출물 백업으로 안전한 이력 보관",
  "합의 결렬·모집 마감 시 투명한 자동 안내 및 미결제 계약 보호",
  "AI 기획서 기반 적정 예산 산정으로 터무니없는 저가 단가 방지",
];

export default function BuilderBenefitsPage() {
  return (
    <main className="mx-auto w-full max-w-6xl space-y-14 px-5 py-10 sm:py-16">
      {/* Festive & Young Hero Header */}
      <header className="relative overflow-hidden rounded-[32px] border border-wb-line bg-gradient-to-br from-[#233127] via-wb-forest to-[#2f2321] px-7 py-10 text-white shadow-[0_20px_50px_rgba(35,49,39,0.2)] sm:px-12 sm:py-14">
        <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-wb-coral/25 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-12 left-1/4 h-44 w-44 rounded-full bg-[#f6c967]/15 blur-3xl" />

        <div className="relative max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-bold text-[#f6c967] backdrop-blur-md">
            <Sparkles size={13} aria-hidden="true" />
            WorkBridge · 빌더 전용 혜택
          </span>
          <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
            좋은 빌더가 오래 남는 곳,
            <br />
            작업에만 집중할 수 있게 챙겨드려요.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-white/80 sm:text-base">
            정리된 AI 기획서, 착수 전 100% 에스크로 대금 보호, 듀오 릴레이 자동 일감 연결, 등급별 수수료 페이백까지. 스타트업 빌더를 위한 모든 혜택을 누려 보세요.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/me/profile"
              className="wb-btn-primary px-6 py-3.5 text-sm"
            >
              <Rocket size={15} aria-hidden="true" />
              빌더 프로필 등록하고 혜택 받기
            </Link>
            <Link
              href="/projects"
              className="wb-btn-pop inline-flex items-center justify-center rounded-full border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-bold text-white hover:bg-white/20"
            >
              모집 중인 프로젝트 보기
            </Link>
          </div>
        </div>
      </header>

      {/* Launch / Holiday Season Special Builder Bonus Banner */}
      <section
        data-wb-reveal
        className="flex flex-col items-start justify-between gap-5 rounded-[26px] border-2 border-[#f3c4b9] bg-gradient-to-r from-[#fff5f2] via-[#fffaf5] to-[#fef6e7] p-6 sm:flex-row sm:items-center sm:p-8"
      >
        <div className="flex items-start gap-4">
          <span className="wb-animate-float inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-wb-coral text-white shadow-sm">
            <Gift size={22} aria-hidden="true" />
          </span>
          <div>
            <span className="inline-flex rounded-full bg-wb-coral px-2.5 py-0.5 text-[10px] font-extrabold text-white">
              🎄 홀리데이 · 첫 완료 스페셜 보너스
            </span>
            <h2 className="mt-2 text-lg font-extrabold tracking-tight text-wb-ink sm:text-xl">
              첫 프로젝트를 완료한 빌더에게 정산 수수료 50% 페이백!
            </h2>
            <p className="mt-1 text-xs leading-5 text-wb-muted sm:text-sm">
              기본 수수료 10% 중 절반(5%)을 첫 완료 축하 보너스로 돌려드리고, 2주간 빌더 찾기 상단 추천 배지를 함께 드려요.
            </p>
          </div>
        </div>
        <Link
          href="/projects"
          className="wb-btn-dark shrink-0 px-6 py-3 text-xs"
        >
          첫 일감 찾으러 가기
        </Link>
      </section>

      {/* 6 Core Builder Perks Bento Grid */}
      <section data-wb-reveal className="space-y-6">
        <div className="text-center">
          <p className="text-xs font-bold text-wb-coral">WHY WORKBRIDGE FOR BUILDERS</p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-wb-ink sm:text-3xl">
            빌더가 WorkBridge를 선택하는 6가지 이유
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {CORE_PERKS.map((perk) => {
            const Icon = perk.icon;
            return (
              <article key={perk.num} className="wb-card-interactive group p-6 sm:p-7">
                <div className="flex items-center justify-between">
                  <span
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6 ${perk.tint}`}
                  >
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <span className="rounded-full bg-wb-cream px-2.5 py-0.5 text-[11px] font-extrabold text-wb-muted">
                    BENEFIT {perk.num}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-extrabold tracking-tight text-wb-ink">{perk.title}</h3>
                <p className="mt-2.5 text-xs leading-6 text-wb-muted sm:text-sm">{perk.desc}</p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Builder Grade & Reward Tiers */}
      <section data-wb-reveal className="space-y-6">
        <div className="text-center">
          <p className="text-xs font-bold text-wb-coral">BUILDER TIER REWARDS</p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-wb-ink sm:text-3xl">
            함께할수록 커지는 빌더 등급 혜택
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-wb-muted">
            완료 프로젝트와 실제 창업가 리뷰가 쌓일수록 수수료 할인과 우선 매칭 혜택이 자동으로 열려요.
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          {GRADE_TIERS.map((tier) => (
            <article
              key={tier.grade}
              className={`flex flex-col justify-between overflow-hidden rounded-[26px] border ${tier.accent}`}
            >
              {"featured" in tier && tier.featured ? (
                <div className="bg-wb-coral px-4 py-2 text-center text-xs font-bold text-white">
                  최고 등급 · 상시 수수료 20% 감면
                </div>
              ) : (
                <div className="h-2 bg-wb-cream" />
              )}
              <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold ${tier.badge}`}>
                      <Award size={13} aria-hidden="true" />
                      {tier.grade}
                    </span>
                    <span className="text-[11px] font-semibold text-wb-muted">{tier.condition}</span>
                  </div>

                  <ul className="mt-6 space-y-3 text-xs text-wb-ink sm:text-sm">
                    {tier.perks.map((p) => (
                      <li key={p} className="flex items-start gap-2 leading-5">
                        <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-wb-coral" aria-hidden="true" />
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href="/me/profile"
                  className={`wb-btn-pop mt-7 flex w-full items-center justify-center rounded-full py-2.5 text-xs font-bold ${
                    "featured" in tier && tier.featured
                      ? "bg-wb-coral text-white hover:bg-wb-coral-hover"
                      : "border border-wb-line bg-white text-wb-ink hover:bg-wb-cream"
                  }`}
                >
                  내 빌더 등급 확인하기
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Extra Builder Safety & Convenience Checklist */}
      <section data-wb-reveal className="wb-surface p-7 sm:p-10">
        <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr] lg:items-center">
          <div>
            <p className="text-xs font-bold text-wb-coral">ALL-IN-ONE BUILDER SUPPORT</p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-wb-ink">
              영업·정산 부담은 줄이고,
              <br />
              실력에만 집중하세요.
            </h2>
            <p className="mt-3 text-sm leading-6 text-wb-muted">
              1인 디자이너·개발자·AI 엔지니어가 안정적으로 프로젝트를 이어갈 수 있도록 기본 안전장치를 모두 무료로 제공합니다.
            </p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {EXTRA_SUPPORTS.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 rounded-2xl border border-wb-line bg-white p-4 text-xs font-medium leading-5 text-wb-ink"
              >
                <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-wb-coral" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
