import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export default function TtsPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Generate"
        title="Text To Speech"
        description="TTS form shell is ready for Vietnamese voice generation once provider routes are added."
      />

      <div className="grid gap-5 xl:grid-cols-[520px_1fr]">
        <Card>
          <div className="grid gap-4">
            <Textarea
              label="Script"
              placeholder="Nhap noi dung tieng Viet"
              disabled
            />
            <Select label="Voice" disabled>
              <option>Default Vietnamese voice</option>
            </Select>
            <Button type="button" disabled>
              Generate Audio
            </Button>
          </div>
        </Card>

        <Card>
          <div className="grid min-h-72 place-items-center rounded-lg border border-dashed border-panelBorder bg-black/20 text-sm uppercase tracking-[0.14em] text-textMuted">
            Audio preview
          </div>
        </Card>
      </div>
    </div>
  );
}
