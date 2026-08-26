import type { Member } from "@/data/demo";

type MemberChipProps = {
  member: Member;
  showName?: boolean;
};

export function MemberChip({ member, showName = false }: MemberChipProps) {
  return (
    <span className="inline-flex min-h-[27px] items-center gap-1 text-sm text-muted">
      <span
        aria-hidden="true"
        className="grid size-[27px] shrink-0 place-items-center rounded-full border border-white bg-surface-muted text-[10px] font-normal tracking-[0.02em] text-[#0f0f0f]"
      >
        {member.initials}
      </span>
      {showName ? (
        <span className="rounded-full bg-surface-muted px-4 py-1">
          {member.name}
        </span>
      ) : (
        <span className="sr-only">{member.name}</span>
      )}
    </span>
  );
}
