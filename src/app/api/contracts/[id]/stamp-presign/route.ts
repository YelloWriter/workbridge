import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { serviceClient } from "@/lib/admin";

const ALLOWED_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id: contractId } = await context.params;
  if (!UUID_RE.test(contractId)) {
    return NextResponse.json({ error: "올바른 계약이 아닙니다." }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as {
    contentType?: string;
    fileSize?: number;
  } | null;

  const contentType = String(body?.contentType ?? "");
  const fileSize = Number(body?.fileSize ?? 0);

  if (!ALLOWED_TYPES.has(contentType)) {
    return NextResponse.json({ error: "png, jpg, webp 이미지만 등록할 수 있습니다." }, { status: 400 });
  }
  if (!Number.isFinite(fileSize) || fileSize <= 0 || fileSize > 2_000_000) {
    return NextResponse.json({ error: "도장 이미지는 2MB 이하만 올릴 수 있습니다." }, { status: 400 });
  }

  const { data: contract } = await supabase
    .from("contracts")
    .select("id, client_id, freelancer_id, client_stamp_url, freelancer_stamp_url")
    .eq("id", contractId)
    .is("deleted_at", null)
    .maybeSingle();

  if (!contract || (contract.client_id !== user.id && contract.freelancer_id !== user.id)) {
    return NextResponse.json({ error: "이 계약의 당사자만 도장을 등록할 수 있습니다." }, { status: 403 });
  }

  const existingStamp =
    contract.client_id === user.id ? contract.client_stamp_url : contract.freelancer_stamp_url;
  if (existingStamp) {
    return NextResponse.json(
      { error: "도장 이미지는 이미 등록되어 교체할 수 없습니다." },
      { status: 409 }
    );
  }

  const admin = serviceClient();
  if (!admin) {
    return NextResponse.json({ error: "스토리지 서명 URL 발급 설정을 확인해 주세요." }, { status: 500 });
  }

  const ext = contentType === "image/png" ? "png" : contentType === "image/webp" ? "webp" : "jpg";
  const path = `${user.id}/${contractId}-${Date.now()}.${ext}`;

  const { data: signed, error: signError } = await admin.storage
    .from("stamps")
    .createSignedUploadUrl(path, { upsert: false });

  if (signError || !signed) {
    return NextResponse.json(
      { error: "Presigned URL을 발급하지 못했습니다. 잠시 뒤 다시 시도해 주세요." },
      { status: 500 }
    );
  }

  const { data: pub } = admin.storage.from("stamps").getPublicUrl(path);

  return NextResponse.json({
    path: signed.path,
    token: signed.token,
    signedUrl: signed.signedUrl,
    publicUrl: pub.publicUrl,
  });
}
