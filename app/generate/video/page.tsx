import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export default function VideoGeneratorPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Generate"
        title="Dancing Video"
        description="The video workspace is in place. Provider calls, MP3 upload, and ffmpeg muxing start in a later phase."
      />

      <div className="grid gap-5 xl:grid-cols-[420px_1fr]">
        <Card>
          <div className="grid gap-4">
            <Select label="Model Profile" disabled>
              <option>Select profile</option>
            </Select>
            <Select label="Video Model" disabled>
              <option>Configured in Settings</option>
            </Select>
            <Select label="Music" disabled>
              <option>No music</option>
              <option>Upload MP3</option>
            </Select>
            <Textarea label="Dance Prompt" disabled />
            <Button type="button" disabled>
              Generate Video
            </Button>
          </div>
        </Card>

        <Card>
          <div className="grid aspect-video place-items-center rounded-lg border border-dashed border-panelBorder bg-black/20 text-sm uppercase tracking-[0.14em] text-textMuted">
            Video preview
          </div>
        </Card>
      </div>
    </div>
  );
}
