import { Suspense } from "react";
import StorePreviewPageClient from "../../components/preview/StorePreviewPageClient";

export default function TemplatePreviewPage() {
  return (
    <Suspense fallback={null}>
      <StorePreviewPageClient />
    </Suspense>
  );
}
