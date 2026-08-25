import type { Member } from "@/data/demo";

type MemberChipProps = {
  member: Member;
  showName?: boolean;
};

export function MemberChip({ member, showName = false }: MemberChipProps) {
  return (
    <span className="inline-flex min-h-7 items-center gap-1.5 text-xs text-muted">
      <span
        aria-hidden="true"
        className="grid size-6 shrink-0 place-items-center rounded-full bg-surface-muted text-[0.625rem] font-semibold text-ink"
      >
        {member.initials}
      </span>
      {showName ? (
        <span className="rounded-full bg-surface-muted px-2.5 py-1">
          {member.name}
        </span>
      ) : (
        <span className="sr-only">{member.name}</span>
      )}
    </span>
  );
}
