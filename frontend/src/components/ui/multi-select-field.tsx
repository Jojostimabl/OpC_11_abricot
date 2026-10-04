"use client";

import { ChevronDownIcon } from "@/components/ui/icons";
import type { Member } from "@/data/demo";

type MultiSelectFieldProps = {
  id: string;
  label: string;
  members: Member[];
  selected: string[];
  onChange: (selected: string[]) => void;
  placeholder: string;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
};

export function MultiSelectField({
  id,
  label,
  members,
  selected,
  onChange,
  placeholder,
  searchValue,
  onSearchChange,
}: MultiSelectFieldProps) {
  const selectionLabel =
    selected.length === 0
      ? placeholder
      : `${selected.length} collaborateur${selected.length > 1 ? "s" : ""}`;

  function toggleMember(memberId: string) {
    onChange(
      selected.includes(memberId)
        ? selected.filter((id) => id !== memberId)
        : [...selected, memberId],
    );
  }

  return (
    <div>
      <span id={`${id}-label`} className="text-sm font-normal text-black">
        {label}
      </span>
      <details className="group mt-[7px]">
        <summary
          aria-labelledby={`${id}-label`}
          className="flex h-[53px] cursor-pointer list-none items-center justify-between gap-3 rounded-[4px] border border-line-strong bg-surface px-[17px] text-sm text-muted hover:border-brand-strong [&::-webkit-details-marker]:hidden"
        >
          <span>{selectionLabel}</span>
          <ChevronDownIcon className="size-4 shrink-0 transition-transform group-open:rotate-180" />
        </summary>
        <fieldset className="mt-1 grid gap-1 rounded-lg border border-line bg-surface p-2">
          <legend className="sr-only">{label}</legend>
          {onSearchChange ? (
            <input
              type="search"
              value={searchValue ?? ""}
              onChange={(event) => onSearchChange(event.target.value)}
              aria-label={`Rechercher des utilisateurs pour ${label.toLowerCase()}`}
              placeholder="Nom ou adresse e-mail"
              className="min-h-10 rounded-md border border-line-strong px-3 text-sm text-ink"
            />
          ) : null}
          {members.map((member) => {
            const memberId = member.id ?? member.initials;

            return (
              <label
                key={memberId}
                className="flex min-h-10 cursor-pointer items-center gap-3 rounded-md px-2 text-sm text-ink hover:bg-surface-muted"
              >
                <input
                  type="checkbox"
                  name={id}
                  value={memberId}
                  checked={selected.includes(memberId)}
                  onChange={() => toggleMember(memberId)}
                  className="size-4 accent-brand"
                />
                <span className="grid size-6 place-items-center rounded-full bg-brand-soft text-xs font-semibold">
                  {member.initials}
                </span>
                {member.name}
              </label>
            );
          })}
          {members.length === 0 ? (
            <p className="px-2 py-3 text-xs text-muted">
              {onSearchChange && !searchValue
                ? "Recherchez un utilisateur pour l’ajouter."
                : searchValue && searchValue.trim().length < 2
                  ? "Saisissez au moins deux caractères."
                  : "Aucun utilisateur trouvé."}
            </p>
          ) : null}
        </fieldset>
      </details>
    </div>
  );
}
