import { redirect } from "next/navigation";

export default function AdminTaxPage() {
  redirect("/admin/tables/tax_invoice_requests");
}
