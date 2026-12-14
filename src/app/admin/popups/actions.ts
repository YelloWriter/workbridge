"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin, serviceClient } from "@/lib/admin";

export async function createPopupAction(formData: FormData) {
  const gate = await requireAdmin();
  if (!gate.user || !gate.allowed) return;
  const db = serviceClient();
  if (!db) return;

  const title = String(formData.get("title") ?? "").trim().slice(0, 120);
  const subtitle = String(formData.get("subtitle") ?? "").trim().slice(0, 300) || null;
  const imageUrl = String(formData.get("image_url") ?? "").trim().slice(0, 500) || null;
  const htmlContent = String(formData.get("html_content") ?? "").trim().slice(0, 20000) || null;
  const linkUrl = String(formData.get("link_url") ?? "/studio").trim().slice(0, 300) || "/studio";
  const ctaLabel = String(formData.get("cta_label") ?? "자세히 보기").trim().slice(0, 60) || "자세히 보기";
  const isActive = formData.get("is_active") === "on";

  if (title.length < 2 || (!imageUrl && !htmlContent)) return;

  await db.from("site_popups").insert({
    title,
    subtitle,
    image_url: imageUrl,
    html_content: htmlContent,
    link_url: linkUrl,
    cta_label: ctaLabel,
    is_active: isActive,
  });

  revalidatePath("/admin/popups");
  revalidatePath("/");
}

export async function togglePopupActiveAction(formData: FormData) {
  const gate = await requireAdmin();
  if (!gate.user || !gate.allowed) return;
  const db = serviceClient();
  if (!db) return;

  const id = String(formData.get("id") ?? "").trim();
  const nextActive = formData.get("next_active") === "true";
  if (!id) return;

  await db
    .from("site_popups")
    .update({ is_active: nextActive, updated_at: new Date().toISOString() })
    .eq("id", id);

  revalidatePath("/admin/popups");
  revalidatePath("/");
}

export async function deletePopupAction(formData: FormData) {
  const gate = await requireAdmin();
  if (!gate.user || !gate.allowed) return;
  const db = serviceClient();
  if (!db) return;

  const id = String(formData.get("id") ?? "").trim();
  if (!id) return;

  await db
    .from("site_popups")
    .update({ is_active: false, deleted_at: new Date().toISOString() })
    .eq("id", id);

  revalidatePath("/admin/popups");
  revalidatePath("/");
}
