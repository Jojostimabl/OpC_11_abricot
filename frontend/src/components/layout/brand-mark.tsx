import Image from "next/image";
import Link from "next/link";

type BrandMarkProps = {
  compact?: boolean;
};

export function BrandMark({ compact = false }: BrandMarkProps) {
  return (
    <Link
      href="/dashboard"
      aria-label="Abricot — tableau de bord"
      className="inline-flex min-h-11 items-center"
    >
      <Image
        src={compact ? "/brand/abricot-black.svg" : "/brand/abricot-orange.svg"}
        alt="Abricot"
        width={compact ? 101 : 147}
        height={compact ? 13 : 19}
        className={compact ? "h-[13px] w-[101px]" : "h-[19px] w-[147px]"}
        priority={!compact}
      />
    </Link>
  );
}
