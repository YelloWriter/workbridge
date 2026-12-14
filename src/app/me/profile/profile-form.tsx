"use client";

import { useActionState, useEffect, useState, useTransition, type ChangeEvent, type FormEvent } from "react";
import { Camera } from "lucide-react";
import { CATEGORIES, ROLES, SKILLS, type UserRole } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import { updateProfile, type ProfileState } from "@/app/me/profile/actions";
import { isApplicationReturnPath, type Profile } from "@/lib/supabase/profile";

export function ProfileForm({
  profile,
  next,
}: {
  profile: Profile;
  email?: string;
  next: string;
}) {
  const [state, formAction] = useActionState(updateProfile, null as ProfileState);
  const [pending, startTransition] = useTransition();
  const role: UserRole = profile.role ?? "client";
  const applying = role === "freelancer" && isApplicationReturnPath(next);
  const [uploadError, setUploadError] = useState("");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function onAvatarChange(event: ChangeEvent<HTMLInputElement>) {
    setUploadError("");
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setUploadError("이미지는 jpg, png, webp 파일이며 5MB 이하여야 합니다.");
      return;
    }
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(file);
    });
  }

  useEffect(() => {
    // A fresh document avoids reusing the previously visited incomplete-profile redirect.
    if (state?.redirectTo) window.location.assign(state.redirectTo);
  }, [state]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const file = data.get("avatar");
    setUploadError("");

    if (file instanceof File && file.size > 0) {
      const ext = file.name.split(".").pop()?.toLowerCase();
      const type =
        ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : ext === "jpg" || ext === "jpeg" ? "image/jpeg" : "";
      if (!type || file.size > 5 * 1024 * 1024) {
        setUploadError("이미지는 jpg, png, webp 파일이며 5MB 이하여야 합니다.");
        return;
      }
      const supabase = createClient();
      const path = `${profile.id}/avatar.${ext === "jpeg" ? "jpg" : ext}`;
      const { error } = await supabase.storage.from("avatars").upload(path, file, { upsert: true, contentType: type });
      if (error) {
        setUploadError("이미지를 올리지 못했습니다. 로그인한 뒤 다시 시도해 주세요.");
        return;
      }
      const { data: publicUrl } = supabase.storage.from("avatars").getPublicUrl(path);
      data.set("avatar_url", `${publicUrl.publicUrl}?v=${Date.now()}`);
    }
    data.delete("avatar");
    startTransition(() => {
      formAction(data);
    });
  }

  const currentAvatar = previewUrl || profile.avatar_url || "/images/default-avatar.png";

  return (
    <form onSubmit={onSubmit} className="mt-7 space-y-6">
      <input type="hidden" name="next" value={next} />
      <input type="hidden" name="avatar_url" defaultValue={profile.avatar_url ?? ""} />

      {/* Top Clickable Profile Avatar Uploader */}
      <div className="flex flex-col items-center gap-3 rounded-3xl border border-wb-line bg-wb-cream/60 py-6 sm:flex-row sm:px-6">
        <label className="group relative cursor-pointer">
          <div className="relative h-24 w-24 overflow-hidden rounded-full border-2 border-white bg-white shadow-md transition group-hover:scale-[1.03]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={currentAvatar}
              alt="프로필 사진"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 flex items-center justify-center bg-black/35 opacity-0 transition group-hover:opacity-100">
              <span className="text-[11px] font-bold text-white">사진 변경</span>
            </div>
          </div>
          <span
            aria-hidden="true"
            className="absolute -bottom-0.5 -right-0.5 inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-wb-coral text-white shadow-sm transition group-hover:scale-110"
          >
            <Camera size={14} />
          </span>
          <input
            name="avatar"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={onAvatarChange}
            className="sr-only"
          />
        </label>
        <div className="text-center sm:text-left">
          <p className="text-sm font-extrabold text-wb-ink">프로필 사진</p>
          <p className="mt-0.5 text-xs text-wb-muted">
            프로필 사진을 눌러 원하는 이미지로 변경할 수 있어요. (JPG · PNG · WEBP, 5MB 이하)
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-wb-line bg-wb-cream/50 px-4 py-3.5">
        <input type="hidden" name="role" value={role} />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-wb-muted">가입 역할</span>
            <span className="rounded-full bg-wb-forest px-3 py-0.5 text-xs font-bold text-white">
              {ROLES.find((item) => item.value === role)?.label ?? (role === "freelancer" ? "빌더" : "창업가")}
            </span>
          </div>
          <span className="text-[11px] text-wb-muted">처음 가입한 역할은 변경할 수 없습니다.</span>
        </div>
      </div>
      <Field label="이름" name="name" required defaultValue={profile.name ?? ""} maxLength={40} />
      <label className="block text-sm font-medium text-slate-800">
        소개
        <textarea
          name="bio"
          defaultValue={profile.bio ?? ""}
          maxLength={1000}
          rows={4}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
        />
      </label>
      {role === "client" ? (
        <>
          <Field label="회사 이름" name="company_name" defaultValue={profile.company_name ?? ""} />
          <Field label="업종" name="business_field" defaultValue={profile.business_field ?? ""} />
          <Field label="웹사이트" name="website" defaultValue={profile.website ?? ""} placeholder="https://" />
        </>
      ) : (
        <>
          <label className="block text-sm font-medium text-slate-800">
            분야
            <select
              name="category"
              required={applying}
              defaultValue={profile.category ?? ""}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            >
              <option value="">선택 안 함</option>
              {CATEGORIES.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
          </label>
          <fieldset>
            <legend className="text-sm font-medium text-slate-800">기술</legend>
            <div className="mt-2 flex flex-wrap gap-3">
              {SKILLS.map((skill) => (
                <label key={skill} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" name="skills" value={skill} defaultChecked={profile.skills?.includes(skill)} />
                  {skill}
                </label>
              ))}
            </div>
          </fieldset>
          <Field label="경력 연수" name="career_years" required={applying} defaultValue={profile.career_years?.toString() ?? ""} inputMode="numeric" />
          <Field
            label="시간당 금액 (원)"
            name="hourly_rate"
            required={applying}
            defaultValue={profile.hourly_rate != null ? profile.hourly_rate.toLocaleString("ko-KR") : ""}
            inputMode="numeric"
            formatComma
          />
          <Field label="포트폴리오 주소 (선택)" name="portfolio_url" defaultValue={profile.portfolio_url ?? ""} placeholder="https://" />
        </>
      )}
      {(state?.message || uploadError) && (
        <p className="rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-700">{uploadError || state?.message}</p>
      )}
      {applying && <p className="text-sm text-slate-600">기술은 한 개 이상 골라 주세요. 신입 경력과 협의할 시간당 금액은 0으로 입력할 수 있습니다. 포트폴리오는 나중에 추가할 수 있습니다.</p>}
      <button
        type="submit"
        disabled={pending}
        className="wb-btn-primary px-7 py-3 text-sm disabled:opacity-60"
      >
        {pending ? "저장 중…" : applying ? "저장하고 지원서 작성" : "프로필 저장"}
      </button>
    </form>
  );
}

function Field({
  label,
  name,
  defaultValue,
  required,
  maxLength,
  placeholder,
  inputMode,
  formatComma,
}: {
  label: string;
  name: string;
  defaultValue: string;
  required?: boolean;
  maxLength?: number;
  placeholder?: string;
  inputMode?: "numeric";
  formatComma?: boolean;
}) {
  const [val, setVal] = useState(defaultValue);
  return (
    <label className="block text-sm font-medium text-slate-800">
      {label}
      {formatComma ? (
        <input
          name={name}
          required={required}
          value={val}
          onChange={(e) => {
            const digits = e.target.value.replace(/[^\d]/g, "");
            setVal(digits ? Number(digits).toLocaleString("ko-KR") : "");
          }}
          maxLength={maxLength}
          placeholder={placeholder}
          inputMode={inputMode}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
        />
      ) : (
        <input
          name={name}
          required={required}
          defaultValue={defaultValue}
          maxLength={maxLength}
          placeholder={placeholder}
          inputMode={inputMode}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
        />
      )}
    </label>
  );
}
