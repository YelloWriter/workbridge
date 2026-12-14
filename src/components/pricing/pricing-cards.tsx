"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Check,
  ClipboardCheck,
  Code2,
  FileText,
  Layers,
  Palette,
  Receipt,
  Rocket,
  ShieldCheck,
  Sparkles,
  UsersRound,
} from "lucide-react";

type PlanAudience = "personal" | "business";

export function PricingTierCards() {
  const [audience, setAudience] = useState<PlanAudience>("personal");

  return (
    <section className="space-y-8">
      {/* Centered Top Segmented Toggle (개인용 / 비즈니스) */}
      <div className="flex justify-center">
        <div
          role="tablist"
          aria-label="이용 대상 선택"
          className="inline-flex rounded-full border border-wb-line bg-wb-cream p-1.5 shadow-xs"
        >
          <button
            type="button"
            role="tab"
            aria-selected={audience === "personal"}
            onClick={() => setAudience("personal")}
            className={`rounded-full px-6 py-2 text-sm font-bold transition ${
              audience === "personal"
                ? "bg-white text-wb-ink shadow-xs"
                : "text-wb-muted hover:text-wb-ink"
            }`}
          >
            개인용
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={audience === "business"}
            onClick={() => setAudience("business")}
            className={`rounded-full px-6 py-2 text-sm font-bold transition ${
              audience === "business"
                ? "bg-white text-wb-ink shadow-xs"
                : "text-wb-muted hover:text-wb-ink"
            }`}
          >
            비즈니스
          </button>
        </div>
      </div>

      {audience === "personal" ? (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Card 1: 1주 랜딩 팩 */}
          <article className="wb-card flex flex-col justify-between p-7">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-wb-ink">1주 랜딩 팩</span>
                <span className="rounded-full bg-wb-cream px-3 py-1 text-[11px] font-semibold text-wb-muted">
                  7일 · 수요검증
                </span>
              </div>
              <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-wb-ink">
                빠른 시장 반응 테스트
              </h2>
              <p className="mt-2 text-xs leading-5 text-wb-muted">
                아이디어 반응부터 가볍게 확인하고 싶은 1인 창업가에게 딱 맞아요.
              </p>

              <Link
                href="/studio"
                className="mt-6 flex w-full items-center justify-center rounded-full border border-wb-line bg-white px-5 py-3 text-sm font-bold text-wb-ink transition hover:bg-wb-cream"
              >
                이 팩으로 기획서 써보기
              </Link>

              <div className="mt-6 flex items-baseline gap-1.5">
                <span className="text-3xl font-extrabold tracking-tight text-wb-ink">150만원~</span>
                <span className="text-xs text-wb-muted">/ 예상 프로젝트 기준</span>
              </div>

              <ul className="mt-6 space-y-3.5 text-xs text-wb-ink">
                <FeatureRow icon={<Sparkles size={15} />} text="AI 런칭 스튜디오 기획서 · 견적 무료 생성" />
                <FeatureRow icon={<Palette size={15} />} text="브랜드 톤앤매너 + 반응형 랜딩페이지" />
                <FeatureRow icon={<FileText size={15} />} text="사전예약 · 문의 폼 연동 포함" />
                <FeatureRow icon={<ShieldCheck size={15} />} text="에스크로 대금 보호 및 체크포인트 확인" />
                <FeatureRow icon={<Check size={15} />} text="1인 전문 빌더 집중 진행 (수수료 10%)" />
              </ul>
            </div>

            <p className="mt-8 border-t border-wb-line pt-4 text-[11px] leading-5 text-wb-muted">
              기획서 작성과 프로젝트 등록은 무료이며, 실제 계약 완료 시에만 수수료 10%가 적용됩니다.
            </p>
          </article>

          {/* Card 2: 3주 웹 MVP 팩 (Featured Vertical Card with Top Coral Banner) */}
          <article className="relative flex flex-col justify-between overflow-hidden rounded-[26px] border-2 border-wb-coral bg-white shadow-[0_18px_45px_rgba(226,99,82,0.14)]">
            <div className="bg-wb-coral px-5 py-2.5 text-center text-xs font-bold text-white">
              1인 창업가가 가장 많이 선택 · 2-빌더 릴레이 지원
            </div>
            <div className="flex flex-1 flex-col justify-between p-7">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-wb-coral">3주 웹 MVP 팩</span>
                  <span className="rounded-full bg-[#fff4f1] px-3 py-1 text-[11px] font-bold text-wb-coral">
                    21일 · 웹 출시
                  </span>
                </div>
                <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-wb-ink">
                  내 첫 웹 서비스 출시
                </h2>
                <p className="mt-2 text-xs leading-5 text-wb-muted">
                  디자인이 끝나면 개발자가 바로 바통 터치해 3주 안에 실제 서비스를 열어요.
                </p>

                <Link
                  href="/studio"
                  className="mt-6 flex w-full items-center justify-center gap-1.5 rounded-full bg-wb-coral px-5 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-wb-coral-hover"
                >
                  <Sparkles size={15} aria-hidden="true" />
                  3주 웹 MVP 시작하기
                </Link>

                {/* Relay Split Mini Box (matching reference seat box) */}
                <div className="mt-5 rounded-2xl border border-wb-line bg-wb-ivory p-4 space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-wb-ink">1단계 · 디자인 빌더</p>
                      <p className="text-[11px] text-wb-muted">UI/UX 시안 및 Figma 핸드오프</p>
                    </div>
                    <span className="font-extrabold text-wb-coral">예산 30%</span>
                  </div>
                  <div className="h-px bg-wb-line" />
                  <div className="flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-wb-ink">2단계 · 개발 빌더</p>
                      <p className="text-[11px] text-wb-muted">확정 시안 기반 웹 구현·배포</p>
                    </div>
                    <span className="font-extrabold text-wb-ink">예산 70%</span>
                  </div>
                </div>

                <ul className="mt-5 space-y-3 text-xs text-wb-ink">
                  <FeatureRow icon={<Layers size={15} />} text="디자이너 → 창업가 확정 → 개발자 자동 전달" />
                  <FeatureRow icon={<ClipboardCheck size={15} />} text="체크포인트 보드 보고·확인 & AI 런칭 검수" />
                  <FeatureRow icon={<Code2 size={15} />} text="원본 소스코드 · 도메인 100% 창업가 소유" />
                  <FeatureRow icon={<ShieldCheck size={15} />} text="작업 로그 7일 · 최종 파일 30일 안전 백업" />
                </ul>
              </div>

              <p className="mt-8 border-t border-wb-line pt-4 text-[11px] leading-5 text-wb-muted">
                예상 예산 350~600만 원대 · 기능 우선순위(Must/Should/Later)에 따라 자유롭게 조절 가능해요.
              </p>
            </div>
          </article>

          {/* Card 3: 4주 앱 런칭 팩 */}
          <article className="wb-card flex flex-col justify-between p-7">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-wb-ink">4주 앱 런칭 팩</span>
                <span className="rounded-full bg-wb-cream px-3 py-1 text-[11px] font-semibold text-wb-muted">
                  28일 · 모바일 앱
                </span>
              </div>
              <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-wb-ink">
                스토어 출시까지 한 번에
              </h2>
              <p className="mt-2 text-xs leading-5 text-wb-muted">
                모바일 앱 UI 디자인부터 iOS·Android 스토어 심사 등록까지 함께 끝내요.
              </p>

              <Link
                href="/studio"
                className="mt-6 flex w-full items-center justify-center rounded-full border border-wb-line bg-white px-5 py-3 text-sm font-bold text-wb-ink transition hover:bg-wb-cream"
              >
                앱 기획서 만들어 보기
              </Link>

              <div className="mt-6 flex items-baseline gap-1.5">
                <span className="text-3xl font-extrabold tracking-tight text-wb-ink">550만원~</span>
                <span className="text-xs text-wb-muted">/ 예상 프로젝트 기준</span>
              </div>

              <ul className="mt-6 space-y-3.5 text-xs text-wb-ink">
                <FeatureRow icon={<Palette size={15} />} text="모바일 UX 플로우 · 인터랙티브 시안 디자인" />
                <FeatureRow icon={<Rocket size={15} />} text="Flutter / React Native 크로스플랫폼 개발" />
                <FeatureRow icon={<Layers size={15} />} text="디자인 30% → 개발 70% 2-빌더 릴레이" />
                <FeatureRow icon={<ClipboardCheck size={15} />} text="푸시 알림 · 로그인 · 결제 검수 체크리스트" />
                <FeatureRow icon={<ShieldCheck size={15} />} text="에스크로 보호 및 스토어 배포 가이드 포함" />
              </ul>
            </div>

            <p className="mt-8 border-t border-wb-line pt-4 text-[11px] leading-5 text-wb-muted">
              AI 런칭 스튜디오에서 아이디어를 입력하면 기능별 단가와 일정을 바로 확인할 수 있어요.
            </p>
          </article>
        </div>
      ) : (
        /* Business Tab: 2 Tall Vertical Cards Side-by-Side (Reference Layout) */
        <div className="mx-auto grid max-w-4xl gap-6 lg:grid-cols-2">
          {/* Business Card 1: 맞춤 프로젝트 */}
          <article className="wb-card flex flex-col justify-between p-7 sm:p-8">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-wb-ink">맞춤 프로젝트</span>
                <span className="rounded-full bg-wb-cream px-3 py-1 text-[11px] font-semibold text-wb-muted">
                  외주 · 기간제 선택
                </span>
              </div>
              <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-wb-ink">
                유연한 프로젝트 발주
              </h2>
              <p className="mt-2 text-xs leading-5 text-wb-muted">
                기존 서비스 고도화, 특정 기능 추가, 기간제 빌더 투입이 필요한 팀에 적합해요.
              </p>

              <Link
                href="/projects/new"
                className="mt-6 flex w-full items-center justify-center rounded-full border border-wb-line bg-white px-5 py-3 text-sm font-bold text-wb-ink transition hover:bg-wb-cream"
              >
                맞춤 프로젝트 바로 등록
              </Link>

              <div className="mt-6 flex items-baseline gap-1.5">
                <span className="text-3xl font-extrabold tracking-tight text-wb-ink">수수료 10%</span>
                <span className="text-xs text-wb-muted">/ 완료 정산 시에만</span>
              </div>

              <ul className="mt-6 space-y-3.5 text-xs text-wb-ink">
                <FeatureRow icon={<FileText size={15} />} text="외주 단건 · 월 단위 기간제 모두 지원" />
                <FeatureRow icon={<UsersRound size={15} />} text="검증된 디자인 · 개발 · AI 빌더 직접 탐색" />
                <FeatureRow icon={<ClipboardCheck size={15} />} text="전자계약서 자동 생성 및 체크포인트 보드" />
                <FeatureRow icon={<Receipt size={15} />} text="전자 세금계산서 발급 및 정산 내역 관리" />
                <FeatureRow icon={<ShieldCheck size={15} />} text="계약 전 취소 무료 · 결제 후 에스크로 보호" />
              </ul>
            </div>

            <p className="mt-8 border-t border-wb-line pt-4 text-[11px] leading-5 text-wb-muted">
              예산과 일정에 제한 없이 원하는 조건으로 프로젝트를 올리고 지원자를 비교할 수 있습니다.
            </p>
          </article>

          {/* Business Card 2: 성장하는 팀을 위한 릴레이 플랜 (Highlighted) */}
          <article className="relative flex flex-col justify-between overflow-hidden rounded-[26px] border-2 border-wb-coral bg-white shadow-[0_18px_45px_rgba(226,99,82,0.14)]">
            <div className="bg-wb-coral px-5 py-2.5 text-center text-xs font-bold text-white">
              신규 사업 · 사내 MVP 팀을 위한 2-빌더 릴레이 플랜
            </div>
            <div className="flex flex-1 flex-col justify-between p-7 sm:p-8">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-wb-coral">비즈니스 릴레이</span>
                  <span className="rounded-full bg-[#fff4f1] px-3 py-1 text-[11px] font-bold text-wb-coral">
                    팀 · 기업 전용
                  </span>
                </div>
                <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-wb-ink">
                  성장하는 팀을 위한 플랜
                </h2>
                <p className="mt-2 text-xs leading-5 text-wb-muted">
                  기획부터 디자인·개발·검수·세금계산서까지 한 워크스페이스에서 깔끔하게 관리해요.
                </p>

                <Link
                  href="/studio"
                  className="mt-6 flex w-full items-center justify-center gap-1.5 rounded-full bg-wb-coral px-5 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-wb-coral-hover"
                >
                  <Sparkles size={15} aria-hidden="true" />
                  비즈니스 기획서 시작하기
                </Link>

                <div className="mt-5 rounded-2xl border border-wb-line bg-wb-ivory p-4 space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-wb-ink">Standard 릴레이</p>
                      <p className="text-[11px] text-wb-muted">웹 MVP · 관리자 대시보드 3주 출시</p>
                    </div>
                    <span className="font-extrabold text-wb-ink">수수료 10%</span>
                  </div>
                  <div className="h-px bg-wb-line" />
                  <div className="flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-wb-ink">Enterprise 맞춤</p>
                      <p className="text-[11px] text-wb-muted">부분 정산 · 복수 프로젝트 동시 운영</p>
                    </div>
                    <span className="font-extrabold text-wb-coral">별도 협의</span>
                  </div>
                </div>

                <ul className="mt-5 space-y-3 text-xs text-wb-ink">
                  <FeatureRow icon={<Sparkles size={15} />} text="AI PM 코파일럿 제안 승인 및 D-01 결정 이력" />
                  <FeatureRow icon={<FileText size={15} />} text="SSOT 마크다운 기획서 팀 공유 및 다운로드" />
                  <FeatureRow icon={<Layers size={15} />} text="디자인 확정 시 개발 빌더 자동 핸드오프" />
                  <FeatureRow icon={<Receipt size={15} />} text="부분 정산 기록 · 세금계산서 · 환불 관리" />
                  <FeatureRow icon={<ShieldCheck size={15} />} text="완료 후 7일 작업 로그 / 30일 작업물 자동 정리" />
                </ul>
              </div>

              <p className="mt-8 border-t border-wb-line pt-4 text-[11px] leading-5 text-wb-muted">
                기업 도입이나 복수 프로젝트 동시 진행이 필요하시면{" "}
                <Link href="/support" className="font-semibold text-wb-coral underline">고객센터</Link>로 문의해 주세요.
              </p>
            </div>
          </article>
        </div>
      )}
    </section>
  );
}

function FeatureRow({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <li className="flex items-start gap-2.5 leading-5">
      <span className="mt-0.5 shrink-0 text-wb-coral" aria-hidden="true">
        {icon}
      </span>
      <span>{text}</span>
    </li>
  );
}
