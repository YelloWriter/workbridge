import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { text?: string } | null;
  const text = String(body?.text ?? "").trim().slice(0, 500);
  if (text.length < 2) {
    return NextResponse.json({ href: "/projects", message: "찾고 싶은 일을 두 글자 이상 적어 주세요." });
  }
  const fallback = `/projects?q=${encodeURIComponent(text.slice(0, 100))}`;
  const key = process.env.OPENAI_API_KEY?.trim();
  if (!key) {
    return NextResponse.json({ href: fallback, message: "일반 검색으로 프로젝트 찾기에 보냅니다." });
  }

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      cache: "no-store",
      signal: AbortSignal.timeout(20_000),
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content: "사용 문장을 프로젝트 검색으로 바꾼다. JSON만 반환한다. keys: query(100자 이하 검색어), message(40자 이하 안내). 다른 사이트 주소는 만들지 않는다.",
          },
          { role: "user", content: text },
        ],
      }),
    });
    if (!response.ok) return NextResponse.json({ href: fallback, message: "일반 검색으로 프로젝트 찾기에 보냅니다." });
    const payload = await response.json();
    const raw = payload?.choices?.[0]?.message?.content ?? "{}";
    const parsed = JSON.parse(raw) as { query?: string; message?: string };
    const query = String(parsed.query ?? text).trim().slice(0, 100);
    const message = String(parsed.message ?? "비슷한 프로젝트를 찾았습니다.").trim().slice(0, 80);
    return NextResponse.json({ href: `/projects?q=${encodeURIComponent(query)}`, message });
  } catch {
    return NextResponse.json({ href: fallback, message: "일반 검색으로 프로젝트 찾기에 보냅니다." });
  }
}
