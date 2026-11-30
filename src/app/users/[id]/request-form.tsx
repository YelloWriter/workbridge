"use client";

import { useState } from "react";
import { requestApplication } from "@/app/projects/request-actions";

export function RequestForm({ freelancerId, projects }: { freelancerId: string; projects: { id: string; title: string }[] }) {
  const [error, setError] = useState("");
  if (projects.length === 0) return <p className="mt-6 text-sm text-slate-500">모집 중인 내 프로젝트가 있으면 지원을 요청할 수 있습니다.</p>;
  return (
    <form className="mt-6 space-y-2" onSubmit={async (event) => {
      event.preventDefault();
      const result = await requestApplication(new FormData(event.currentTarget));
      setError(result.error ?? (result.ok ? "요청을 보냈습니다." : ""));
    }}>
      <input type="hidden" name="freelancer_id" value={freelancerId} />
      <select name="project_id" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm">
        {projects.map((project) => <option key={project.id} value={project.id}>{project.title}</option>)}
      </select>
      <textarea name="message" required maxLength={500} placeholder="지원 요청 내용" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" rows={3} />
      <button className="rounded-md bg-slate-900 px-3 py-2 text-sm text-white">지원 요청</button>
      {error && <p className="text-sm text-slate-600">{error}</p>}
    </form>
  );
}
