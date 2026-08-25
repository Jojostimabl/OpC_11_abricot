import Link from "next/link";

type BrandMarkProps = {
  compact?: boolean;
};

export function BrandMark({ compact = false }: BrandMarkProps) {
  return (
    <Link
      href="/dashboard"
      aria-label="Abricot — tableau de bord"
      className="inline-flex min-h-11 items-center gap-2 font-black tracking-[0.08em] text-brand uppercase"
    >
      <span
        aria-hidden="true"
        className="grid size-6 place-items-center bg-brand text-sm leading-none text-white"
      >
        A
      </span>
      <span className={compact ? "text-xs" : "text-base"}>Abricot</span>
    </Link>
  );
}
