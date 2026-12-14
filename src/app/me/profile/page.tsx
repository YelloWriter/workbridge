import { Suspense } from "react";
import { ProfileLoader } from "@/app/me/profile/profile-loader";
import { safeNext } from "@/lib/supabase/profile";

export default function ProfilePage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  return (
    <Suspense fallback={null}>
      <ProfileContent searchParams={searchParams} />
    </Suspense>
  );
}

async function ProfileContent({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const params = await searchParams;
  return <ProfileLoader next={safeNext(params.next, "")} />;
}
