import { Suspense } from "react";
import StorePreviewPageClient from "../../../components/preview/StorePreviewPageClient";

export default function StorePreviewPage() {
  return (
    <Suspense fallback={null}>
      <StorePreviewPageClient />
    </Suspense>
  );
}
