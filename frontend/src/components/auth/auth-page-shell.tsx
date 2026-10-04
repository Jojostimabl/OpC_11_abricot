import Image from "next/image";
import type { ReactNode } from "react";

type AuthPageShellProps = {
  backgroundImage: string;
  backgroundAlt: string;
  children: ReactNode;
  footer: ReactNode;
};

export function AuthPageShell({
  backgroundImage,
  backgroundAlt,
  children,
  footer,
}: AuthPageShellProps) {
  return (
    <main className="relative isolate min-h-dvh overflow-hidden bg-canvas">
      <Image
        src={backgroundImage}
        alt={backgroundAlt}
        fill
        priority
        sizes="100vw"
        className="object-cover object-center"
      />

      <section className="relative z-10 flex min-h-dvh w-full flex-col items-center bg-canvas px-8 py-10 sm:px-16 md:w-[55%] lg:w-[562px] lg:px-[140px] lg:py-[55px]">
        <Image
          src="/brand/abricot-orange.svg"
          alt="Abricot"
          width={253}
          height={33}
          priority
          className="h-[33px] w-[253px]"
        />

        <div className="flex w-full flex-1 items-center justify-center py-12">
          {children}
        </div>

        <footer className="flex min-h-11 w-full flex-wrap items-center justify-center gap-2.5 text-center text-sm text-black">
          {footer}
        </footer>
      </section>
    </main>
  );
}
