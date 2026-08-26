"use client";

import { useState, type FormEvent } from "react";

const inputClassName =
  "mt-[7px] h-[53px] w-full rounded-[4px] border border-line bg-surface px-[17px] text-xs text-muted placeholder:text-muted hover:border-line-strong";

export function AccountForm() {
  const [saved, setSaved] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaved(true);
  }

  return (
    <form onSubmit={handleSubmit} className="mt-10">
      <div className="grid gap-6">
        <div>
          <label htmlFor="account-last-name" className="text-sm text-black">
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
          <label htmlFor="account-first-name" className="text-sm text-black">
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
        <div>
          <label htmlFor="account-email" className="text-sm text-black">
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
        <div>
          <label htmlFor="account-password" className="text-sm text-black">
            Mot de passe
          </label>
          <input
            id="account-password"
            name="password"
            type="password"
            autoComplete="new-password"
            defaultValue="motdepasse"
            onChange={() => setSaved(false)}
            className={inputClassName}
          />
        </div>
      </div>

      <div className="mt-10 flex flex-wrap items-center gap-4">
        <button
          type="submit"
          className="h-[50px] min-w-[242px] rounded-[10px] bg-ink px-6 text-base text-white transition-colors hover:bg-black"
        >
          Modifier les informations
        </button>
        {saved ? (
          <p role="status" className="text-sm text-success">
            Informations enregistrées.
          </p>
        ) : null}
      </div>
    </form>
  );
}
