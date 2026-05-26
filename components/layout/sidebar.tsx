"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AudioLines,
  BarChart3,
  Boxes,
  Clapperboard,
  FileText,
  GalleryVerticalEnd,
  Image,
  LayoutDashboard,
  Settings,
  Sparkles,
} from "lucide-react";

import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/models", label: "Models", icon: Boxes },
  { href: "/generate/content", label: "Content", icon: FileText },
  { href: "/generate/image", label: "Image Try-On", icon: Image },
  { href: "/generate/video", label: "Dancing Video", icon: Clapperboard },
  { href: "/generate/tts", label: "Text To Speech", icon: AudioLines },
  { href: "/library", label: "Library", icon: GalleryVerticalEnd },
  { href: "/analytics/tiktok", label: "TikTok", icon: BarChart3 },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="relative z-30 border-r border-panelBorder bg-[#071024]/80 backdrop-blur-xl lg:fixed lg:inset-y-0 lg:left-0 lg:w-72">
      <div className="flex h-full flex-col gap-6 p-4">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-lg border border-panelBorder bg-white/[0.03] p-3"
        >
          <span className="flex size-10 items-center justify-center rounded-md border border-neonCyan/50 bg-neonCyan/10 text-neonCyan">
            <Sparkles size={20} />
          </span>
          <span>
            <span className="block font-heading text-sm font-bold uppercase tracking-[0.22em] text-textMain">
              AI Media
            </span>
            <span className="block text-xs uppercase tracking-[0.18em] text-textMuted">
              Studio
            </span>
          </span>
        </Link>

        <nav className="hidden flex-1 flex-col gap-2 lg:flex">
          {navItems.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-md border px-3 py-3 text-sm font-semibold uppercase tracking-[0.12em] transition",
                  active
                    ? "border-neonBlue/60 bg-neonBlue/15 text-textMain shadow-neon"
                    : "border-transparent text-textMuted hover:border-panelBorder hover:bg-white/[0.04] hover:text-textMain",
                )}
              >
                <Icon size={18} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <nav className="flex gap-2 overflow-x-auto pb-1 lg:hidden">
          {navItems.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex min-w-14 flex-col items-center gap-1 rounded-md border px-2 py-2 text-[10px] font-semibold uppercase tracking-[0.08em]",
                  active
                    ? "border-neonBlue/60 bg-neonBlue/15 text-textMain"
                    : "border-panelBorder bg-white/[0.03] text-textMuted",
                )}
                aria-label={item.label}
              >
                <Icon size={16} />
                <span className="sr-only">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
