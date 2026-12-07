"use client";

import Link, { useLinkStatus } from "next/link";

export function ProjectDetailLink({ id, title }: { id: string; title: string }) {
  return (
    <Link href={`/projects/${id}`}
      className="after:absolute after:inset-0 after:rounded-xl hover:underline focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-teal-700">
      {title}<NavigationStatus />
    </Link>
  );
}

function NavigationStatus() {
  const { pending } = useLinkStatus();
  return <span role="status" className="ml-2 inline-block text-xs font-medium text-teal-800">{pending ? "상세 여는 중…" : "상세 보기 →"}</span>;
}
