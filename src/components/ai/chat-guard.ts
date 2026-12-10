// 홈 AI 챗봇으로 들어오는 글을 믿지 않고 정리하는 곳. 서버 전용 코드가 없어서 그대로 시험할 수 있다.

export type ChatTurn = { role: "user" | "assistant"; text: string };

const MAX_TEXT = 500;
const MAX_TURNS = 6;

// 눈에 안 보이는 글자(제어 문자, 너비 0 글자, 글자 방향 바꾸기)
const HIDDEN = /[\u0000-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF]/g;

/** 숨은 글자를 지우고, 줄바꿈과 겹친 공백을 한 칸 띄어쓰기로 바꾼다. 가짜 "시스템:" 줄을 만들 수 없게 한다. */
export function cleanText(value: string, max = MAX_TEXT): string {
  return value
    .normalize("NFKC")
    .replace(/[\r\n\t\u2028\u2029]+/g, " ")
    .replace(HIDDEN, "")
    .replace(/\s{2,}/g, " ")
    .trim()
    .slice(0, max);
}

/** 검색어로 쓸 말: 글자와 숫자와 띄어쓰기만 남긴다. */
export function cleanKeywords(value: unknown): string {
  if (typeof value !== "string") return "";
  return cleanText(value, 80)
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s{2,}/g, " ")
    .trim()
    .slice(0, 40);
}

/**
 * 들어온 값을 믿지 않고 길이·형태를 맞춘다.
 * 브라우저가 보낸 이전 대화 중 챗봇(assistant) 말은 위조할 수 있어서 버리고, 사용자 말만 남긴다.
 */
export function cleanInput(body: unknown): { text: string; history: ChatTurn[] } | null {
  if (!body || typeof body !== "object") return null;
  const raw = body as { text?: unknown; history?: unknown };
  const text = typeof raw.text === "string" ? cleanText(raw.text) : "";
  if (text.length < 2) return null;
  const history: ChatTurn[] = Array.isArray(raw.history)
    ? raw.history
        .filter((t): t is { role: "user"; text: string } =>
          !!t && typeof t === "object" && (t as ChatTurn).role === "user" && typeof (t as ChatTurn).text === "string")
        .map((t) => ({ role: "user" as const, text: cleanText(t.text) }))
        .filter((t) => t.text.length >= 2)
        .slice(-MAX_TURNS)
    : [];
  return { text, history };
}
