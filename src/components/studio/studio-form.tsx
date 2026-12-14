"use client";

import { useActionState, useState, type ChangeEvent, type ReactNode } from "react";
import {
  Sparkles,
  ArrowRight,
  Shuffle,
  FileUp,
  ListChecks,
  MessageSquare,
  Check,
  Palette,
  FileText,
  ShieldCheck,
  Layers,
  ClipboardCheck,
  Code2,
  Rocket,
  UsersRound,
  Receipt,
} from "lucide-react";
import { generateBlueprintAction, type StudioActionState } from "@/app/studio/actions";
import { LAUNCH_PACKS, type LaunchPack } from "./blueprint-schema";
import { DeviceMockupPreview } from "./device-mockup-preview";

type InputMode = "idea" | "questionnaire" | "file";

const TOPIC_POOL = [
  "반려견 산책 매칭 및 실시간 위치 공유 앱을 만들고 싶어요",
  "동네 미용실 예약·노쇼 방지 웹 서비스 만들고 싶어요",
  "1인 클래스 결제·수강생 출석 관리 페이지 만들고 싶어요",
  "소규모 카페 단골 스탬프·신메뉴 알림 모바일 웹 만들고 싶어요",
  "시니어 복약 알림·가족 안부 확인 앱을 만들고 싶어요",
  "프리랜서용 견적서·전자계약·정산 자동화 웹 SaaS 만들고 싶어요",
  "동네 테니스·러닝 모임 번개 매칭 앱 만들고 싶어요",
  "개인 PT 트레이너 식단·운동 루틴 피드백 앱 만들고 싶어요",
];

const DEVICE_OPTIONS = [
  { id: "모바일·PC 반응형 웹", label: "모바일·PC 반응형 웹" },
  { id: "iOS/Android 모바일 앱", label: "iOS/Android 모바일 앱" },
  { id: "반응형 웹 + 관리자 대시보드", label: "반응형 웹 + 관리자" },
];

export function StudioForm({ initialIdea = "" }: { initialIdea?: string }) {
  const [state, action, pending] = useActionState<StudioActionState, FormData>(
    generateBlueprintAction,
    {}
  );
  const [mode, setMode] = useState<InputMode>("idea");
  const [idea, setIdea] = useState(initialIdea);
  const [qTarget, setQTarget] = useState("");
  const [qProblem, setQProblem] = useState("");
  const [qCore, setQCore] = useState("");
  const [qGoal, setQGoal] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [pack, setPack] = useState<LaunchPack>("web_mvp_3w");
  const [packTab, setPackTab] = useState<"personal" | "business">("personal");
  const [businessPlan, setBusinessPlan] = useState<"custom" | "relay">("relay");
  const [deviceEnv, setDeviceEnv] = useState(DEVICE_OPTIONS[0].id);
  const [topicIdx, setTopicIdx] = useState(0);

  function suggestRandomTopic() {
    const nextIdx = (topicIdx + 1) % TOPIC_POOL.length;
    setTopicIdx(nextIdx);
    setMode("idea");
    setIdea(TOPIC_POOL[nextIdx]);
  }

  function applyQuestionnaire() {
    const parts = [
      qTarget.trim() ? `타겟: ${qTarget.trim()}` : "",
      qProblem.trim() ? `해결할 문제: ${qProblem.trim()}` : "",
      qCore.trim() ? `핵심 기능: ${qCore.trim()}` : "",
      qGoal.trim() ? `목표/수익: ${qGoal.trim()}` : "",
    ].filter(Boolean);
    if (parts.length > 0) {
      setIdea(parts.join(" / ").slice(0, 500));
    }
  }

  async function handleFileSelect(e: ChangeEvent<HTMLInputElement>) {
    setFileError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 100 * 1024) {
      setFileError("메모·기획 파일은 100KB 이하의 .txt, .md, .csv 파일만 지원해요.");
      return;
    }
    const text = (await file.text()).replace(/\s+/g, " ").trim();
    if (text.length < 5) {
      setFileError("파일 내용이 너무 짧습니다.");
      return;
    }
    setFileName(file.name);
    setIdea(text.slice(0, 500));
  }

  const composedIdea =
    mode === "questionnaire" && !idea.trim()
      ? [qTarget, qProblem, qCore, qGoal].filter((v) => v.trim()).join(" / ").slice(0, 500)
      : idea;

  return (
    <form action={action} className="wb-card space-y-6 p-6 sm:p-8">
      {/* Start Input 3-Mode Composer (Unified Cream Segmented Pill Tab) */}
      <div className="space-y-4">
        <div className="space-y-3 text-center">
          <p className="text-base font-extrabold tracking-tight text-wb-ink sm:text-lg">
            편한 방식으로 아이디어를 들려주세요
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <div
              role="tablist"
              aria-label="아이디어 입력 방식 선택"
              className="inline-flex flex-wrap justify-center rounded-full border border-wb-line bg-wb-cream p-1.5 shadow-xs"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === "idea"}
                onClick={() => setMode("idea")}
                className={`inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-sm font-bold transition ${
                  mode === "idea"
                    ? "bg-white text-wb-ink shadow-xs"
                    : "text-wb-muted hover:text-wb-ink"
                }`}
              >
                <MessageSquare size={14} aria-hidden="true" /> 편하게 한 줄 쓰기
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "questionnaire"}
                onClick={() => setMode("questionnaire")}
                className={`inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-sm font-bold transition ${
                  mode === "questionnaire"
                    ? "bg-white text-wb-ink shadow-xs"
                    : "text-wb-muted hover:text-wb-ink"
                }`}
              >
                <ListChecks size={14} aria-hidden="true" /> 질문 4개로 답하기
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "file"}
                onClick={() => setMode("file")}
                className={`inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-sm font-bold transition ${
                  mode === "file"
                    ? "bg-white text-wb-ink shadow-xs"
                    : "text-wb-muted hover:text-wb-ink"
                }`}
              >
                <FileUp size={14} aria-hidden="true" /> 적어둔 메모 올리기
              </button>
            </div>
          </div>
        </div>

        {mode === "idea" && (
          <div className="mt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="studio-idea" className="block text-sm font-bold text-wb-ink">
                만들고 싶은 서비스를 한 줄로 적어 주세요
              </label>
              <button
                type="button"
                onClick={suggestRandomTopic}
                className="wb-btn-pop inline-flex items-center gap-1.5 rounded-full border border-[#f3c4b9] bg-[#fff4f1] px-3.5 py-1.5 text-xs font-bold text-wb-coral hover:bg-[#fde8e3]"
              >
                <Shuffle size={12} aria-hidden="true" />
                아이디어 예시 하나 볼까요?
              </button>
            </div>
            <textarea
              id="studio-idea"
              name="idea"
              required
              minLength={5}
              maxLength={500}
              rows={3}
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
              placeholder='예: "동네 카페 예약·대기 알림 앱을 만들고 싶어요"'
              className="mt-2.5 w-full rounded-2xl border border-wb-line bg-wb-ivory p-4 text-sm leading-6 text-wb-ink placeholder:text-wb-muted/80 transition focus:border-wb-coral focus:bg-white focus:outline-2 focus:outline-wb-coral/20"
            />
            <div className="mt-3 flex flex-wrap gap-2">
              {TOPIC_POOL.slice(0, 3).map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => setIdea(sample)}
                  className="wb-chip-lift rounded-full border border-wb-line bg-wb-cream/80 px-3.5 py-1.5 text-xs font-medium text-wb-ink hover:border-wb-coral/60 hover:bg-[#fff4f1] hover:text-wb-coral"
                >
                  {sample}
                </button>
              ))}
            </div>
          </div>
        )}

        {mode === "questionnaire" && (
          <div className="mt-4 space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <input type="hidden" name="idea" value={composedIdea} />
            <p className="text-xs text-slate-600">
              아이디어가 막막할 때는 아래 4가지만 짧게 답해 보세요. AI가 기획서 입력으로 자동 정리해 드려요.
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-xs font-semibold text-slate-800">
                ① 누가 쓰는 서비스인가요?
                <input
                  type="text"
                  value={qTarget}
                  onChange={(e) => { setQTarget(e.target.value); setIdea(""); }}
                  onBlur={applyQuestionnaire}
                  placeholder="예: 1인 미용실 원장님과 단골 고객"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal"
                />
              </label>
              <label className="block text-xs font-semibold text-slate-800">
                ② 어떤 불편을 해결하나요?
                <input
                  type="text"
                  value={qProblem}
                  onChange={(e) => { setQProblem(e.target.value); setIdea(""); }}
                  onBlur={applyQuestionnaire}
                  placeholder="예: 전화 예약 누락과 당일 노쇼 손실"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal"
                />
              </label>
              <label className="block text-xs font-semibold text-slate-800">
                ③ 꼭 필요한 핵심 기능 1~2개
                <input
                  type="text"
                  value={qCore}
                  onChange={(e) => { setQCore(e.target.value); setIdea(""); }}
                  onBlur={applyQuestionnaire}
                  placeholder="예: 예약금 선결제, 알림톡 자동 발송"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal"
                />
              </label>
              <label className="block text-xs font-semibold text-slate-800">
                ④ 첫 버전 목표 / 수익 방식
                <input
                  type="text"
                  value={qGoal}
                  onChange={(e) => { setQGoal(e.target.value); setIdea(""); }}
                  onBlur={applyQuestionnaire}
                  placeholder="예: 3주 내 동네 매장 10곳 파일럿 테스트"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal"
                />
              </label>
            </div>
            {composedIdea && (
              <p className="rounded-lg bg-white px-3 py-2 text-xs text-slate-700 border border-slate-200">
                <strong>자동 정리된 입력:</strong> {composedIdea}
              </p>
            )}
          </div>
        )}

        {mode === "file" && (
          <div className="mt-4 space-y-3">
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center hover:border-teal-700 hover:bg-teal-50/40">
              <FileUp size={20} className="text-teal-800" aria-hidden="true" />
              <span className="mt-2 text-sm font-semibold text-slate-800">
                기존 메모 · ChatGPT 대화 · 기획 파일 불러오기 (.md, .txt, .csv)
              </span>
              <span className="mt-1 text-xs text-slate-500">
                최대 100KB · 파일 핵심 내용을 읽어 아래 입력창에 자동으로 채워드려요.
              </span>
              <input
                type="file"
                accept=".md,.txt,.csv,text/plain,text/markdown"
                onChange={(e) => void handleFileSelect(e)}
                className="sr-only"
              />
            </label>
            {fileName && (
              <p className="text-xs font-medium text-teal-800">불러온 파일: {fileName}</p>
            )}
            {fileError && <p className="text-xs text-red-700">{fileError}</p>}
            <textarea
              name="idea"
              required
              minLength={5}
              maxLength={500}
              rows={3}
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
              placeholder="파일을 올리면 내용이 여기에 채워지며, 직접 다듬을 수도 있어요."
              className="w-full rounded-xl border border-slate-300 bg-white p-3.5 text-sm leading-6 text-slate-900 focus:outline-2 focus:outline-teal-700"
            />
          </div>
        )}
      </div>

      <fieldset>
        <legend className="text-sm font-bold text-wb-ink">대상 기기 · 실행 환경</legend>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {DEVICE_OPTIONS.map((opt) => {
            const active = deviceEnv === opt.id;
            return (
              <label
                key={opt.id}
                className={`wb-btn-pop cursor-pointer rounded-full border px-4 py-2 text-xs font-bold ${
                  active
                    ? "border-wb-coral bg-wb-coral text-white shadow-xs"
                    : "border-wb-line bg-white text-wb-ink hover:border-wb-coral/50 hover:bg-wb-cream"
                }`}
              >
                <input
                  type="radio"
                  name="device_env"
                  value={opt.id}
                  checked={active}
                  onChange={() => setDeviceEnv(opt.id)}
                  className="sr-only"
                />
                {opt.label}
              </label>
            );
          })}
        </div>
        <DeviceMockupPreview deviceEnv={deviceEnv} />
      </fieldset>

      <fieldset className="space-y-6 pt-2">
        <div className="space-y-4 text-center">
          <legend className="mx-auto text-base font-extrabold tracking-tight text-wb-ink sm:text-lg">
            목적에 맞는 런칭 팩을 고르세요
          </legend>
          <div className="flex justify-center">
            <div
              role="tablist"
              aria-label="런칭 팩 이용 대상 선택"
              className="inline-flex rounded-full border border-wb-line bg-wb-cream p-1.5 shadow-xs"
            >
              <button
                type="button"
                role="tab"
                aria-selected={packTab === "personal"}
                onClick={() => {
                  setPackTab("personal");
                  if (pack === "custom") setPack("web_mvp_3w");
                }}
                className={`rounded-full px-6 py-2 text-sm font-bold transition ${
                  packTab === "personal"
                    ? "bg-white text-wb-ink shadow-xs"
                    : "text-wb-muted hover:text-wb-ink"
                }`}
              >
                개인용
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={packTab === "business"}
                onClick={() => {
                  setPackTab("business");
                  setPack(businessPlan === "custom" ? "custom" : "web_mvp_3w");
                }}
                className={`rounded-full px-6 py-2 text-sm font-bold transition ${
                  packTab === "business"
                    ? "bg-white text-wb-ink shadow-xs"
                    : "text-wb-muted hover:text-wb-ink"
                }`}
              >
                비즈니스
              </button>
            </div>
          </div>
        </div>

        <input type="hidden" name="launch_pack" value={pack} />

        {packTab === "personal" ? (
          <div className="grid gap-5 lg:grid-cols-3">
            {/* Personal Vertical Card 1: 1주 랜딩 팩 */}
            {(() => {
              const item = LAUNCH_PACKS.find((p) => p.id === "landing_1w")!;
              const active = pack === "landing_1w";
              return (
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setPack("landing_1w")}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setPack("landing_1w");
                    }
                  }}
                  className={`flex cursor-pointer flex-col justify-between overflow-hidden rounded-[26px] border bg-white p-6 text-left transition ${
                    active
                      ? "border-2 border-wb-coral shadow-[0_18px_42px_rgba(226,99,82,0.14)]"
                      : "border-wb-line hover:border-wb-coral/50"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-wb-ink">{item.label}</span>
                      <span className="rounded-full bg-wb-cream px-3 py-1 text-[11px] font-semibold text-wb-muted">
                        {item.badge}
                      </span>
                    </div>
                    <h3 className="mt-4 text-xl font-extrabold tracking-tight text-wb-ink">
                      빠른 시장 반응 테스트
                    </h3>
                    <p className="mt-2 text-xs leading-5 text-wb-muted">{item.summary}</p>

                    <div
                      className={`mt-5 flex w-full items-center justify-center rounded-full px-4 py-2.5 text-xs font-bold transition ${
                        active
                          ? "bg-wb-coral text-white shadow-xs"
                          : "border border-wb-line bg-white text-wb-ink hover:bg-wb-cream"
                      }`}
                    >
                      {active ? "선택된 팩 ✓" : "이 팩 선택하기"}
                    </div>

                    <div className="mt-5 flex items-baseline gap-1.5">
                      <span className="text-2xl font-extrabold tracking-tight text-wb-ink">150만원~</span>
                      <span className="text-[11px] text-wb-muted">/ 예상 프로젝트 기준</span>
                    </div>

                    <ul className="mt-5 space-y-3 text-xs text-wb-ink">
                      <PackFeature icon={<Sparkles size={14} />} text="AI 기획서 · 견적 산정 근거 자동 생성" />
                      <PackFeature icon={<Palette size={14} />} text="브랜드 톤앤매너 + 반응형 랜딩페이지" />
                      <PackFeature icon={<FileText size={14} />} text="사전예약 · 문의 폼 연동 포함" />
                      <PackFeature icon={<ShieldCheck size={14} />} text="에스크로 대금 보호 및 체크포인트 확인" />
                      <PackFeature icon={<Check size={14} />} text="1인 전문 빌더 집중 진행 (수수료 10%)" />
                    </ul>
                  </div>

                  <p className="mt-7 border-t border-wb-line pt-3.5 text-[11px] leading-5 text-wb-muted">
                    기획서 작성과 등록은 무료이며, 계약 완료 시에만 수수료 10%가 적용돼요.
                  </p>
                </div>
              );
            })()}

            {/* Personal Vertical Card 2: 3주 웹 MVP 팩 (Featured with Top Coral Banner) */}
            {(() => {
              const item = LAUNCH_PACKS.find((p) => p.id === "web_mvp_3w")!;
              const active = pack === "web_mvp_3w";
              return (
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setPack("web_mvp_3w")}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setPack("web_mvp_3w");
                    }
                  }}
                  className={`flex cursor-pointer flex-col justify-between overflow-hidden rounded-[26px] border bg-white text-left transition ${
                    active
                      ? "border-2 border-wb-coral shadow-[0_18px_45px_rgba(226,99,82,0.16)]"
                      : "border-wb-line hover:border-wb-coral/50"
                  }`}
                >
                  <div className="bg-wb-coral px-4 py-2 text-center text-[11px] font-bold text-white">
                    1인 창업가 가장 많이 선택 · 2-빌더 릴레이
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-wb-coral">{item.label}</span>
                        <span className="rounded-full bg-[#fff4f1] px-3 py-1 text-[11px] font-bold text-wb-coral">
                          {item.badge}
                        </span>
                      </div>
                      <h3 className="mt-4 text-xl font-extrabold tracking-tight text-wb-ink">
                        내 첫 웹 서비스 출시
                      </h3>
                      <p className="mt-2 text-xs leading-5 text-wb-muted">{item.summary}</p>

                      <div
                        className={`mt-5 flex w-full items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold transition ${
                          active
                            ? "bg-wb-coral text-white shadow-xs"
                            : "border border-wb-line bg-white text-wb-ink hover:bg-wb-cream"
                        }`}
                      >
                        <Sparkles size={13} aria-hidden="true" />
                        {active ? "선택된 팩 ✓" : "3주 웹 MVP 선택하기"}
                      </div>

                      <div className="mt-4 space-y-2 rounded-2xl border border-wb-line bg-wb-ivory p-3.5">
                        <div className="flex items-center justify-between text-[11px]">
                          <div>
                            <p className="font-bold text-wb-ink">1단계 · 디자인 빌더</p>
                            <p className="text-[10px] text-wb-muted">UI/UX 시안 · Figma 핸드오프</p>
                          </div>
                          <span className="font-extrabold text-wb-coral">예산 30%</span>
                        </div>
                        <div className="h-px bg-wb-line" />
                        <div className="flex items-center justify-between text-[11px]">
                          <div>
                            <p className="font-bold text-wb-ink">2단계 · 개발 빌더</p>
                            <p className="text-[10px] text-wb-muted">확정 시안 기반 웹 구현·배포</p>
                          </div>
                          <span className="font-extrabold text-wb-ink">예산 70%</span>
                        </div>
                      </div>

                      <ul className="mt-4 space-y-2.5 text-xs text-wb-ink">
                        <PackFeature icon={<Layers size={14} />} text="디자이너 → 창업가 확정 → 개발자 전달" />
                        <PackFeature icon={<ClipboardCheck size={14} />} text="체크포인트 보드 & AI 런칭 검수" />
                        <PackFeature icon={<Code2 size={14} />} text="원본 소스코드 · 도메인 100% 소유" />
                        <PackFeature icon={<ShieldCheck size={14} />} text="작업 로그 7일 · 산출물 30일 백업" />
                      </ul>
                    </div>

                    <p className="mt-7 border-t border-wb-line pt-3.5 text-[11px] leading-5 text-wb-muted">
                      예상 350~600만 원대 · Must/Should/Later로 범위를 자유롭게 조절해요.
                    </p>
                  </div>
                </div>
              );
            })()}

            {/* Personal Vertical Card 3: 4주 앱 런칭 팩 */}
            {(() => {
              const item = LAUNCH_PACKS.find((p) => p.id === "app_launch_4w")!;
              const active = pack === "app_launch_4w";
              return (
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setPack("app_launch_4w")}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setPack("app_launch_4w");
                    }
                  }}
                  className={`flex cursor-pointer flex-col justify-between overflow-hidden rounded-[26px] border bg-white p-6 text-left transition ${
                    active
                      ? "border-2 border-wb-coral shadow-[0_18px_42px_rgba(226,99,82,0.14)]"
                      : "border-wb-line hover:border-wb-coral/50"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-wb-ink">{item.label}</span>
                      <span className="rounded-full bg-wb-cream px-3 py-1 text-[11px] font-semibold text-wb-muted">
                        {item.badge}
                      </span>
                    </div>
                    <h3 className="mt-4 text-xl font-extrabold tracking-tight text-wb-ink">
                      스토어 출시까지 한 번에
                    </h3>
                    <p className="mt-2 text-xs leading-5 text-wb-muted">{item.summary}</p>

                    <div
                      className={`mt-5 flex w-full items-center justify-center rounded-full px-4 py-2.5 text-xs font-bold transition ${
                        active
                          ? "bg-wb-coral text-white shadow-xs"
                          : "border border-wb-line bg-white text-wb-ink hover:bg-wb-cream"
                      }`}
                    >
                      {active ? "선택된 팩 ✓" : "이 팩 선택하기"}
                    </div>

                    <div className="mt-5 flex items-baseline gap-1.5">
                      <span className="text-2xl font-extrabold tracking-tight text-wb-ink">550만원~</span>
                      <span className="text-[11px] text-wb-muted">/ 예상 프로젝트 기준</span>
                    </div>

                    <ul className="mt-5 space-y-3 text-xs text-wb-ink">
                      <PackFeature icon={<Palette size={14} />} text="모바일 UX 플로우 · 인터랙티브 시안" />
                      <PackFeature icon={<Rocket size={14} />} text="Flutter / React Native 크로스플랫폼" />
                      <PackFeature icon={<Layers size={14} />} text="디자인 30% → 개발 70% 2-빌더 릴레이" />
                      <PackFeature icon={<ClipboardCheck size={14} />} text="푸시 · 로그인 · 결제 검수 체크리스트" />
                      <PackFeature icon={<ShieldCheck size={14} />} text="에스크로 보호 및 스토어 배포 가이드" />
                    </ul>
                  </div>

                  <p className="mt-7 border-t border-wb-line pt-3.5 text-[11px] leading-5 text-wb-muted">
                    아이디어를 입력하면 기능별 단가와 앱 출시 일정을 바로 산정해 드려요.
                  </p>
                </div>
              );
            })()}
          </div>
        ) : (
          /* Business Tab: 2 Tall Vertical Cards Side-by-Side */
          <div className="mx-auto grid max-w-4xl gap-5 lg:grid-cols-2">
            {/* Business Card 1: 맞춤 프로젝트 */}
            {(() => {
              const active = businessPlan === "custom";
              return (
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    setBusinessPlan("custom");
                    setPack("custom");
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setBusinessPlan("custom");
                      setPack("custom");
                    }
                  }}
                  className={`flex cursor-pointer flex-col justify-between overflow-hidden rounded-[26px] border bg-white p-7 text-left transition ${
                    active
                      ? "border-2 border-wb-coral shadow-[0_18px_42px_rgba(226,99,82,0.14)]"
                      : "border-wb-line hover:border-wb-coral/50"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-wb-ink">맞춤 프로젝트</span>
                      <span className="rounded-full bg-wb-cream px-3 py-1 text-[11px] font-semibold text-wb-muted">
                        외주 · 기간제 선택
                      </span>
                    </div>
                    <h3 className="mt-4 text-2xl font-extrabold tracking-tight text-wb-ink">
                      유연한 프로젝트 발주
                    </h3>
                    <p className="mt-2 text-xs leading-5 text-wb-muted">
                      기존 서비스 고도화, 특정 기능 추가, 기간제 빌더 투입이 필요한 팀에 적합해요.
                    </p>

                    <div
                      className={`mt-6 flex w-full items-center justify-center rounded-full px-5 py-3 text-xs font-bold transition ${
                        active
                          ? "bg-wb-coral text-white shadow-xs"
                          : "border border-wb-line bg-white text-wb-ink hover:bg-wb-cream"
                      }`}
                    >
                      {active ? "선택된 플랜 ✓" : "맞춤 프로젝트 선택하기"}
                    </div>

                    <div className="mt-6 flex items-baseline gap-1.5">
                      <span className="text-3xl font-extrabold tracking-tight text-wb-ink">수수료 10%</span>
                      <span className="text-xs text-wb-muted">/ 완료 정산 시에만</span>
                    </div>

                    <ul className="mt-6 space-y-3 text-xs text-wb-ink">
                      <PackFeature icon={<FileText size={14} />} text="외주 단건 · 월 단위 기간제 모두 지원" />
                      <PackFeature icon={<UsersRound size={14} />} text="검증된 디자인 · 개발 · AI 빌더 매칭" />
                      <PackFeature icon={<ClipboardCheck size={14} />} text="전자계약서 자동 생성 및 체크포인트 보드" />
                      <PackFeature icon={<Receipt size={14} />} text="전자 세금계산서 발급 및 정산 내역 관리" />
                      <PackFeature icon={<ShieldCheck size={14} />} text="계약 전 취소 무료 · 결제 후 에스크로 보호" />
                    </ul>
                  </div>

                  <p className="mt-8 border-t border-wb-line pt-4 text-[11px] leading-5 text-wb-muted">
                    예산과 일정에 제한 없이 원하는 조건으로 AI 기획서를 만들고 바로 발주할 수 있어요.
                  </p>
                </div>
              );
            })()}

            {/* Business Card 2: 비즈니스 릴레이 (Highlighted) */}
            {(() => {
              const active = businessPlan === "relay";
              return (
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    setBusinessPlan("relay");
                    setPack("web_mvp_3w");
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setBusinessPlan("relay");
                      setPack("web_mvp_3w");
                    }
                  }}
                  className={`flex cursor-pointer flex-col justify-between overflow-hidden rounded-[26px] border bg-white text-left transition ${
                    active
                      ? "border-2 border-wb-coral shadow-[0_18px_45px_rgba(226,99,82,0.16)]"
                      : "border-wb-line hover:border-wb-coral/50"
                  }`}
                >
                  <div className="bg-wb-coral px-5 py-2 text-center text-xs font-bold text-white">
                    신규 사업 · 사내 MVP 팀을 위한 2-빌더 릴레이
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-7">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-wb-coral">비즈니스 릴레이</span>
                        <span className="rounded-full bg-[#fff4f1] px-3 py-1 text-[11px] font-bold text-wb-coral">
                          팀 · 기업 전용
                        </span>
                      </div>
                      <h3 className="mt-4 text-2xl font-extrabold tracking-tight text-wb-ink">
                        성장하는 팀을 위한 플랜
                      </h3>
                      <p className="mt-2 text-xs leading-5 text-wb-muted">
                        기획부터 디자인·개발·검수·세금계산서까지 한 워크스페이스에서 깔끔하게 관리해요.
                      </p>

                      <div
                        className={`mt-6 flex w-full items-center justify-center gap-1.5 rounded-full px-5 py-3 text-xs font-bold transition ${
                          active
                            ? "bg-wb-coral text-white shadow-xs"
                            : "border border-wb-line bg-white text-wb-ink hover:bg-wb-cream"
                        }`}
                      >
                        <Sparkles size={14} aria-hidden="true" />
                        {active ? "선택된 플랜 ✓" : "비즈니스 릴레이 선택하기"}
                      </div>

                      <div className="mt-5 space-y-2.5 rounded-2xl border border-wb-line bg-wb-ivory p-4">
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
                        <PackFeature icon={<Sparkles size={14} />} text="AI PM 코파일럿 제안 승인 및 D-01 결정 이력" />
                        <PackFeature icon={<FileText size={14} />} text="SSOT 마크다운 기획서 팀 공유 및 다운로드" />
                        <PackFeature icon={<Layers size={14} />} text="디자인 확정 시 개발 빌더 자동 핸드오프" />
                        <PackFeature icon={<Receipt size={14} />} text="부분 정산 기록 · 세금계산서 · 환불 관리" />
                        <PackFeature icon={<ShieldCheck size={14} />} text="완료 후 7일 작업 로그 / 30일 산출물 백업" />
                      </ul>
                    </div>

                    <p className="mt-8 border-t border-wb-line pt-4 text-[11px] leading-5 text-wb-muted">
                      기획서 생성 후 바로 2-빌더 릴레이 프로젝트로 전환할 수 있어요.
                    </p>
                  </div>
                </div>
              );
            })()}
          </div>
        )}
      </fieldset>

      {state.error && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.error}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <p className="text-xs text-wb-muted">
          꼭 필요한 기능과 적정 예산, 화면 구상까지 보기 좋게 정리해 드려요.
        </p>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center gap-2 rounded-full bg-wb-coral px-6 py-3.5 text-sm font-bold text-white shadow-xs transition hover:bg-wb-coral-hover disabled:cursor-wait disabled:opacity-60"
        >
          <Sparkles size={16} aria-hidden="true" />
          {pending ? "열심히 기획서를 쓰고 있어요… 곧 화면 구성까지 보여드릴게요." : "내 기획서 만들어 보기"}
          {!pending && <ArrowRight size={16} aria-hidden="true" />}
        </button>
      </div>
    </form>
  );
}

function PackFeature({ icon, text }: { icon: ReactNode; text: string }) {
  return (
    <li className="flex items-start gap-2 leading-5">
      <span className="mt-0.5 shrink-0 text-wb-coral" aria-hidden="true">
        {icon}
      </span>
      <span>{text}</span>
    </li>
  );
}
