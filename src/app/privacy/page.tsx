import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "개인정보처리방침 · WorkBridge",
  description: "WorkBridge 개인정보 수집·이용·보관 및 파기 방침.",
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-5 py-10 sm:py-14 space-y-6">
      <header className="border-b border-wb-line pb-6">
        <p className="inline-flex rounded-full bg-wb-cream px-3 py-1 text-xs font-semibold text-wb-coral">WorkBridge 정책</p>
        <h1 className="mt-3 text-2xl font-bold text-wb-ink sm:text-3xl">개인정보처리방침</h1>
        <p className="mt-2 text-xs text-wb-muted">시행일: 2026년 12월 1일</p>
      </header>

      <div className="space-y-4">
        <Section title="1. 수집하는 개인정보 항목">
          회원가입 및 서비스 이용 과정에서 이메일, 이름, 역할(창업가/빌더), 프로필 정보(분야, 기술 스택, 경력, 회사명), 계약 및 정산 기록이 수집됩니다.
        </Section>
        <Section title="2. 개인정보의 이용 목적">
          회원 식별, AI 기획서 저장, 프로젝트 매칭 및 알림 발송, 전자계약서 발급, 에스크로 결제·환불·정산 처리 및 고객 문의 응대에만 사용합니다.
        </Section>
        <Section title="3. 보관 및 자동 파기 정책">
          체크포인트 보드에 업로드된 보고 이미지와 작업 로그는 프로젝트 완료 후 7일, 최종 작업물은 완료 후 30일이 지나면 자동 파기됩니다. 회원 탈퇴 시 관계 법령상 보존 의무가 있는 거래 기록을 제외한 개인정보는 지체 없이 파기합니다.
        </Section>
        <Section title="4. 이용자의 권리">
          회원은 언제든지 내 프로필 및 계정 설정 화면에서 본인의 정보를 열람·수정하거나 회원 탈퇴를 요청할 수 있습니다.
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
