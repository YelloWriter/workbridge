import { Suspense } from "react";
import { ROLES } from "@/lib/constants";
import { PublicReviews } from "@/components/reviews/public-reviews";
import { LinkifiedText, safeHttpUrl } from "@/components/ui/linkified-text";
import { RequestForm } from "./request-form";
import { createClient } from "@/lib/supabase/server";
import { PUBLIC_PROFILE_COLUMNS, isSupabaseConfigured, type Profile } from "@/lib/supabase/profile";

export default function UserPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={null}>
      <UserContent params={params} />
    </Suspense>
  );
}

async function UserContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isSupabaseConfigured()) {
    return <p className="mx-auto max-w-2xl p-8">Supabase 연결 정보가 아직 없습니다.</p>;
  }

  const supabase = await createClient();
  const { data } = await supabase.from("profiles").select(PUBLIC_PROFILE_COLUMNS).eq("id", id).maybeSingle();
  const profile = data as Profile | null;
  if (!profile?.role || String(profile.role) === "admin") {
    return <p className="mx-auto max-w-2xl p-8">프로필을 찾을 수 없습니다.</p>;
  }

  const roleLabel = ROLES.find((role) => role.value === profile.role)?.label ?? profile.role;
  const rows: { label: string; value: string | null | undefined; isUrl?: boolean }[] =
    profile.role === "client"
      ? [
          { label: "회사", value: profile.company_name },
          { label: "업종", value: profile.business_field },
          { label: "웹사이트", value: profile.website, isUrl: true },
        ]
      : [
          { label: "분야", value: profile.category },
          { label: "기술", value: profile.skills?.join(", ") },
          { label: "경력", value: profile.career_years == null ? null : `${profile.career_years}년` },
          { label: "시간당 금액", value: profile.hourly_rate == null ? null : `${profile.hourly_rate.toLocaleString("ko-KR")}원` },
          { label: "포트폴리오", value: profile.portfolio_url, isUrl: true },
        ];

  return (
    <section className="mx-auto w-full max-w-2xl px-4 py-12">
      <div className="flex items-center gap-4">
        {profile.avatar_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={profile.avatar_url} alt="" className="h-16 w-16 rounded-full object-cover" />
        ) : (
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-500">
            사진
          </span>
        )}
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">{profile.name || "이름 없음"}</h1>
          <p className="text-sm text-slate-600">{roleLabel}</p>
        </div>
      </div>
      {profile.bio && (
        <p className="mt-6 whitespace-pre-wrap text-sm leading-7 text-slate-700">
          <LinkifiedText text={profile.bio} />
        </p>
      )}
      <dl className="mt-6 space-y-3">
        {rows.map(({ label, value, isUrl }) => {
          if (!value) return null;
          const safeHref = isUrl ? safeHttpUrl(value) : null;
          return (
            <div key={label}>
              <dt className="text-xs text-slate-500">{label}</dt>
              <dd className="text-sm text-slate-800">
                {safeHref ? (
                  <a
                    href={safeHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-wb-coral underline underline-offset-2 break-all hover:text-wb-coral-hover"
                  >
                    {value}
                  </a>
                ) : (
                  <LinkifiedText text={value} />
                )}
              </dd>
            </div>
          );
        })}
      </dl>
      <ProfileEntries userId={profile.id} />
      <SupportRequest freelancerId={profile.id} role={profile.role} />
      <PublicReviews userId={profile.id} />
    </section>
  );
}

const ENTRY_LABEL: Record<string, string> = {
  education: "학력",
  certificate: "자격",
  award: "수상",
  portfolio: "작품",
};

async function ProfileEntries({ userId }: { userId: string }) {
  const supabase = await createClient();
  const { data } = await supabase.from("profile_entries").select("id, kind, title, detail, year").eq("user_id", userId).is("deleted_at", null).order("year", { ascending: false });
  if (!data?.length) return null;
  return (
    <ul className="mt-8 space-y-2 text-sm">
      {data.map((entry) => (
        <li key={entry.id}>
          <span className="text-slate-500">{ENTRY_LABEL[entry.kind] ?? entry.kind}</span> · {entry.title}
          {entry.year ? ` (${entry.year})` : ""}
          {entry.detail ? (
            <span className="block text-slate-600">
              <LinkifiedText text={entry.detail} />
            </span>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

async function SupportRequest({ freelancerId, role }: { freelancerId: string; role: string | null }) {
  if (role !== "freelancer") return null;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: projects } = await supabase.from("projects").select("id, title").eq("client_id", user.id).eq("status", "recruiting").is("deleted_at", null);
  return <RequestForm freelancerId={freelancerId} projects={projects ?? []} />;
}
