import type { Metadata } from "next";
import { AccountForm } from "@/components/account/account-form";
import { requireCurrentUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Mon compte | Abricot",
};

export default async function AccountPage() {
  const user = await requireCurrentUser();

  return (
    <section
      aria-labelledby="account-title"
      className="rounded-[10px] border border-line bg-surface px-5 py-8 sm:px-10 lg:px-[59px] lg:py-10"
    >
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1
            id="account-title"
            className="font-heading text-lg font-semibold text-ink"
          >
            Mon compte
          </h1>
          <p className="mt-2 text-base text-muted">{user.name ?? user.email}</p>
        </div>

        <form action="/api/auth/logout" method="post">
          <button
            type="submit"
            className="h-[50px] rounded-[10px] bg-ink px-6 text-base text-white transition-colors hover:bg-black"
          >
            Se déconnecter
          </button>
        </form>
      </div>
      <AccountForm user={user} />
    </section>
  );
}
