import { Suspense } from "react";
import { TransferPage } from "@/features/inventory/transfer-page";

export default function Page() {
  return (
    <Suspense fallback={<div className="text-sm text-slate-500">Loading transfer module...</div>}>
      <TransferPage />
    </Suspense>
  );
}
