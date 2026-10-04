"use client";

import { SearchIcon } from "@/components/ui/icons";

type SearchFieldProps = {
  label: string;
  placeholder: string;
  className?: string;
  value: string;
  onChange: (value: string) => void;
};

export function SearchField({
  label,
  placeholder,
  className = "sm:w-[357px]",
  value,
  onChange,
}: SearchFieldProps) {
  return (
    <label className={`relative block w-full shrink-0 ${className}`}>
      <span className="sr-only">{label}</span>
      <input
        type="search"
        name="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete="off"
        placeholder={`${placeholder}…`}
        className="h-[53px] w-full rounded-lg border border-line-strong bg-surface py-2.5 pr-12 pl-8 text-sm text-ink placeholder:text-muted hover:border-brand-strong"
      />
      <SearchIcon className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-muted" />
    </label>
  );
}
