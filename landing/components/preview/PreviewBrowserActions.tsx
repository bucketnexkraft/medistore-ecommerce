"use client";

import Link from "next/link";
import { useEffect } from "react";
import { persistLandingStoreSelection } from "../../shared/lib/auth";

type PreviewBrowserActionsProps = {
  templateId: number | null;
  templateName: string;
  categoryId: number | null;
  categoryName: string;
  buyHref: string;
};

export default function PreviewBrowserActions({
  templateId,
  templateName,
  categoryId,
  categoryName,
  buyHref,
}: PreviewBrowserActionsProps) {
  useEffect(() => {
    persistLandingStoreSelection({
      categoryId,
      templateId,
      categoryName: categoryName || null,
      templateName: templateName || null,
    });
  }, [categoryId, categoryName, templateId, templateName]);

  return (
    <div className="preview-browser-actions">
      <Link href={buyHref} className="primary-link compact">
        Buy This Template
      </Link>
    </div>
  );
}
