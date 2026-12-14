import { PageShell } from "@/components/projects/ui";
import { DetailCardSkeleton } from "@/components/ui/skeleton";

export default function ProjectLoading() {
  return (
    <PageShell title="프로젝트 상세">
      <DetailCardSkeleton />
    </PageShell>
  );
}
