import type { Metadata } from "next";
import { PageHeading } from "@/components/ui/page-heading";

export const metadata: Metadata = {
  title: "Mon profil | Abricot",
};

const inputClassName =
  "mt-2 min-h-11 w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm text-ink hover:border-line-strong";

export default function ProfilePage() {
  return (
    <div>
      <PageHeading
        title="Mon profil"
        description="Consultez et mettez à jour vos informations personnelles."
      />
      <form className="mt-8 max-w-2xl rounded-xl border border-line bg-surface p-5 sm:p-7">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="first-name"
              className="text-sm font-semibold text-ink"
            >
              Prénom
            </label>
            <input
              id="first-name"
              name="firstName"
              defaultValue="Alice"
              className={inputClassName}
            />
          </div>
          <div>
            <label
              htmlFor="last-name"
              className="text-sm font-semibold text-ink"
            >
              Nom
            </label>
            <input
              id="last-name"
              name="lastName"
              defaultValue="Dupont"
              className={inputClassName}
            />
          </div>
        </div>
        <div className="mt-5">
          <label htmlFor="email" className="text-sm font-semibold text-ink">
            Adresse e-mail
          </label>
          <input
            id="email"
            name="email"
            type="email"
            defaultValue="alice.dupont@exemple.fr"
            className={inputClassName}
          />
        </div>
        <div className="mt-7 flex justify-end border-t border-line pt-5">
          <button
            type="submit"
            className="min-h-11 rounded-lg bg-ink px-5 text-sm font-semibold text-white hover:bg-black"
          >
            Enregistrer
          </button>
        </div>
      </form>
    </div>
  );
}
