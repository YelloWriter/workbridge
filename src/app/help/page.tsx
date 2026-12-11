import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "이용방법 · WorkBridge",
  description: "1인 창업가와 스타트업 빌더가 AI 런칭 스튜디오부터 체크포인트 보드·정산까지 이용하는 방법.",
};

const FOUNDER_STEPS = [
  { num: "01", title: "AI 런칭 스튜디오로 1분 기획", body: "한 줄 아이디어, 4문항 질문지, 기존 메모 중 편한 방식으로 입력하면 PRD·기능명세·유저플로우·와이어프레임·견적 근거가 자동 완성돼요." },
  { num: "02", title: "런칭 팩 & 2-빌더 릴레이 발주", body: "단일 빌더 또는 디자이너(30%) → 개발자(70%) 2-빌더 릴레이로 프로젝트를 열고, 지원한 빌더와 금액·일정을 합의해요." },
  { num: "03", title: "체크포인트 보드에서 보고 확인", body: "메신저 대신 사이트 안 체크포인트 보드에서 진행 보고를 보고 버튼 한 번으로 방향을 확정해요. 디자인 확정 시 개발자에게 자동 전달돼요." },
  { num: "04", title: "AI 런칭 검수 후 안전 정산", body: "코드를 몰라도 체크리스트로 화면·기능·원본 파일 전달을 확인한 뒤 완료 승인해요. 작업 로그는 7일, 작업물은 30일 이내 백업할 수 있어요." },
];

const BUILDER_STEPS = [
  { num: "01", title: "빌더 프로필 & 스택 등록", body: "전문 분야(디자인·웹/앱 개발·AI 등), 핵심 기술 스택, 경력과 소개를 등록하면 창업가에게 노출돼요." },
  { num: "02", title: "명확한 스펙의 프로젝트 지원", body: "AI 기획서로 기능 범위(Must/Should/Later)와 예외 조건까지 정리된 프로젝트에 예상 금액과 기간을 제안해요." },
  { num: "03", title: "전자계약 & 에스크로 착수", body: "합의 금액에 동의하고 전자계약에 서명한 뒤, 에스크로 결제가 확인되면 안심하고 작업을 시작해요." },
  { num: "04", title: "체크포인트 보고 & 확정 정산", body: "단계별 보고를 올려 창업가의 방향 확정을 기록으로 남기고, 최종 작업물 납품 승인 후 수수료 10%를 제외한 금액이 정산돼요." },
];

export default function HelpPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-10 sm:py-14 space-y-12">
      <header className="rounded-3xl border border-wb-line bg-wb-cream px-6 py-8 sm:px-10 sm:py-10">
        <p className="inline-flex rounded-full border border-wb-line bg-white px-3 py-1 text-xs font-semibold text-wb-coral">
          WorkBridge · 이용방법
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-wb-ink sm:text-4xl">
          아이디어에서 출시까지, 4단계로 끝나요.
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-wb-muted sm:text-base">
          개발 지식이 없는 창업가도, 요구사항이 명확한 일감을 찾는 빌더도 한 흐름 안에서 안전하게 협업할 수 있도록 설계했습니다.
        </p>
        <div className="mt-6 flex flex-wrap gap-2.5">
          <Link href="/studio" className="inline-flex items-center gap-1.5 rounded-full bg-wb-coral px-5 py-2.5 text-sm font-semibold text-white hover:bg-wb-coral-hover">
            AI 런칭 스튜디오 시작하기 <ArrowRight size={15} aria-hidden="true" />
          </Link>
          <Link href="/projects" className="inline-flex items-center rounded-full border border-wb-line bg-white px-5 py-2.5 text-sm font-semibold text-wb-ink hover:bg-wb-cream">
            모집 중인 프로젝트 보기
          </Link>
        </div>
      </header>

      <section className="space-y-4">
        <h2 className="text-xl font-bold text-wb-ink">창업가 이용 순서</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FOUNDER_STEPS.map((s) => (
            <article key={s.num} className="wb-card p-6">
              <span className="inline-flex rounded-full bg-[#fff4f1] px-2.5 py-0.5 text-xs font-bold text-wb-coral">
                STEP {s.num}
              </span>
              <h3 className="mt-3 text-base font-bold text-wb-ink">{s.title}</h3>
              <p className="mt-2 text-xs leading-6 text-wb-muted">{s.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-bold text-wb-ink">빌더 이용 순서</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {BUILDER_STEPS.map((s) => (
            <article key={s.num} className="wb-card p-6">
              <span className="inline-flex rounded-full bg-wb-cream px-2.5 py-0.5 text-xs font-bold text-wb-ink">
                STEP {s.num}
              </span>
              <h3 className="mt-3 text-base font-bold text-wb-ink">{s.title}</h3>
              <p className="mt-2 text-xs leading-6 text-wb-muted">{s.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="wb-surface flex flex-wrap items-center justify-between gap-4 p-6 sm:p-8">
        <div>
          <h2 className="text-lg font-bold text-wb-ink">더 궁금한 점이 있으신가요?</h2>
          <p className="mt-1 text-sm text-wb-muted">수수료·정산 기준은 요금표에서, 개별 문의는 고객센터에서 바로 확인하실 수 있어요.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/pricing" className="rounded-full border border-wb-line bg-white px-4 py-2 text-xs font-semibold text-wb-ink hover:bg-wb-cream">요금표 보기</Link>
          <Link href="/support" className="rounded-full bg-wb-forest px-5 py-2 text-xs font-semibold text-white hover:bg-[#1e231f]">고객센터 문의</Link>
        </div>
      </section>
    </main>
  );
}
