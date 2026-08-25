"use client";

import { useState, type FormEvent } from "react";

const inputClassName =
  "mt-2 min-h-11 w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm text-ink placeholder:text-muted hover:border-line-strong";

export function AccountForm() {
  const [saved, setSaved] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaved(true);
  }

  return (
    <form onSubmit={handleSubmit} className="mt-7">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="account-last-name"
            className="text-sm font-semibold text-ink"
          >
            Nom
          </label>
          <input
            id="account-last-name"
            name="lastName"
            autoComplete="family-name"
            defaultValue="Dupont"
            required
            onChange={() => setSaved(false)}
            className={inputClassName}
          />
        </div>
        <div>
          <label
            htmlFor="account-first-name"
            className="text-sm font-semibold text-ink"
          >
            Prénom
          </label>
          <input
            id="account-first-name"
            name="firstName"
            autoComplete="given-name"
            defaultValue="Alice"
            required
            onChange={() => setSaved(false)}
            className={inputClassName}
          />
        </div>
      </div>

      <div className="mt-5">
        <label
          htmlFor="account-email"
          className="text-sm font-semibold text-ink"
        >
          Email
        </label>
        <input
          id="account-email"
          name="email"
          type="email"
          autoComplete="email"
          defaultValue="alice.dupont@exemple.fr"
          required
          onChange={() => setSaved(false)}
          className={inputClassName}
        />
      </div>

      <div className="mt-5">
        <label
          htmlFor="account-password"
          className="text-sm font-semibold text-ink"
        >
          Mot de passe
        </label>
        <input
          id="account-password"
          name="password"
          type="password"
          autoComplete="new-password"
          placeholder="Laisser vide pour conserver le mot de passe actuel"
          onChange={() => setSaved(false)}
          className={inputClassName}
        />
      </div>

      <div className="mt-7 flex flex-wrap items-center gap-4 border-t border-line pt-5">
        <button
          type="submit"
          className="min-h-11 rounded-lg bg-ink px-5 text-sm font-semibold text-white transition-colors hover:bg-black"
        >
          Modifier les informations
        </button>
        {saved ? (
          <p role="status" className="text-sm font-medium text-success">
            Informations enregistrées.
          </p>
        ) : null}
      </div>
    </form>
  );
}
