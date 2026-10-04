"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { CurrentUser } from "@/lib/auth/session";

const inputClassName =
  "mt-[7px] h-[53px] w-full rounded-[4px] border border-line-strong bg-surface px-[17px] text-sm text-ink placeholder:text-muted hover:border-brand-strong disabled:cursor-not-allowed disabled:bg-canvas";

type AccountFormProps = {
  user: CurrentUser;
};

type ApiError = {
  message?: string;
};

function splitName(name?: string): { firstName: string; lastName: string } {
  const parts = name?.trim().split(/\s+/).filter(Boolean) ?? [];
  const [firstName = "", ...lastNameParts] = parts;

  return { firstName, lastName: lastNameParts.join(" ") };
}

async function getErrorMessage(
  response: Response,
  fallback: string,
): Promise<string> {
  const payload = (await response.json().catch(() => null)) as ApiError | null;

  return payload?.message ?? fallback;
}

export function AccountForm({ user }: AccountFormProps) {
  const router = useRouter();
  const { firstName, lastName } = splitName(user.name);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    setError(null);

    const formData = new FormData(event.currentTarget);
    const submittedFirstName = String(formData.get("firstName") ?? "").trim();
    const submittedLastName = String(formData.get("lastName") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const currentPassword = String(formData.get("currentPassword") ?? "");
    const newPassword = String(formData.get("newPassword") ?? "");
    const passwordConfirmation = String(
      formData.get("passwordConfirmation") ?? "",
    );
    const wantsPasswordChange = Boolean(
      currentPassword || newPassword || passwordConfirmation,
    );

    if (wantsPasswordChange) {
      if (!currentPassword || !newPassword || !passwordConfirmation) {
        setError("Renseigne les trois champs pour changer le mot de passe.");
        return;
      }

      if (newPassword !== passwordConfirmation) {
        setError("La confirmation ne correspond pas au nouveau mot de passe.");
        return;
      }
    }

    setIsSubmitting(true);

    try {
      const profileResponse = await fetch("/api/auth/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: [submittedFirstName, submittedLastName]
            .filter(Boolean)
            .join(" "),
          email,
        }),
      });

      if (!profileResponse.ok) {
        setError(
          await getErrorMessage(
            profileResponse,
            "Impossible de modifier les informations du compte.",
          ),
        );
        return;
      }

      if (wantsPasswordChange) {
        const passwordResponse = await fetch("/api/auth/password", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ currentPassword, newPassword }),
        });

        if (!passwordResponse.ok) {
          setError(
            await getErrorMessage(
              passwordResponse,
              "Le profil a été modifié, mais pas le mot de passe.",
            ),
          );
          router.refresh();
          return;
        }
      }

      setMessage(
        wantsPasswordChange
          ? "Informations et mot de passe enregistrés."
          : "Informations enregistrées.",
      );
      router.refresh();
    } catch {
      setError("Le serveur est indisponible. Réessaie dans quelques instants.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-describedby={error ? "account-error" : undefined}
      className="mt-10"
    >
      <div className="grid gap-6">
        <div>
          <label htmlFor="account-last-name" className="text-sm text-black">
            Nom
          </label>
          <input
            id="account-last-name"
            name="lastName"
            autoComplete="family-name"
            defaultValue={lastName}
            disabled={isSubmitting}
            className={inputClassName}
          />
        </div>

        <div>
          <label htmlFor="account-first-name" className="text-sm text-black">
            Prénom
          </label>
          <input
            id="account-first-name"
            name="firstName"
            autoComplete="given-name"
            defaultValue={firstName}
            disabled={isSubmitting}
            className={inputClassName}
          />
        </div>

        <div>
          <label htmlFor="account-email" className="text-sm text-black">
            Email
          </label>
          <input
            id="account-email"
            name="email"
            type="email"
            autoComplete="email"
            spellCheck={false}
            defaultValue={user.email}
            disabled={isSubmitting}
            required
            className={inputClassName}
          />
        </div>

        <fieldset className="grid gap-6 border-0 p-0">
          <legend className="text-sm font-semibold text-black">
            Changer le mot de passe (facultatif)
          </legend>

          <div>
            <label
              htmlFor="account-current-password"
              className="text-sm text-black"
            >
              Mot de passe actuel
            </label>
            <input
              id="account-current-password"
              name="currentPassword"
              type="password"
              autoComplete="current-password"
              disabled={isSubmitting}
              className={inputClassName}
            />
          </div>

          <div>
            <label
              htmlFor="account-new-password"
              className="text-sm text-black"
            >
              Nouveau mot de passe
            </label>
            <input
              id="account-new-password"
              name="newPassword"
              type="password"
              autoComplete="new-password"
              minLength={8}
              disabled={isSubmitting}
              className={inputClassName}
            />
          </div>

          <div>
            <label
              htmlFor="account-password-confirmation"
              className="text-sm text-black"
            >
              Confirmer le nouveau mot de passe
            </label>
            <input
              id="account-password-confirmation"
              name="passwordConfirmation"
              type="password"
              autoComplete="new-password"
              minLength={8}
              disabled={isSubmitting}
              className={inputClassName}
            />
          </div>
        </fieldset>
      </div>

      <div className="mt-10 flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={isSubmitting}
          className="h-[50px] min-w-[242px] rounded-[10px] bg-ink px-6 text-base text-white transition-colors hover:bg-black disabled:cursor-wait disabled:opacity-60"
        >
          {isSubmitting ? "Enregistrement…" : "Modifier les informations"}
        </button>

        {message ? (
          <p role="status" className="text-sm text-success">
            {message}
          </p>
        ) : null}

        {error ? (
          <p id="account-error" role="alert" className="text-sm text-red-700">
            {error}
          </p>
        ) : null}
      </div>
    </form>
  );
}
