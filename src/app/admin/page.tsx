import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { requireAdmin } from "@/lib/admin";

const LINKS = [
  { href: "/admin/support", title: "고객센터 글", body: "문의로 남긴 이름, 이메일, 내용" },
  { href: "/admin/tax-invoices", title: "세금계산서 신청", body: "사업자 이름과 받을 이메일" },
  { href: "/admin/refunds", title: "환불된 결제", body: "환불 상태로 바뀐 결제" },
];

export default function AdminHomePage() {
  return (
    <Suspense fallback={<p className="p-8 text-center text-slate-500">관리 목록을 준비하고 있습니다.</p>}>
      <AdminHome />
    </Suspense>
  );
}

async function AdminHome() {
  await connection();
  const { user, allowed } = await requireAdmin();
  if (!user) redirect("/login?next=/admin");
  if (!allowed) return <p className="wb-page py-14">이 목록은 팀에서 정한 계정만 볼 수 있습니다.</p>;

  return (
    <main className="wb-page py-14">
      <h1 className="text-3xl font-semibold">관리 목록</h1>
      <p className="mt-2 text-sm text-slate-600">창고 표를 열지 않고 세 가지만 봅니다. 여기서 수정하거나 지우지는 않습니다.</p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-3">
        {LINKS.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="block rounded-2xl border border-slate-200 p-5 hover:border-slate-400">
              <h2 className="font-semibold">{link.title}</h2>
              <p className="mt-2 text-sm text-slate-600">{link.body}</p>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
