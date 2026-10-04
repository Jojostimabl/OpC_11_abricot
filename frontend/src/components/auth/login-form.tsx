"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

const inputClassName =
  "mt-[7px] h-[53px] w-full rounded-[4px] border border-line-strong bg-surface px-[17px] text-sm text-ink hover:border-brand-strong";

type LoginFormProps = {
  redirectTo?: string;
};

function getSafeDestination(redirectTo?: string): string {
  return redirectTo?.startsWith("/") && !redirectTo.startsWith("//")
    ? redirectTo
    : "/dashboard";
}

export function LoginForm({ redirectTo }: LoginFormProps) {
  const router = useRouter();

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: String(formData.get("email") ?? ""),
          password: String(formData.get("password") ?? ""),
        }),
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        setError(
          payload?.message ??
            "Email ou mot de passe incorrect. Veuillez réessayer.",
        );
        return;
      }

      router.replace(getSafeDestination(redirectTo));
    } catch {
      setError("Le serveur est indisponible. Réessaie dans quelques instants.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="w-full text-center">
      <h1 className="font-heading text-[2.5rem] leading-none font-semibold text-brand-strong">
        Connexion
      </h1>

      <form
        onSubmit={handleSubmit}
        aria-label="Formulaire de connexion"
        aria-describedby={error ? "login-error" : undefined}
        className="mt-[30px]"
      >
        <div className="grid gap-[29px] text-left">
          <div>
            <label htmlFor="login-email" className="text-sm text-black">
              Email
            </label>
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              spellCheck={false}
              required
              className={inputClassName}
            />
          </div>

          <div>
            <label htmlFor="login-password" className="text-sm text-black">
              Mot de passe
            </label>
            <input
              id="login-password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className={inputClassName}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-[29px] h-[50px] rounded-[10px] bg-ink px-[74px] text-base whitespace-nowrap text-white transition-colors hover:bg-black disabled:cursor-wait disabled:opacity-60"
        >
          {isSubmitting ? "Connexion en cours..." : "Se connecter"}
        </button>

        {error ? (
          <p
            id="login-error"
            role="alert"
            className="mt-4 text-sm text-red-700"
          >
            {error}
          </p>
        ) : null}

        <p
          title="Fonctionnalité à venir"
          className="mt-[21px] text-sm text-brand-strong underline underline-offset-2"
        >
          Mot de passe oublié ?
        </p>
      </form>
    </div>
  );
}
