import { Suspense } from "react";
import { ProfileLoader } from "@/app/me/profile/profile-loader";
import { safeNext } from "@/lib/supabase/profile";
import { DetailCardSkeleton } from "@/components/ui/skeleton";

export default function ProfilePage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  return (
    <Suspense fallback={<section className="mx-auto w-full max-w-2xl px-4 py-12"><DetailCardSkeleton /></section>}>
      <ProfileContent searchParams={searchParams} />
    </Suspense>
  );
}

async function ProfileContent({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const params = await searchParams;
  return <ProfileLoader next={safeNext(params.next, "")} />;
}
