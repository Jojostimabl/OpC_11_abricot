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
};

export function MultiSelectField({
  id,
  label,
  members,
  selected,
  onChange,
  placeholder,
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
          className="flex h-[53px] cursor-pointer list-none items-center justify-between gap-3 rounded-[4px] border border-line bg-surface px-[17px] text-xs text-muted hover:border-line-strong [&::-webkit-details-marker]:hidden"
        >
          <span>{selectionLabel}</span>
          <ChevronDownIcon className="size-4 shrink-0 transition-transform group-open:rotate-180" />
        </summary>
        <fieldset className="mt-1 grid gap-1 rounded-lg border border-line bg-surface p-2">
          <legend className="sr-only">{label}</legend>
          {members.map((member) => (
            <label
              key={member.initials}
              className="flex min-h-10 cursor-pointer items-center gap-3 rounded-md px-2 text-sm text-ink hover:bg-surface-muted"
            >
              <input
                type="checkbox"
                name={id}
                value={member.initials}
                checked={selected.includes(member.initials)}
                onChange={() => toggleMember(member.initials)}
                className="size-4 accent-brand"
              />
              <span className="grid size-6 place-items-center rounded-full bg-brand-soft text-[0.625rem] font-semibold">
                {member.initials}
              </span>
              {member.name}
            </label>
          ))}
        </fieldset>
      </details>
    </div>
  );
}
