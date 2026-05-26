import { GalleryVerticalEnd } from "lucide-react";

import { Card } from "@/components/ui/card";

type EmptyStateProps = {
  title: string;
  description: string;
};

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <Card className="grid min-h-72 place-items-center border-dashed bg-white/[0.02] text-center">
      <div className="max-w-sm">
        <GalleryVerticalEnd className="mx-auto mb-4 text-neonCyan" size={30} />
        <h3 className="font-heading text-base font-bold uppercase tracking-[0.16em] text-textMain">
          {title}
        </h3>
        <p className="mt-3 text-sm leading-6 text-textMuted">{description}</p>
      </div>
    </Card>
  );
}
