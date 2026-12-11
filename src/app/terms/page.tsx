import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "이용약관 · WorkBridge",
  description: "WorkBridge 서비스 이용약관 및 거래·보관 정책 안내.",
};

export default function TermsPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-5 py-10 sm:py-14 space-y-6">
      <header className="border-b border-wb-line pb-6">
        <p className="inline-flex rounded-full bg-wb-cream px-3 py-1 text-xs font-semibold text-wb-coral">WorkBridge 정책</p>
        <h1 className="mt-3 text-2xl font-bold text-wb-ink sm:text-3xl">서비스 이용약관</h1>
        <p className="mt-2 text-xs text-wb-muted">시행일: 2026년 12월 1일</p>
      </header>

      <div className="space-y-4">
        <Section title="제1조 (목적)">
          WorkBridge(이하 &ldquo;플랫폼&rdquo;)는 1인 창업가와 스타트업 전문 빌더(디자이너·개발자)가 AI 기획서 설계, 프로젝트 매칭, 전자계약, 체크포인트 보드 및 에스크로 정산을 안전하게 이용할 수 있도록 중개 서비스를 제공합니다.
        </Section>
        <Section title="제2조 (계약 체결 및 거래 취소)">
          프로젝트 계약은 창업가와 빌더 양측의 금액 합의 및 전자서명이 완료된 시점에 성립합니다. 계약 체결 이전에는 자유롭게 모집을 마감하거나 거래를 취소할 수 있으며, 결제 완료 이후에는 정상 납품 승인 또는 환불 절차를 통해 종료합니다.
        </Section>
        <Section title="제3조 (수수료 및 정산)">
          회원가입, AI 기획서 생성, 프로젝트 등록 및 지원은 무료입니다. 계약 완료 승인 후 정산 시 계약 금액의 10%가 플랫폼 이용 수수료로 공제되며, 나머지 90%가 빌더에게 정산됩니다.
        </Section>
        <Section title="제4조 (작업 로그 및 작업물 보관 기간)">
          서버 보안과 개인정보 최소 보관을 위해 프로젝트 완료일로부터 <strong>작업 로그 및 보고 첨부 이미지는 7일</strong>, <strong>최종 작업물은 30일</strong> 이내에 다운로드할 수 있으며, 보관 기한이 경과하면 서버에서 자동 삭제됩니다.
        </Section>
      </div>
    </main>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="wb-card p-6">
      <h2 className="text-base font-bold text-wb-ink">{title}</h2>
      <p className="mt-2 text-sm leading-7 text-wb-muted">{children}</p>
    </section>
  );
}
