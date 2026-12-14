import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { ProfileEntries } from "@/app/me/profile/entries";
import { ProfileForm } from "@/app/me/profile/profile-form";
import { createClient } from "@/lib/supabase/server";
import {
  PUBLIC_PROFILE_COLUMNS,
  isApplicationReturnPath,
  safeNext,
  type Profile,
} from "@/lib/supabase/profile";

export const metadata: Metadata = {
  title: "내 프로필",
  description: "WorkBridge 프로필 사진, 소개, 활동 분야와 포트폴리오를 관리합니다.",
};

export default function ProfilePage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  return (
    <Suspense fallback={null}>
      <ProfileContent searchParams={searchParams} />
    </Suspense>
  );
}

async function ProfileContent({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  await connection();
  const params = await searchParams;
  const next = safeNext(params.next, "");
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    const back = `/me/profile${next ? `?next=${encodeURIComponent(next)}` : ""}`;
    redirect(`/login?next=${encodeURIComponent(back)}`);
  }

  const { data: row, error } = await supabase
    .from("profiles")
    .select(PUBLIC_PROFILE_COLUMNS)
    .eq("id", user.id)
    .maybeSingle();

  if (error || !row) {
    return <p className="mx-auto max-w-2xl p-8">프로필을 불러오지 못했습니다.</p>;
  }

  const profile = row as Profile;

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-12">
      <h1 className="text-2xl font-bold tracking-tight text-wb-ink">내 프로필</h1>
      {profile.role === "freelancer" && isApplicationReturnPath(next) && (
        <p className="mt-2 text-sm leading-6 text-wb-muted">
          첫 지원 전에 활동 카테고리, 기술 스택, 경력과 시간당 금액을 알려 주세요. 포트폴리오는 선택 사항입니다. 저장하면 지원하던 프로젝트로 돌아갑니다.
        </p>
      )}
      <ProfileForm profile={profile} email={user.email ?? ""} next={next} />
      <ProfileEntries userId={profile.id} freelancer={profile.role === "freelancer"} />
    </main>
  );
}
