"use client";

import { useActionState, useState, type ChangeEvent } from "react";
import { Sparkles, ArrowRight, Shuffle, FileUp, ListChecks, MessageSquare, Check } from "lucide-react";
import { generateBlueprintAction, type StudioActionState } from "@/app/studio/actions";
import { LAUNCH_PACKS, type LaunchPack } from "./blueprint-schema";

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
      {/* Start Input 3-Mode Composer (Manyfast startInput pattern) */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setMode("idea")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
                mode === "idea" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <MessageSquare size={13} aria-hidden="true" /> 편하게 한 줄 쓰기
            </button>
            <button
              type="button"
              onClick={() => setMode("questionnaire")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
                mode === "questionnaire" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <ListChecks size={13} aria-hidden="true" /> 질문 4개로 답하기
            </button>
            <button
              type="button"
              onClick={() => setMode("file")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
                mode === "file" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <FileUp size={13} aria-hidden="true" /> 적어둔 메모 올리기
            </button>
          </div>
          <button
            type="button"
            onClick={suggestRandomTopic}
            className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50/70 px-3 py-1 text-xs font-semibold text-teal-800 hover:bg-teal-100"
          >
            <Shuffle size={12} aria-hidden="true" />
            아이디어 예시 하나 볼까요?
          </button>
        </div>

        {mode === "idea" && (
          <div className="mt-4">
            <label htmlFor="studio-idea" className="block text-sm font-semibold text-slate-900">
              만들고 싶은 서비스를 한 줄로 적어 주세요
            </label>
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
              className="mt-2 w-full rounded-xl border border-slate-300 bg-white p-4 text-sm leading-6 text-slate-900 focus:outline-2 focus:outline-teal-700"
            />
            <div className="mt-3 flex flex-wrap gap-2">
              {TOPIC_POOL.slice(0, 3).map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => setIdea(sample)}
                  className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700 hover:border-teal-700 hover:text-teal-800"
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
        <legend className="text-sm font-semibold text-slate-900">대상 기기 · 실행 환경</legend>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {DEVICE_OPTIONS.map((opt) => {
            const active = deviceEnv === opt.id;
            return (
              <label
                key={opt.id}
                className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                  active
                    ? "border-teal-800 bg-teal-800 text-white"
                    : "border-slate-300 bg-white text-slate-700 hover:border-slate-500"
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
      </fieldset>

      <fieldset className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <legend className="text-sm font-bold text-wb-ink">목적에 맞는 런칭 팩을 고르세요</legend>
          <div className="inline-flex rounded-full border border-wb-line bg-wb-cream p-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                setPackTab("personal");
                if (pack === "custom") setPack("web_mvp_3w");
              }}
              className={`rounded-full px-4 py-1.5 transition ${
                packTab === "personal" ? "bg-white text-wb-ink shadow-xs" : "text-wb-muted hover:text-wb-ink"
              }`}
            >
              개인용
            </button>
            <button
              type="button"
              onClick={() => {
                setPackTab("business");
                if (pack === "landing_1w" || pack === "app_launch_4w") setPack("custom");
              }}
              className={`rounded-full px-4 py-1.5 transition ${
                packTab === "business" ? "bg-white text-wb-ink shadow-xs" : "text-wb-muted hover:text-wb-ink"
              }`}
            >
              비즈니스
            </button>
          </div>
        </div>

        <input type="hidden" name="launch_pack" value={pack} />

        {packTab === "personal" ? (
          <div className="grid gap-4 md:grid-cols-3">
            {LAUNCH_PACKS.filter((p) => p.id !== "custom").map((item) => {
              const active = pack === item.id;
              const featured = item.id === "web_mvp_3w";
              const priceLabel =
                item.id === "landing_1w" ? "150만원~" : item.id === "web_mvp_3w" ? "350만원~" : "550만원~";
              const perks =
                item.id === "landing_1w"
                  ? ["브랜드 톤 + 반응형 랜딩", "사전예약·문의 폼 연동", "1인 전문 빌더 집중 진행"]
                  : item.id === "web_mvp_3w"
                    ? ["디자인 30% → 개발 70% 릴레이", "체크포인트 보드 & 런칭 검수", "소스코드·도메인 100% 소유"]
                    : ["iOS/Android 크로스플랫폼", "디자인 30% → 개발 70% 릴레이", "스토어 심사·배포 가이드 포함"];
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setPack(item.id)}
                  className={`flex flex-col justify-between overflow-hidden rounded-3xl border text-left transition ${
                    active
                      ? "border-2 border-wb-coral bg-white shadow-[0_12px_30px_rgba(226,99,82,0.14)]"
                      : "border-wb-line bg-white hover:border-wb-coral/50"
                  }`}
                >
                  {featured ? (
                    <div className="w-full bg-wb-coral px-4 py-1.5 text-center text-[11px] font-bold text-white">
                      가장 많이 선택 · 2-빌더 릴레이
                    </div>
                  ) : (
                    <div className="h-2 w-full bg-wb-cream" />
                  )}
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-extrabold text-wb-ink">{item.label}</span>
                        <span className="rounded-full bg-wb-cream px-2.5 py-0.5 text-[10px] font-bold text-wb-coral">
                          {item.badge}
                        </span>
                      </div>
                      <p className="mt-3 text-xl font-extrabold tracking-tight text-wb-ink">{priceLabel}</p>
                      <p className="mt-1.5 text-xs leading-5 text-wb-muted">{item.summary}</p>
                      <ul className="mt-4 space-y-2 border-t border-wb-line pt-3.5 text-[11px] text-wb-ink">
                        {perks.map((perk) => (
                          <li key={perk} className="flex items-start gap-1.5">
                            <Check size={13} className="mt-0.5 shrink-0 text-wb-coral" aria-hidden="true" />
                            <span>{perk}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div
                      className={`mt-5 rounded-full py-2 text-center text-xs font-bold transition ${
                        active ? "bg-wb-coral text-white" : "bg-wb-cream text-wb-ink"
                      }`}
                    >
                      {active ? "선택됨 ✓" : "이 팩 고르기"}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {(
              [
                {
                  id: "custom" as LaunchPack,
                  banner: null,
                  label: "맞춤 프로젝트",
                  badge: "외주 · 기간제 자율",
                  price: "예산 · 기간 자율",
                  summary: "기존 서비스 고도화나 팀 규모에 맞는 유연한 발주에 적합해요.",
                  perks: ["외주 단건 · 월 기간제 선택", "전자계약 · 세금계산서 발급", "완료 정산 시 수수료 10%"],
                },
                {
                  id: "web_mvp_3w" as LaunchPack,
                  banner: "성장하는 팀 · 사내 MVP 릴레이 추천",
                  label: "비즈니스 릴레이 (3주 MVP)",
                  badge: "2-빌더 릴레이",
                  price: "디자인 30% + 개발 70%",
                  summary: "디자인 확정 후 개발자 자동 핸드오프로 신규 사업을 가장 빠르게 검증해요.",
                  perks: ["AI PM 코파일럿 & D-01 결정 이력", "체크포인트 보드 & 부분 정산", "로그 7일 · 산출물 30일 안전 백업"],
                },
              ]
            ).map((item) => {
              const active = pack === item.id;
              return (
                <button
                  key={`${item.id}-${item.label}`}
                  type="button"
                  onClick={() => setPack(item.id)}
                  className={`flex flex-col justify-between overflow-hidden rounded-3xl border text-left transition ${
                    active
                      ? "border-2 border-wb-coral bg-white shadow-[0_12px_30px_rgba(226,99,82,0.14)]"
                      : "border-wb-line bg-white hover:border-wb-coral/50"
                  }`}
                >
                  {item.banner ? (
                    <div className="w-full bg-wb-forest px-4 py-1.5 text-center text-[11px] font-bold text-white">
                      {item.banner}
                    </div>
                  ) : (
                    <div className="h-2 w-full bg-wb-cream" />
                  )}
                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-base font-extrabold text-wb-ink">{item.label}</span>
                        <span className="rounded-full bg-wb-cream px-2.5 py-0.5 text-[10px] font-bold text-wb-coral">
                          {item.badge}
                        </span>
                      </div>
                      <p className="mt-3 text-xl font-extrabold tracking-tight text-wb-ink">{item.price}</p>
                      <p className="mt-1.5 text-xs leading-5 text-wb-muted">{item.summary}</p>
                      <ul className="mt-4 space-y-2 border-t border-wb-line pt-3.5 text-xs text-wb-ink">
                        {item.perks.map((perk) => (
                          <li key={perk} className="flex items-start gap-1.5">
                            <Check size={14} className="mt-0.5 shrink-0 text-wb-coral" aria-hidden="true" />
                            <span>{perk}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div
                      className={`mt-5 rounded-full py-2.5 text-center text-xs font-bold transition ${
                        active ? "bg-wb-coral text-white" : "bg-wb-cream text-wb-ink"
                      }`}
                    >
                      {active ? "선택됨 ✓" : "이 플랜 고르기"}
                    </div>
                  </div>
                </button>
              );
            })}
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
