import { redirect } from "next/navigation";

export default function AdminRefundsPage() {
  redirect("/admin/tables/payments?status=refunded");
}
