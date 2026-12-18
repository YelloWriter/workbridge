"use client";

import { useState } from "react";
import { Maximize2 } from "lucide-react";
import { DetailModal } from "@/components/ui/detail-modal";
import { LinkifiedText } from "@/components/ui/linkified-text";
import { PRIORITY_LABELS, type BlueprintFeature } from "@/components/studio/blueprint-schema";

export function ProjectDescriptionCard({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  const [open, setOpen] = useState(false);
  const isLong = description.length > 260 || description.split("\n").length > 5;

  return (
    <>
      <section className="wb-card mt-6 p-6">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-wb-ink">프로젝트 설명</h2>
          {isLong && (
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="inline-flex items-center gap-1 rounded-full bg-wb-cream px-3 py-1 text-xs font-semibold text-wb-coral transition hover:bg-[#fde5df]"
            >
              전체 보기 <Maximize2 size={12} aria-hidden="true" />
            </button>
          )}
        </div>
        <p
          className={`mt-3 whitespace-pre-wrap break-words text-sm leading-7 text-wb-ink/90 ${
            isLong ? "line-clamp-5" : ""
          }`}
        >
          {isLong ? description : <LinkifiedText text={description} />}
        </p>
      </section>

      <DetailModal open={open} onClose={() => setOpen(false)} title={`${title} · 상세 설명`}>
        <p className="whitespace-pre-wrap break-words text-sm leading-7 text-wb-ink">
          <LinkifiedText text={description} />
        </p>
      </DetailModal>
    </>
  );
}

export function ProjectFeaturesGrid({ features }: { features: BlueprintFeature[] }) {
  const [selected, setSelected] = useState<BlueprintFeature | null>(null);
  if (!features.length) return null;

  return (
    <>
      <section className="wb-surface mt-6 p-6">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-wb-ink">이번 출시에서 만들 핵심 기능</h2>
          <span className="text-xs font-semibold text-wb-muted">총 {features.length}개</span>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {features.map((f, idx) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setSelected(f)}
              className="wb-card-interactive flex flex-col justify-between p-4 text-left"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-wb-forest px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                    {f.req_code || `F-${String(idx + 1).padStart(2, "0")}`}
                  </span>
                  <span className="rounded-full bg-wb-cream px-2 py-0.5 text-[10px] font-semibold text-wb-coral">
                    {PRIORITY_LABELS[f.priority]}
                  </span>
                </div>
                <p className="mt-2.5 text-sm font-bold text-wb-ink">{f.name}</p>
                <p className="mt-1 line-clamp-2 text-xs leading-5 text-wb-muted">{f.scope}</p>
              </div>
              <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-wb-coral">
                상세 명세 보기 <Maximize2 size={11} aria-hidden="true" />
              </span>
            </button>
          ))}
        </div>
      </section>

      <DetailModal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.name ?? ""}
        badge={
          selected && (
            <span className="rounded-full bg-[#fff4f1] px-2.5 py-0.5 text-[11px] font-semibold text-wb-coral">
              {PRIORITY_LABELS[selected.priority]}
            </span>
          )
        }
      >
        {selected && (
          <div className="space-y-3 text-sm">
            <div className="wb-card p-4">
              <p className="text-xs font-bold text-wb-muted">개발 범위</p>
              <p className="mt-1.5 leading-6 text-wb-ink">{selected.scope}</p>
            </div>
            {(selected.precondition || selected.data_inputs || selected.edge_cases) && (
              <dl className="grid gap-3 sm:grid-cols-3 text-xs">
                <div className="wb-surface p-3.5">
                  <dt className="font-bold text-wb-ink">선행 조건</dt>
                  <dd className="mt-1 text-wb-muted">{selected.precondition || "없음"}</dd>
                </div>
                <div className="wb-surface p-3.5">
                  <dt className="font-bold text-wb-ink">입력 · 데이터</dt>
                  <dd className="mt-1 text-wb-muted">{selected.data_inputs || "없음"}</dd>
                </div>
                <div className="wb-surface p-3.5">
                  <dt className="font-bold text-wb-ink">예외 처리</dt>
                  <dd className="mt-1 text-wb-muted">{selected.edge_cases || "없음"}</dd>
                </div>
              </dl>
            )}
          </div>
        )}
      </DetailModal>
    </>
  );
}
