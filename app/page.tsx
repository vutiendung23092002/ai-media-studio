import Link from "next/link";
import {
  AudioLines,
  BarChart3,
  Boxes,
  Clapperboard,
  FileText,
  GalleryVerticalEnd,
  Image,
} from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { buttonClassName } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const dashboardCards = [
  {
    title: "AI Model Library",
    href: "/models",
    icon: Boxes,
    accent: "text-neonCyan",
    metric: "0 profiles",
  },
  {
    title: "Content Generator",
    href: "/generate/content",
    icon: FileText,
    accent: "text-neonPurple",
    metric: "Social captions",
  },
  {
    title: "Image Try-On",
    href: "/generate/image",
    icon: Image,
    accent: "text-neonBlue",
    metric: "16:9 ready",
  },
  {
    title: "Dancing Video",
    href: "/generate/video",
    icon: Clapperboard,
    accent: "text-neonPurple",
    metric: "Video queue",
  },
  {
    title: "Text To Speech",
    href: "/generate/tts",
    icon: AudioLines,
    accent: "text-neonCyan",
    metric: "Voice setup",
  },
  {
    title: "Media Library",
    href: "/library",
    icon: GalleryVerticalEnd,
    accent: "text-neonBlue",
    metric: "0 assets",
  },
  {
    title: "TikTok Analytics",
    href: "/analytics/tiktok",
    icon: BarChart3,
    accent: "text-neonPurple",
    metric: "Public data",
  },
];

export default function DashboardPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Dashboard"
        title="Command Center"
        description="Foundation shell for model profiles, media generation workflows, library tracking, Google sync, and TikTok analytics."
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {dashboardCards.map((card) => {
          const Icon = card.icon;

          return (
            <Link
              key={card.href}
              href={card.href}
              className="group block rounded-lg focus:outline-none focus:ring-2 focus:ring-neonCyan/60"
            >
              <Card className="flex min-h-48 flex-col justify-between transition group-hover:border-neonCyan/60 group-hover:bg-white/[0.05]">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-textMuted">
                      {card.metric}
                    </p>
                    <h3 className="mt-3 font-heading text-xl font-bold uppercase tracking-[0.14em] text-textMain">
                      {card.title}
                    </h3>
                  </div>
                  <Icon className={card.accent} size={28} />
                </div>
                <span
                  className={cn(
                    buttonClassName("ghost", "mt-6 w-fit"),
                    "pointer-events-none",
                  )}
                >
                  Open
                </span>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
