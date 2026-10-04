"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

const inputClassName =
  "mt-[7px] h-[53px] w-full rounded-[4px] border border-line-strong bg-surface px-[17px] text-sm text-ink hover:border-brand-strong";

export function RegisterForm() {
  const router = useRouter();

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);

    try {
      const response = await fetch("/api/auth/register", {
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

      router.replace("/dashboard");
    } catch {
      setError("Le serveur est indisponible. Réessaie dans quelques instants.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="w-full text-center">
      <h1 className="font-heading text-[2.5rem] leading-none font-semibold text-brand-strong">
        Inscription
      </h1>

      <form
        onSubmit={handleSubmit}
        aria-label="Formulaire d’inscription"
        aria-describedby={error ? "register-error" : undefined}
        className="mt-[30px]"
      >
        <div className="grid gap-[29px] text-left">
          <div>
            <label htmlFor="register-email" className="text-sm text-black">
              Email
            </label>
            <input
              id="register-email"
              name="email"
              type="email"
              autoComplete="email"
              spellCheck={false}
              required
              className={inputClassName}
            />
          </div>

          <div>
            <label htmlFor="register-password" className="text-sm text-black">
              Mot de passe
            </label>
            <input
              id="register-password"
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={8}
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
          {isSubmitting ? "Inscription en cours..." : "S'inscrire"}
        </button>

        {error ? (
          <p
            id="register-error"
            role="alert"
            className="mt-4 text-sm text-red-700"
          >
            {error}
          </p>
        ) : null}
      </form>
    </div>
  );
}
