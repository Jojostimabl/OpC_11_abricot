import type { Metadata } from "next";
import Link from "next/link";
import { AuthPageShell } from "@/components/auth/auth-page-shell";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Inscription | Abricot",
};

export default function RegisterPage() {
  return (
    <AuthPageShell
      backgroundImage="/auth/signup-workspace.png"
      backgroundAlt="Fournitures de bureau disposées autour d’un ordinateur"
      footer={
        <>
          <span>Déjà inscrit ?</span>
          <Link
            href="/connexion"
            className="text-brand-strong underline underline-offset-2 hover:text-ink"
          >
            Se connecter
          </Link>
        </>
      }
    >
      <RegisterForm />
    </AuthPageShell>
  );
}
