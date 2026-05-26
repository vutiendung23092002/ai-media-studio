import { PageHeader } from "@/components/layout/page-header";
import { LibraryClient } from "@/components/library/library-client";

export default function LibraryPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Library"
        title="Media Library"
        description="Read and edit Google Sheet media rows synced from Drive uploads."
      />
      <LibraryClient />
    </div>
  );
}
