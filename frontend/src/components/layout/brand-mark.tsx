import Image from "next/image";
import Link from "next/link";

type BrandMarkProps = {
  compact?: boolean;
  linked?: boolean;
  decorative?: boolean;
};

export function BrandMark({
  compact = false,
  linked = true,
  decorative = false,
}: BrandMarkProps) {
  const image = (
    <Image
      src={compact ? "/brand/abricot-black.svg" : "/brand/abricot-orange.svg"}
      alt={linked || decorative ? "" : "Abricot"}
      width={compact ? 101 : 147}
      height={compact ? 13 : 19}
      className={compact ? "h-[13px] w-[101px]" : "h-[19px] w-[147px]"}
      priority={!compact}
    />
  );

  if (linked) {
    return (
      <Link
        href="/dashboard"
        aria-label="Abricot — tableau de bord"
        className="inline-flex min-h-11 items-center"
      >
        {image}
      </Link>
    );
  }

  return (
    <span
      aria-hidden={decorative || undefined}
      className="inline-flex min-h-11 items-center"
    >
      {image}
    </span>
  );
}
