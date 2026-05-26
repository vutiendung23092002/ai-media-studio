import { PageHeader } from "@/components/layout/page-header";
import { TryOnForm } from "@/components/generate/try-on-form";

export default function ImageGeneratorPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Generate"
        title="AI Fashion Virtual Try-On"
        description="Chọn người mẫu, upload ảnh sản phẩm, thêm bối cảnh optional và tạo ảnh thời trang 16:9 qua server-side ShopAIKey."
      />
      <TryOnForm />
    </div>
  );
}
