import { PageHeader } from "@/components/layout/page-header";
import { ContentGeneratorClient } from "@/components/generate/content-generator-client";

export default function ContentGeneratorPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Generate"
        title="Content Generator"
        description="Generate Vietnamese social captions through server-side ShopAIKey provider configs."
      />
      <ContentGeneratorClient />
    </div>
  );
}
