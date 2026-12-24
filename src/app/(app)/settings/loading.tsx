import { PageSkeleton } from "@/app/components/RouteError";

export default function Loading() {
  return <PageSkeleton label="Loading settings…" rows={4} />;
}
