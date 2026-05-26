"use client";

import { Select } from "@/components/ui/select";
import { fashionTryOnPromptPresets } from "@/lib/prompts";

type PromptPresetSelectProps = {
  value: string;
  onChange: (value: string) => void;
};

export function PromptPresetSelect({
  value,
  onChange,
}: PromptPresetSelectProps) {
  return (
    <Select
      label="Prompt preset"
      value={value}
      onChange={(event) => onChange(event.target.value)}
    >
      {fashionTryOnPromptPresets.map((preset) => (
        <option key={preset} value={preset}>
          {preset}
        </option>
      ))}
    </Select>
  );
}
