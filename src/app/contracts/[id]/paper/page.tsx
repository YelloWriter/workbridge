import Link from "next/link";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/profile";

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function PaperContractPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<p className="p-8 text-center">계약서를 준비하고 있습니다.</p>}>
      <PaperContent params={params} />
    </Suspense>
  );
}

async function PaperContent({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  if (!uuidPattern.test(id)) notFound();
  if (!isSupabaseConfigured()) return <p className="p-8">데이터베이스가 연결되지 않았습니다.</p>;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(`/contracts/${id}/paper`)}`);

  const { data: contract } = await supabase
    .from("contracts")
    .select("id, project_id, client_id, freelancer_id, agreed_amount, status, client_signed_at, freelancer_signed_at, start_date, end_date")
    .eq("id", id)
    .is("deleted_at", null)
    .maybeSingle();
  if (!contract) return <p className="p-8">이 계약을 볼 수 없습니다.</p>;

  const stamps = await supabase
    .from("contracts")
    .select("client_stamp_url, freelancer_stamp_url")
    .eq("id", id)
    .maybeSingle();
  const stampRow = stamps.error ? null : stamps.data;

  const { data: project } = await supabase.from("projects").select("title").eq("id", contract.project_id).maybeSingle();
  const { data: people } = await supabase.from("profiles").select("id, name").in("id", [contract.client_id, contract.freelancer_id]);
  const nameOf = (personId: string) => people?.find((person) => person.id === personId)?.name || "이름 없음";

  return (
    <main className="mx-auto w-full max-w-3xl bg-white px-6 py-12 text-slate-900 print:max-w-none">
      <p className="text-sm print:hidden">
        <Link href={`/contracts/${id}`} className="underline">계약서로 돌아가기</Link>
      </p>
      <h1 className="mt-6 text-2xl font-semibold">업무 계약서</h1>
      <p className="mt-2 text-sm leading-6 text-slate-600">화면에서 한 서명을 인쇄용으로 모은 것입니다. 도장 그림은 올린 이미지만 보여 줍니다.</p>
      <dl className="mt-8 space-y-3 text-sm">
        <Row label="프로젝트" value={project?.title ?? "프로젝트"} />
        <Row label="금액" value={`${Number(contract.agreed_amount ?? 0).toLocaleString("ko-KR")}원`} />
        <Row label="기간" value={`${contract.start_date ?? "-"} ~ ${contract.end_date ?? "-"}`} />
        <Row label="상태" value={contract.status} />
      </dl>
      <div className="mt-10 grid gap-8 sm:grid-cols-2">
        <SignBlock
          role="의뢰인"
          name={nameOf(contract.client_id)}
          signedAt={contract.client_signed_at}
          stampUrl={stampRow?.client_stamp_url}
        />
        <SignBlock
          role="프리랜서"
          name={nameOf(contract.freelancer_id)}
          signedAt={contract.freelancer_signed_at}
          stampUrl={stampRow?.freelancer_stamp_url}
        />
      </div>
    </main>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 border-b border-slate-200 pb-2">
      <dt className="text-slate-500">{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function SignBlock({ role, name, signedAt, stampUrl }: { role: string; name: string; signedAt: string | null; stampUrl?: string | null }) {
  return (
    <section className="rounded-xl border border-slate-300 p-4">
      <h2 className="text-sm font-semibold">{role}</h2>
      <p className="mt-2 text-sm">{name}</p>
      <p className="mt-1 text-xs text-slate-500">{signedAt ? `서명 ${new Date(signedAt).toLocaleString("ko-KR", { timeZone: "Asia/Seoul" })}` : "아직 서명하지 않음"}</p>
      {stampUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={stampUrl} alt="" className="mt-4 h-24 w-24 object-contain" />
      ) : (
        <p className="mt-4 text-xs text-slate-400">도장 이미지 없음</p>
      )}
    </section>
  );
}
