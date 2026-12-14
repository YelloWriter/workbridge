"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ProfileEntries } from "@/app/me/profile/entries";
import { ProfileForm } from "@/app/me/profile/profile-form";
import { createClient } from "@/lib/supabase/client";
import { PUBLIC_PROFILE_COLUMNS, isApplicationReturnPath, type Profile } from "@/lib/supabase/profile";
import { DetailCardSkeleton } from "@/components/ui/skeleton";

export function ProfileLoader({ next }: { next: string }) {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) {
        const back = `/me/profile${next ? `?next=${encodeURIComponent(next)}` : ""}`;
        router.replace(`/login?next=${encodeURIComponent(back)}`);
        return;
      }
      const { data: row, error } = await supabase
        .from("profiles")
        .select(PUBLIC_PROFILE_COLUMNS)
        .eq("id", data.user.id)
        .maybeSingle();
      if (error || !row) {
        setMessage("프로필을 불러오지 못했습니다.");
        return;
      }
      setEmail(data.user.email ?? "");
      setProfile(row as Profile);
    });
  }, [next, router]);

  if (message) return <p className="mx-auto max-w-2xl p-8">{message}</p>;
  if (!profile) return <section className="mx-auto w-full max-w-2xl px-4 py-12"><DetailCardSkeleton /></section>;

  return (
    <section className="mx-auto w-full max-w-2xl px-4 py-12">
      <h1 className="text-2xl font-bold tracking-tight text-wb-ink">내 프로필</h1>
      {profile.role === "freelancer" && isApplicationReturnPath(next) && (
        <p className="mt-2 text-sm leading-6 text-wb-muted">
          첫 지원 전에 활동 카테고리, 기술 스택, 경력과 시간당 금액을 알려 주세요. 포트폴리오는 선택 사항입니다. 저장하면 지원하던 프로젝트로 돌아갑니다.
        </p>
      )}
      <ProfileForm profile={profile} email={email} next={next} />
      <ProfileEntries userId={profile.id} freelancer={profile.role === "freelancer"} />
    </section>
  );
}
