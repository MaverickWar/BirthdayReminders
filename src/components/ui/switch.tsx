"use client";

import { Switch as HeadlessSwitch } from "@headlessui/react";
import { cn } from "@/lib/utils";

export const Switch = ({ checked, onChange }: { checked: boolean; onChange: (value: boolean) => void }) => {
  return (
    <HeadlessSwitch
      checked={checked}
      onChange={onChange}
      className={cn(
        "relative inline-flex h-6 w-12 items-center rounded-full border border-white/10 bg-white/10 transition",
        checked && "bg-brand-500/70",
      )}
    >
      <span
        className={cn(
          "inline-block h-5 w-5 transform rounded-full bg-white transition",
          checked ? "translate-x-6" : "translate-x-1",
        )}
      />
    </HeadlessSwitch>
  );
};
