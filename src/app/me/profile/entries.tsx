"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { addProfileEntry, hideProfileEntry } from "@/app/me/profile/entry-actions";

const KINDS = [
  { id: "education", label: "학력" },
  { id: "certificate", label: "자격" },
  { id: "award", label: "수상" },
  { id: "portfolio", label: "작품" },
] as const;

type Entry = { id: string; kind: string; title: string; detail: string | null; year: number | null };

export function ProfileEntries({ userId, freelancer }: { userId: string; freelancer: boolean }) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    const supabase = createClient();
    void supabase.from("profile_entries").select("id, kind, title, detail, year").eq("user_id", userId).is("deleted_at", null).order("created_at", { ascending: false })
      .then(({ data, error: loadError }) => {
        if (loadError) setError("추가 정보를 불러오지 못했습니다. 0101 SQL을 실행해 주세요.");
        else setEntries(data ?? []);
      });
  }, [userId]);
  if (!freelancer) return null;
  return (
    <section className="mt-10 space-y-4">
      <h2 className="text-lg font-semibold">학력, 자격, 수상, 작품</h2>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <ul className="space-y-2 text-sm">
        {entries.map((entry) => (
          <li key={entry.id} className="flex items-start justify-between gap-3 rounded-lg border border-slate-200 p-3">
            <span>{KINDS.find((kind) => kind.id === entry.kind)?.label} · {entry.title}{entry.year ? ` (${entry.year})` : ""}</span>
            <button type="button" className="text-xs text-slate-500 underline" onClick={() => void hideProfileEntry(entry.id).then(() => setEntries((rows) => rows.filter((row) => row.id !== entry.id)))}>숨기기</button>
          </li>
        ))}
      </ul>
      <form className="grid gap-2 sm:grid-cols-2" onSubmit={async (event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const result = await addProfileEntry(form);
        setError(result.error ?? "");
        if (!result.error) event.currentTarget.reset();
        const supabase = createClient();
        const { data } = await supabase.from("profile_entries").select("id, kind, title, detail, year").eq("user_id", userId).is("deleted_at", null).order("created_at", { ascending: false });
        setEntries(data ?? []);
      }}>
        <select name="kind" className="rounded-md border border-slate-300 px-3 py-2 text-sm">
          {KINDS.map((kind) => <option key={kind.id} value={kind.id}>{kind.label}</option>)}
        </select>
        <input name="title" required maxLength={80} placeholder="제목" className="rounded-md border border-slate-300 px-3 py-2 text-sm" />
        <input name="detail" maxLength={300} placeholder="설명" className="rounded-md border border-slate-300 px-3 py-2 text-sm" />
        <input name="year" inputMode="numeric" placeholder="연도" className="rounded-md border border-slate-300 px-3 py-2 text-sm" />
        <button className="rounded-md bg-slate-900 px-3 py-2 text-sm text-white sm:col-span-2">추가</button>
      </form>
    </section>
  );
}
