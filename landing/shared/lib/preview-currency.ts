export function appendPreviewCurrency(url: string, currencyCode?: string | null) {
  const normalizedCode = String(currencyCode || "").trim().toUpperCase();

  if (!url || !normalizedCode) {
    return url;
  }

  const separator = url.includes("?") ? "&" : "?";
  return `${url}${separator}preview_currency=${encodeURIComponent(normalizedCode)}`;
}
