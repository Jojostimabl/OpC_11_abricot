import type { Metadata } from "next";
import { AccountForm } from "@/components/account/account-form";

export const metadata: Metadata = {
  title: "Mon compte | Abricot",
};

export default function AccountPage() {
  return (
    <section
      aria-labelledby="account-title"
      className="rounded-[10px] border border-line bg-surface px-5 py-8 sm:px-10 lg:px-[59px] lg:py-10"
    >
      <h1
        id="account-title"
        className="font-heading text-lg font-semibold text-ink"
      >
        Mon compte
      </h1>
      <p className="mt-2 text-base text-muted">Alice Dupont</p>
      <AccountForm />
    </section>
  );
}
