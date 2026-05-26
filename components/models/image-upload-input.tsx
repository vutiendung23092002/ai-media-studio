"use client";

import { useEffect, useMemo } from "react";
import { ImageUp } from "lucide-react";

import { FilePicker } from "@/components/ui/file-picker";

type ImageUploadInputProps = {
  file: File | null;
  onChange: (file: File | null) => void;
  disabled?: boolean;
};

export function ImageUploadInput({
  file,
  onChange,
  disabled,
}: ImageUploadInputProps) {
  const previewUrl = useMemo(
    () => (file ? URL.createObjectURL(file) : ""),
    [file],
  );

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  return (
    <div className="grid gap-3">
      <FilePicker
        label="Model image"
        file={file}
        accept="image/*"
        placeholder="Upload model image"
        actionLabel="Browse"
        icon={<ImageUp size={20} />}
        hint="Image file, max 10MB."
        disabled={disabled}
        onFileChange={onChange}
      />
      <div className="grid min-h-48 place-items-center rounded-lg border border-dashed border-panelBorder bg-white/[0.03] p-3">
        {previewUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={previewUrl}
            alt="Selected model preview"
            className="h-48 w-full rounded-md object-cover"
          />
        ) : (
          <span className="flex flex-col items-center gap-3 text-center text-xs uppercase tracking-[0.14em]">
            <ImageUp className="text-neonCyan" size={28} />
            Image preview
          </span>
        )}
      </div>
    </div>
  );
}
