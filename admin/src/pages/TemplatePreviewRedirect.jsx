import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getPublicEcommerceTemplatePreviewByToken } from "../api/ecommerceSetup";
import FullPageLoader from "../components/common/FullPageLoader";
import NotFound from "../components/common/NotFound";

export default function TemplatePreviewRedirect() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("template_id");
  const previewPage = searchParams.get("preview_page");
  const [failedToken, setFailedToken] = useState(null);

  useEffect(() => {
    if (!token) return;

    const controller = new AbortController();

    getPublicEcommerceTemplatePreviewByToken(token, controller.signal)
      .then((preview) => {
        if (controller.signal.aborted) return;

        const target = new URL(preview.data.template.demo_preview_url);
        const { origin, pathname } = window.location;
        if (
          !["http:", "https:"].includes(target.protocol) ||
          (target.origin === origin && target.pathname === pathname)
        ) {
          setFailedToken(token);
          return;
        }

        if (previewPage) target.searchParams.set("preview_page", previewPage);
        window.location.replace(target.href);
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailedToken(token);
      });

    return () => controller.abort();
  }, [token, previewPage]);

  return !token || failedToken === token
    ? <NotFound />
    : <FullPageLoader label="Opening template preview…" />;
}
