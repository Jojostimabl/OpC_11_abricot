import type { Metadata } from "next";
import { AccountForm } from "@/components/account/account-form";

export const metadata: Metadata = {
  title: "Mon compte | Abricot",
};

export default function AccountPage() {
  return (
    <section
      aria-labelledby="account-title"
      className="rounded-xl border border-line bg-surface p-5 sm:p-7 lg:p-9"
    >
      <h1 id="account-title" className="text-xl font-semibold text-ink">
        Mon compte
      </h1>
      <p className="mt-2 text-sm text-muted">Alice Dupont</p>
      <AccountForm />
    </section>
  );
}
