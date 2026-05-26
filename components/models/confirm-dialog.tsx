"use client";

import { AlertTriangle } from "lucide-react";

import { Button } from "@/components/ui/button";

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  loading,
  onCancel,
  onConfirm,
}: ConfirmDialogProps) {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-lg border border-panelBorder bg-[#081126] p-5 shadow-panel">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-1 text-neonPurple" size={22} />
          <div>
            <h3 className="font-heading text-base font-bold uppercase tracking-[0.14em] text-textMain">
              {title}
            </h3>
            <p className="mt-2 text-sm leading-6 text-textMuted">
              {description}
            </p>
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <Button
            type="button"
            variant="ghost"
            onClick={onCancel}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? "Deleting" : confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
