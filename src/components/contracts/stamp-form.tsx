"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, CheckCircle2, Lock, ShieldCheck, Upload, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { commitStampUrl } from "@/app/contracts/actions";

type StampAnalysis = {
  status: "idle" | "checking" | "pass" | "fail";
  headline: string;
  detail: string;
  redRatio: number;
  bgRatio: number;
};

const INITIAL_ANALYSIS: StampAnalysis = {
  status: "idle",
  headline: "",
  detail: "",
  redRatio: 0,
  bgRatio: 0,
};

function analyzeStampImage(file: File): Promise<StampAnalysis> {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      try {
        const w = img.naturalWidth || 1;
        const h = img.naturalHeight || 1;
        const aspectRatio = Math.min(w, h) / Math.max(w, h);

        const maxDim = 140;
        const scale = Math.min(1, maxDim / Math.max(w, h));
        const cw = Math.max(1, Math.round(w * scale));
        const ch = Math.max(1, Math.round(h * scale));

        const canvas = document.createElement("canvas");
        canvas.width = cw;
        canvas.height = ch;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve({
            status: "pass",
            headline: "도장 이미지 형식 확인됨",
            detail: "브라우저 캔버스 미지원 환경으로 기본 검증을 통과했습니다.",
            redRatio: 0,
            bgRatio: 0,
          });
          return;
        }
        ctx.drawImage(img, 0, 0, cw, ch);
        const { data } = ctx.getImageData(0, 0, cw, ch);
        const total = cw * ch;

        let redInkPixels = 0;
        let bgOrTransparentPixels = 0;
        let darkInkPixels = 0;
        let colorfulNonRedPixels = 0;

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const a = data[i + 3];

          if (a < 40) {
            bgOrTransparentPixels += 1;
            continue;
          }
          if (r > 225 && g > 225 && b > 225) {
            bgOrTransparentPixels += 1;
            continue;
          }
          // Vermilion / Crimson / Red seal ink detection
          if (r > 120 && r - g > 38 && r - b > 35) {
            redInkPixels += 1;
            continue;
          }
          // Black/navy ink stamp or signature
          if (r < 90 && g < 90 && b < 110 && Math.max(r, g, b) - Math.min(r, g, b) < 35) {
            darkInkPixels += 1;
            continue;
          }
          // Other saturated photo colors (blue sky, green foliage, skin tones, etc.)
          if (Math.max(r, g, b) - Math.min(r, g, b) > 35) {
            colorfulNonRedPixels += 1;
          }
        }

        const redRatio = Math.round((redInkPixels / total) * 1000) / 10;
        const bgRatio = Math.round((bgOrTransparentPixels / total) * 1000) / 10;
        const darkRatio = Math.round((darkInkPixels / total) * 1000) / 10;
        const nonRedColorRatio = Math.round((colorfulNonRedPixels / total) * 1000) / 10;

        // Pass criteria:
        // 1) Square-ish or seal aspect ratio (>= 0.42)
        // 2) Either has clear red seal ink (>= 1.5%) OR clean dark seal/signature on white/transparent background (bg >= 35% & dark >= 1.5% & low photo color)
        const hasRedSeal = redRatio >= 1.5 && nonRedColorRatio < 35;
        const hasDarkSeal = darkRatio >= 1.5 && bgRatio >= 35 && nonRedColorRatio < 20;
        const goodRatio = aspectRatio >= 0.42;

        if (goodRatio && (hasRedSeal || hasDarkSeal)) {
          resolve({
            status: "pass",
            headline: hasRedSeal
              ? `도장 인영 판별 완료 (붉은 인주 ${redRatio}% · 여백 ${bgRatio}%)`
              : `직인·서명 인영 판별 완료 (여백 ${bgRatio}%)`,
            detail: "계약서에 날인하기 적합한 도장 이미지로 확인되었습니다.",
            redRatio,
            bgRatio,
          });
        } else {
          resolve({
            status: "fail",
            headline: "도장 이미지가 아닌 일반 사진으로 판별되었습니다.",
            detail:
              aspectRatio < 0.42
                ? "이미지 비율이 도장(정방형·원형)에 맞지 않습니다. 도장 부분만 잘라서 올려 주세요."
                : "흰 배경 또는 투명 배경 위에 붉은 인주·선명한 직인이 찍힌 도장 이미지를 올려 주세요.",
            redRatio,
            bgRatio,
          });
        }
      } finally {
        URL.revokeObjectURL(url);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve({
        status: "fail",
        headline: "이미지를 읽을 수 없습니다.",
        detail: "손상되지 않은 png, jpg, webp 파일을 선택해 주세요.",
        redRatio: 0,
        bgRatio: 0,
      });
    };
    img.src = url;
  });
}

export function StampForm({
  contractId,
  existingStampUrl,
}: {
  contractId: string;
  existingStampUrl?: string | null;
}) {
  const [registeredUrl, setRegisteredUrl] = useState<string | null>(existingStampUrl ?? null);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<StampAnalysis>(INITIAL_ANALYSIS);
  const [modalOpen, setModalOpen] = useState(false);
  const [acknowledged, setAcknowledged] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  async function onFileChange(e: ChangeEvent<HTMLInputElement>) {
    setError("");
    setAcknowledged(false);
    const chosen = e.target.files?.[0];
    if (!chosen) {
      setFile(null);
      setPreviewUrl(null);
      setAnalysis(INITIAL_ANALYSIS);
      return;
    }
    if (chosen.size > 2_000_000) {
      setError("2MB 이하의 png, jpg, webp 파일만 올릴 수 있습니다.");
      setFile(null);
      setPreviewUrl(null);
      setAnalysis(INITIAL_ANALYSIS);
      return;
    }
    if (!["image/png", "image/jpeg", "image/webp"].includes(chosen.type)) {
      setError("png, jpg, webp 형식의 도장 이미지만 올릴 수 있습니다.");
      setFile(null);
      setPreviewUrl(null);
      setAnalysis(INITIAL_ANALYSIS);
      return;
    }

    setFile(chosen);
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(chosen);
    });
    setAnalysis({ status: "checking", headline: "도장 이미지를 판별하고 있습니다…", detail: "", redRatio: 0, bgRatio: 0 });
    const result = await analyzeStampImage(chosen);
    setAnalysis(result);
  }

  async function handleConfirmUpload() {
    if (!file || !acknowledged || uploading) return;
    setUploading(true);
    setError("");
    try {
      // 1. Request Presigned Upload URL from server
      const presignRes = await fetch(`/api/contracts/${contractId}/stamp-presign`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contentType: file.type, fileSize: file.size }),
      });
      const presign = (await presignRes.json().catch(() => null)) as {
        path?: string;
        token?: string;
        publicUrl?: string;
        error?: string;
      } | null;

      if (!presignRes.ok || !presign?.path || !presign?.token || !presign?.publicUrl) {
        setError(presign?.error ?? "Presigned URL을 발급하지 못했습니다.");
        setUploading(false);
        setModalOpen(false);
        return;
      }

      // 2. Upload directly to Supabase Storage using Presigned Upload Token
      const supabase = createClient();
      const { error: uploadError } = await supabase.storage
        .from("stamps")
        .uploadToSignedUrl(presign.path, presign.token, file, {
          contentType: file.type,
        });

      if (uploadError) {
        setError("스토리지 업로드에 실패했습니다. 잠시 뒤 다시 시도해 주세요.");
        setUploading(false);
        setModalOpen(false);
        return;
      }

      // 3. Commit public URL on the contract record
      const commitRes = await commitStampUrl(contractId, presign.publicUrl);
      if (commitRes.error) {
        setError(commitRes.error);
        setUploading(false);
        setModalOpen(false);
        return;
      }

      setRegisteredUrl(presign.publicUrl);
      setModalOpen(false);
      setFile(null);
    } catch {
      setError("도장 등록 중 네트워크 오류가 발생했습니다. 다시 시도해 주세요.");
      setModalOpen(false);
    } finally {
      setUploading(false);
    }
  }

  if (registeredUrl) {
    return (
      <section className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-950">
              <Lock size={15} aria-hidden="true" />
              도장 이미지 등록 완료 (교체 불가)
            </p>
            <p className="text-xs leading-5 text-emerald-900/80">
              계약 위·변조 방지를 위해 등록된 도장은 교체하거나 삭제할 수 없습니다. 인쇄용 계약서에 함께 날인됩니다.
            </p>
          </div>
          <figure className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-emerald-200 bg-white p-1.5 shadow-xs">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={registeredUrl}
              alt="등록된 계약 도장"
              width={72}
              height={72}
              className="h-full w-full object-contain"
            />
          </figure>
        </div>
      </section>
    );
  }

  return (
    <section className="mt-4 space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
      <div>
        <p className="text-sm font-bold text-wb-ink">도장 이미지</p>
        <p className="mt-1 text-xs leading-5 text-slate-500">
          화면 서명은 그대로 두고, 서명 옆에 날인할 도장 이미지만 추가합니다. (png, jpg, webp · 2MB 이하 · 1회 등록 후 교체 불가)
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={onFileChange}
          className="text-xs text-slate-700 file:mr-3 file:rounded-full file:border file:border-slate-300 file:bg-slate-50 file:px-3.5 file:py-1.5 file:text-xs file:font-semibold file:text-slate-800 hover:file:bg-slate-100"
        />
        <button
          type="button"
          disabled={!file || analysis.status !== "pass" || uploading}
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Upload size={13} aria-hidden="true" />
          도장 올리기
        </button>
      </div>

      {/* Live Stamp Verification Feedback */}
      {analysis.status !== "idle" && (
        <div
          role="status"
          className={`flex flex-wrap items-center gap-3 rounded-xl border p-3.5 text-xs ${
            analysis.status === "pass"
              ? "border-emerald-200 bg-emerald-50 text-emerald-950"
              : analysis.status === "fail"
                ? "border-rose-200 bg-rose-50 text-rose-900"
                : "border-slate-200 bg-slate-50 text-slate-700"
          }`}
        >
          {previewUrl && (
            <figure className="h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-black/10 bg-white p-1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={previewUrl} alt="선택한 도장 미리보기" className="h-full w-full object-contain" />
            </figure>
          )}
          <div className="min-w-0 flex-1 space-y-0.5">
            <p className="inline-flex items-center gap-1.5 font-bold">
              {analysis.status === "pass" ? (
                <CheckCircle2 size={15} className="text-emerald-600" aria-hidden="true" />
              ) : analysis.status === "fail" ? (
                <AlertTriangle size={15} className="text-rose-600" aria-hidden="true" />
              ) : null}
              <span>{analysis.headline}</span>
            </p>
            {analysis.detail && <p className="text-[11px] opacity-85">{analysis.detail}</p>}
          </div>
        </div>
      )}

      {error && (
        <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
          {error}
        </p>
      )}

      {/* Centered Irreplaceable Stamp Confirmation Modal */}
      {modalOpen &&
        previewUrl &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="stamp-confirm-title"
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
            onClick={() => !uploading && setModalOpen(false)}
          >
            <div
              className="relative my-auto w-full max-w-md rounded-3xl border border-wb-line bg-white p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => !uploading && setModalOpen(false)}
                aria-label="닫기"
                className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100"
              >
                <X size={16} />
              </button>

              <div className="flex items-center gap-2 text-wb-coral">
                <ShieldCheck size={20} aria-hidden="true" />
                <span className="text-xs font-extrabold tracking-wide">도장 최종 등록 확인</span>
              </div>

              <h3 id="stamp-confirm-title" className="mt-2 text-lg font-extrabold text-wb-ink">
                올린 도장 이미지를 다시 한 번 확인해 주세요
              </h3>

              <div className="mt-4 flex flex-col items-center rounded-2xl border border-wb-line bg-wb-cream/60 p-5">
                <figure className="flex h-32 w-32 items-center justify-center overflow-hidden rounded-2xl border border-wb-line bg-white p-2 shadow-xs">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewUrl}
                    alt="등록할 도장 이미지 확인"
                    className="h-full w-full object-contain"
                  />
                </figure>
                <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-bold text-emerald-900">
                  <CheckCircle2 size={13} aria-hidden="true" />
                  {analysis.headline}
                </span>
              </div>

              <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-5 text-amber-950">
                <p className="font-bold">⚠️ 등록 후에는 교체하거나 삭제할 수 없습니다</p>
                <p className="mt-1">
                  계약 문서의 무결성을 위해 도장은 1회만 등록할 수 있으며, Presigned URL을 통해 보안 스토리지에 안전하게 저장됩니다.
                </p>
              </div>

              <label className="mt-4 flex cursor-pointer items-start gap-2.5 text-xs font-semibold text-wb-ink">
                <input
                  type="checkbox"
                  checked={acknowledged}
                  onChange={(e) => setAcknowledged(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-wb-coral"
                />
                <span>위 도장 이미지를 확인했으며, 등록 이후 교체할 수 없음에 동의합니다.</span>
              </label>

              <div className="mt-5 flex items-center justify-end gap-2">
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => setModalOpen(false)}
                  className="rounded-full border border-wb-line bg-white px-4 py-2.5 text-xs font-bold text-wb-ink hover:bg-wb-cream"
                >
                  취소
                </button>
                <button
                  type="button"
                  disabled={!acknowledged || uploading}
                  onClick={handleConfirmUpload}
                  className="rounded-full bg-wb-coral px-5 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-wb-coral-hover disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {uploading ? "보안 업로드 중…" : "확인 · 이 도장으로 최종 등록"}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
