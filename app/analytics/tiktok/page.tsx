import { Search } from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const metrics = ["Followers", "Likes", "Videos", "Total Views"];

export default function TikTokAnalyticsPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Analytics"
        title="TikTok Dashboard"
        description="Public profile lookup and authorized analytics are separate integration tracks. Phase 1 only prepares the dashboard surface."
      />

      <Card className="mb-5">
        <div className="grid gap-3 md:grid-cols-[1fr_auto]">
          <Input
            label="Username or channel URL"
            placeholder="@username"
            disabled
          />
          <Button
            type="button"
            icon={<Search size={16} />}
            disabled
            className="self-end"
          >
            Lookup
          </Button>
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <Card key={metric}>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-textMuted">
              {metric}
            </p>
            <p className="mt-3 font-heading text-3xl font-bold text-textMain">
              --
            </p>
          </Card>
        ))}
      </div>

      <Card className="mt-5">
        <div className="grid min-h-80 place-items-center rounded-lg border border-dashed border-panelBorder bg-black/20 text-sm uppercase tracking-[0.14em] text-textMuted">
          Chart and video table
        </div>
      </Card>
    </div>
  );
}
