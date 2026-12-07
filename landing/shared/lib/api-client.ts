export type PaymentScope = "plan_purchase" | "ecommerce_order";

export const withPaymentScopeHeaders = (
	headers: HeadersInit | undefined,
	paymentScope: PaymentScope,
) => {
	const mergedHeaders: Record<string, string> = {};

	if (headers instanceof Headers) {
		headers.forEach((value, key) => {
			mergedHeaders[key] = value;
		});
	} else if (Array.isArray(headers)) {
		for (const [key, value] of headers) {
			mergedHeaders[key] = value;
		}
	} else if (headers && typeof headers === "object") {
		for (const [key, value] of Object.entries(headers)) {
			if (typeof value !== "undefined") {
				mergedHeaders[key] = String(value);
			}
		}
	}

	if (!("Accept" in mergedHeaders) && !("accept" in mergedHeaders)) {
		mergedHeaders.Accept = "application/json";
	}

	return {
		...mergedHeaders,
		"X-Payment-Scope": paymentScope,
	};
};
