import { Suspense } from "react";
import { ClientQaRouteLoader } from "@/components/ClientQaRouteLoader";

export default function ClientQaPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--br-bg)] flex items-center justify-center text-sm text-[var(--br-muted)]">
          Loading clarification sheet...
        </div>
      }
    >
      <ClientQaRouteLoader />
    </Suspense>
  );
}
