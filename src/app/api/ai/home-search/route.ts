import { answerHomeSearch, cleanInput } from "@/components/ai/home-search-agent";

// 홈 AI 챗봇 서버 주소. 요청: { text, history? } → 응답: { reply, projects, freelancers, href, message, ai }
// 홈 검색 칸(#92)이 쓰는 { href, message } 도 같이 돌려준다.
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ message: "요청을 읽지 못했어요." }, { status: 400 });
  }
  const input = cleanInput(body);
  if (!input) return Response.json({ message: "두 글자 이상 적어 주세요." }, { status: 400 });
  const answer = await answerHomeSearch(input.text, input.history);
  return Response.json(answer, { headers: { "Cache-Control": "no-store" } });
}
