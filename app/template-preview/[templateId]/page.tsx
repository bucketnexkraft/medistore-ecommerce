import TemplatePreviewContent from "@/components/ecommerce/TemplatePreviewContent";
import StorefrontInitialPreloader from "@/components/common/StorefrontInitialPreloader";

export async function generateStaticParams() {
	return [];
}

export default async function TemplatePreviewPage({
	params,
	searchParams,
}: {
	params: Promise<{ templateId: string }>;
	searchParams: Promise<{ preview_page?: string | string[] }>;
}) {
	const { templateId } = await params;
	const query = await searchParams;
	const previewPage = Array.isArray(query?.preview_page)
		? query.preview_page[0]
		: query?.preview_page;

	return (
		<>
			<TemplatePreviewContent templateId={templateId} pageSlug={previewPage} />
			<StorefrontInitialPreloader />
		</>
	);
}
