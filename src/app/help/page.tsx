import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "이용방법 · WorkBridge" };

const CLIENT_STEPS = [
  { title: "가입하고 의뢰인을 고릅니다", body: "이메일로 가입한 뒤 역할 화면에서 의뢰인을 고릅니다. 이름은 프로필에 적습니다." },
  { title: "프로젝트를 등록합니다", body: "제목, 설명, 분야, 예산, 모집 기간을 적습니다. 모집 중일 때만 목록에 상세히 보입니다." },
  { title: "지원자 한 명을 고릅니다", body: "지원서를 읽고 한 명을 수락하면 나머지는 자동으로 거절되고, 프로젝트는 계약 대기가 됩니다." },
  { title: "계약하고 결제를 맡깁니다", body: "금액을 맞춘 뒤 서명합니다. 결제는 일이 끝날 때까지 보관되고, 끝나면 수수료 10%를 뺀 금액이 정산됩니다." },
];

const FREELANCER_STEPS = [
  { title: "가입하고 프리랜서를 고릅니다", body: "역할 화면에서 프리랜서를 고르고, 분야와 기술을 프로필에 적습니다." },
  { title: "프로젝트를 찾아 지원합니다", body: "목록에서 모집 중인 글을 고르고, 제안 금액과 기간, 소개 글을 보냅니다. 이름은 미리 채워 두어야 합니다." },
  { title: "수락되면 계약서에 서명합니다", body: "금액에 동의하고 서명하면 일이 시작됩니다. 진행 상황은 내 계약에서 봅니다." },
  { title: "작업 완료를 보고하고 리뷰를 남깁니다", body: "작업을 마치면 작업 완료를 보고합니다. 의뢰인이 완료 승인을 하면 서로 리뷰를 쓸 수 있습니다." },
];

export default function HelpPage() {
  return (
    <main className="wb-page py-14">
      <p className="text-sm font-medium text-wb-accent">이용방법</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-wb-ink">사이트를 쓰는 순서</h1>
      <p className="mt-3 max-w-2xl text-base leading-7 text-wb-muted">
        의뢰인은 일을 올리고, 프리랜서는 지원합니다. 고른 뒤에는 계약과 결제로 이어집니다.
      </p>
      <div className="mt-10 grid gap-10 lg:grid-cols-2">
        <StepList title="의뢰인" steps={CLIENT_STEPS} />
        <StepList title="프리랜서" steps={FREELANCER_STEPS} />
      </div>
      <p className="mt-10 text-sm text-wb-muted">
        요금은 <Link className="underline" href="/pricing">요금표</Link>에 있고, 궁금한 점은{" "}
        <Link className="underline" href="/support">고객센터</Link>에 남기면 됩니다.
      </p>
    </main>
  );
}

function StepList({ title, steps }: { title: string; steps: { title: string; body: string }[] }) {
  return (
    <section>
      <h2 className="text-xl font-semibold text-wb-ink">{title}</h2>
      <ol className="mt-4 space-y-4">
        {steps.map((step, index) => (
          <li key={step.title} className="rounded-2xl border border-wb-line p-4">
            <p className="text-xs font-medium text-wb-accent">{index + 1}</p>
            <h3 className="mt-1 font-medium text-wb-ink">{step.title}</h3>
            <p className="mt-1 text-sm leading-6 text-wb-muted">{step.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
