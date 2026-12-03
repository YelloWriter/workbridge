import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { AdminNav } from "./nav";
import "./admin.css";

export const metadata: Metadata = {
  title: "관리 · WorkBridge",
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="wb-admin">
      <Suspense fallback={<div className="wb-admin-frame is-solo"><p className="wb-admin-wait">관리 화면을 준비하고 있습니다.</p></div>}>
        <AdminShell>{children}</AdminShell>
      </Suspense>
    </div>
  );
}

async function AdminShell({ children }: { children: React.ReactNode }) {
  await connection();
  const gate = await requireAdmin();
  const open = Boolean(gate.user && gate.allowed);

  return (
    <div className={open ? "wb-admin-frame" : "wb-admin-frame is-solo"}>
      {open ? <AdminNav /> : null}
      <div className="wb-admin-main">{children}</div>
    </div>
  );
}
