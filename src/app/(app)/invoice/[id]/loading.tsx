import { PageSkeleton } from "@/app/components/RouteError";

export default function Loading() {
  return <PageSkeleton label="Loading invoice…" rows={4} />;
}
