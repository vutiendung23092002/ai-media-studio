import Link from "next/link";
import { Activity, ShieldCheck } from "lucide-react";

import { buttonClassName } from "@/components/ui/button";

export function Topbar() {
  return (
    <header className="sticky top-0 z-20 border-b border-panelBorder bg-appBg/80 px-4 py-3 backdrop-blur-xl lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-lg font-bold uppercase tracking-[0.18em] text-textMain">
            AI Media Studio
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/settings" className={buttonClassName("ghost")}>
            <ShieldCheck size={16} />
            Settings
          </Link>
        </div>
      </div>
    </header>
  );
}
