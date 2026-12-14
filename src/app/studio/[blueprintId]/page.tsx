import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/profile";
import { BlueprintView } from "@/components/studio/blueprint-view";
import { DetailCardSkeleton } from "@/components/ui/skeleton";
import type { StoredBlueprint } from "@/components/studio/blueprint-schema";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const maxDuration = 60;

export default function BlueprintDetailPage({
  params,
}: {
  params: Promise<{ blueprintId: string }>;
}) {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-10 sm:py-14">
      <Suspense fallback={<DetailCardSkeleton />}>
        <BlueprintDetailContent params={params} />
      </Suspense>
    </main>
  );
}

async function BlueprintDetailContent({
  params,
}: {
  params: Promise<{ blueprintId: string }>;
}) {
  await connection();
  const { blueprintId } = await params;
  if (!UUID_RE.test(blueprintId)) notFound();
  if (!isSupabaseConfigured()) {
    return <p className="text-sm text-slate-600">데이터베이스 연결이 준비되지 않았습니다.</p>;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(`/studio/${blueprintId}`)}`);

  const { data, error } = await supabase
    .from("project_blueprints")
    .select("*")
    .eq("id", blueprintId)
    .is("deleted_at", null)
    .maybeSingle();

  if (error || !data) notFound();
  const blueprint = {
    ...(data as StoredBlueprint),
    total_amount: Number(data.total_amount),
  };
  return <BlueprintView blueprint={blueprint} isOwner={blueprint.author_id === user.id} />;
}
