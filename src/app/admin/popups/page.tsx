import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { requireAdmin, seoulTime, serviceClient } from "@/lib/admin";
import { AdminDenied } from "../note";
import { createPopupAction, deletePopupAction, togglePopupActiveAction } from "./actions";

export default function AdminPopupsPage() {
  return (
    <Suspense fallback={<p className="wb-admin-wait">팝업 관리 화면을 준비하고 있습니다.</p>}>
      <AdminPopupsContent />
    </Suspense>
  );
}

type PopupRow = {
  id: string;
  title: string;
  subtitle: string | null;
  image_url: string | null;
  html_content: string | null;
  link_url: string | null;
  cta_label: string;
  is_active: boolean;
  created_at: string;
};

async function AdminPopupsContent() {
  await connection();
  const { user, allowed } = await requireAdmin();
  if (!user) redirect("/login?next=/admin/popups");
  if (!allowed) return <AdminDenied />;

  const db = serviceClient();
  const { data } = db
    ? await db
        .from("site_popups")
        .select("id, title, subtitle, image_url, html_content, link_url, cta_label, is_active, created_at")
        .is("deleted_at", null)
        .order("created_at", { ascending: false })
        .limit(20)
    : { data: [] };

  const popups = (data ?? []) as PopupRow[];

  return (
    <main className="wb-admin-page space-y-8">
      <div>
        <p className="wb-admin-kicker">마케팅 · 팝업</p>
        <h1>메인 팝업 관리</h1>
        <p className="mt-2 text-sm text-slate-600">
          메인 페이지 방문 시 노출되는 이벤트·프로모션 팝업을 등록하고 즉시 게시하거나 숨길 수 있어요.
        </p>
      </div>

      {/* Create New Popup Form */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-base font-bold text-slate-900">새 팝업 등록</h2>
        <form action={createPopupAction} className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block text-xs font-semibold text-slate-700 sm:col-span-2">
            팝업 제목 *
            <input
              name="title"
              required
              minLength={2}
              maxLength={120}
              placeholder="예: 1인 창업가를 위한 첫 번째 브릿지! 첫 런칭 팩 20% 할인"
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-normal text-slate-900"
            />
          </label>

          <label className="block text-xs font-semibold text-slate-700 sm:col-span-2">
            안내 문구 (선택)
            <textarea
              name="subtitle"
              rows={2}
              maxLength={300}
              placeholder="팝업 이미지 하단에 함께 표시될 짧은 안내 문구를 적어 주세요."
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-normal text-slate-900"
            />
          </label>

          <label className="block text-xs font-semibold text-slate-700 sm:col-span-2">
            팝업 이미지 URL (HTML 입력 시 비워도 됩니다)
            <input
              name="image_url"
              defaultValue="/images/popups/first-bridge-20off.png"
              placeholder="/images/popups/first-bridge-20off.png 또는 https://..."
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-normal text-slate-900"
            />
          </label>

          <label className="block text-xs font-semibold text-slate-700 sm:col-span-2">
            커스텀 HTML 본문 (선택 · 입력 시 이미지 대신 HTML로 팝업이 렌더링됩니다)
            <textarea
              name="html_content"
              rows={6}
              maxLength={20000}
              placeholder={'<div style="padding:28px;text-align:center;background:#1f2e24;color:#fff;">\n  <h2 style="font-size:20px;font-weight:800;">🎄 크리스마스 특별 이벤트</h2>\n  <p style="margin-top:8px;font-size:13px;">원하는 HTML 디자인을 자유롭게 넣어 보세요.</p>\n</div>'}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 font-mono text-xs font-normal text-slate-900 focus:bg-white"
            />
          </label>

          <label className="block text-xs font-semibold text-slate-700">
            클릭 시 이동 링크
            <input
              name="link_url"
              defaultValue="/studio"
              placeholder="/studio 또는 /pricing"
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-normal text-slate-900"
            />
          </label>

          <label className="block text-xs font-semibold text-slate-700">
            버튼 문구
            <input
              name="cta_label"
              defaultValue="20% 할인 받고 기획서 써보기"
              placeholder="예: 20% 할인 받고 시작하기"
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-normal text-slate-900"
            />
          </label>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 sm:col-span-2">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                name="is_active"
                defaultChecked
                className="h-4 w-4 accent-wb-coral"
              />
              등록 즉시 메인 페이지에 게시
            </label>
            <button
              type="submit"
              className="wb-btn-pop rounded-full bg-wb-coral px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-wb-coral-hover"
            >
              팝업 등록하기
            </button>
          </div>
        </form>
      </section>

      {/* Registered Popups List */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">등록된 팝업 ({popups.length}건)</h2>
          <span className="text-xs text-slate-500">게시 중인 가장 최근 팝업이 메인 페이지에 노출됩니다.</span>
        </div>

        {popups.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            아직 등록된 팝업이 없습니다. 위에서 첫 팝업을 등록해 보세요.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {popups.map((popup) => (
              <article
                key={popup.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
              >
                <div>
                  <div className="relative aspect-square w-full overflow-hidden bg-wb-cream">
                    {popup.html_content ? (
                      <div className="h-full w-full overflow-auto bg-white">
                        <div
                          className="h-full w-full"
                          dangerouslySetInnerHTML={{
                            __html: popup.html_content
                              .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
                              .replace(/\son\w+="[^"]*"/gi, "")
                              .replace(/\son\w+='[^']*'/gi, ""),
                          }}
                        />
                      </div>
                    ) : popup.image_url === "holiday-event" ? (
                      <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#1f2e24] via-[#27382c] to-[#342321] p-6 text-center text-white">
                        <span className="rounded-full bg-wb-coral px-3 py-1 text-xs font-extrabold">
                          🎄 12월 한정 홀리데이 이벤트
                        </span>
                        <p className="mt-3 text-lg font-extrabold">창업가 20% 할인 · 빌더 50% 페이백</p>
                      </div>
                    ) : popup.image_url ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={popup.image_url}
                        alt={popup.title}
                        className="h-full w-full object-cover"
                      />
                    ) : null}
                    <span
                      className={`absolute left-3 top-3 rounded-full px-3 py-1 text-[11px] font-bold shadow-xs ${
                        popup.is_active
                          ? "bg-emerald-600 text-white"
                          : "bg-slate-800/80 text-white"
                      }`}
                    >
                      {popup.is_active ? "게시 중" : "비공개"}
                    </span>
                  </div>
                  <div className="space-y-1.5 p-5">
                    <h3 className="text-sm font-bold text-slate-900">{popup.title}</h3>
                    {popup.subtitle && (
                      <p className="text-xs leading-5 text-slate-600">{popup.subtitle}</p>
                    )}
                    <p className="pt-1 text-[11px] text-slate-500">
                      링크: <code>{popup.link_url ?? "/studio"}</code> · 버튼: {popup.cta_label}
                    </p>
                    <p className="text-[11px] text-slate-400">등록일: {seoulTime(popup.created_at)}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-slate-100 bg-slate-50 px-5 py-3">
                  <form action={togglePopupActiveAction}>
                    <input type="hidden" name="id" value={popup.id} />
                    <input type="hidden" name="next_active" value={popup.is_active ? "false" : "true"} />
                    <button
                      type="submit"
                      className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                        popup.is_active
                          ? "border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                          : "bg-wb-coral text-white hover:bg-wb-coral-hover"
                      }`}
                    >
                      {popup.is_active ? "비공개로 전환" : "메인에 게시하기"}
                    </button>
                  </form>

                  <form action={deletePopupAction}>
                    <input type="hidden" name="id" value={popup.id} />
                    <button
                      type="submit"
                      className="rounded-full px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                    >
                      삭제
                    </button>
                  </form>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
