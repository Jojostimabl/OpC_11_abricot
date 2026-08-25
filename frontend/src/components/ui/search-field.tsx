import { SearchIcon } from "@/components/ui/icons";

type SearchFieldProps = {
  label: string;
  placeholder: string;
};

export function SearchField({ label, placeholder }: SearchFieldProps) {
  return (
    <label className="relative block w-full sm:max-w-xs">
      <span className="sr-only">{label}</span>
      <input
        type="search"
        name="search"
        placeholder={placeholder}
        className="min-h-11 w-full rounded-lg border border-line bg-surface py-2.5 pr-11 pl-4 text-sm text-ink placeholder:text-muted hover:border-line-strong"
      />
      <SearchIcon className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-muted" />
    </label>
  );
}
