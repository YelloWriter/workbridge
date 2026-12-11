import { dealStatusLabels } from "@/components/projects/model";

/** 계약·결제 화면에서 제목 아래에 둘 지금 상태와, 같은 줄에 둘 다음 행동. */
export function workPhase(input: {
  role: "client" | "freelancer";
  contractStatus: string;
  projectStatus: string;
  paymentStatus: string | null;
  mySigned?: boolean;
}) {
  const { role, contractStatus, projectStatus, paymentStatus } = input;
  const client = role === "client";
  if (contractStatus === "cancelled" || projectStatus === "cancelled" || paymentStatus === "refunded") {
    return {
      badge: paymentStatus === "refunded" ? "환불" : "취소",
      action: "이 거래는 종료되었습니다.",
    };
  }
  if (paymentStatus === "paid_out") {
    return {
      badge: "정산 완료",
      action: client ? "리뷰를 작성해 주세요." : "정산 내역을 확인하고 리뷰를 남겨 주세요.",
    };
  }
  if (projectStatus === "delivered") {
    return {
      badge: dealStatusLabels.delivered,
      action: client ? "완료 승인을 해 주세요." : "의뢰인의 완료 승인을 기다리는 중입니다.",
    };
  }
  if (projectStatus === "in_progress" && paymentStatus === "paid") {
    return {
      badge: "작업 중",
      action: client ? "프리랜서가 작업을 진행하고 있습니다." : "작업을 시작하세요.",
    };
  }
  if (projectStatus === "completed") {
    return {
      badge: "완료",
      action: client ? "리뷰를 작성해 주세요." : "정산 내역을 확인해 주세요.",
    };
  }
  if (contractStatus === "signed") {
    return {
      badge: "결제 대기",
      action: client ? "결제를 진행해 주세요." : "의뢰인 결제 대기",
    };
  }
  if (contractStatus === "signing") {
    return {
      badge: "서명 중",
      action: input.mySigned ? "상대방의 서명을 기다리는 중입니다." : "계약서에 서명해 주세요.",
    };
  }
  if (contractStatus === "negotiating") {
    return {
      badge: "금액 합의 중",
      action: client ? "프리랜서의 금액 동의를 기다리는 중입니다." : "금액에 동의해 주세요.",
    };
  }
  return { badge: dealStatusLabels[contractStatus] ?? contractStatus, action: "계약 내용을 확인해 주세요." };
}
