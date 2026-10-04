import type { Metadata } from "next";
import Link from "next/link";
import { AuthPageShell } from "@/components/auth/auth-page-shell";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Connexion | Abricot",
};

type LoginPageProps = {
  searchParams: Promise<{ next?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { next } = await searchParams;

  return (
    <AuthPageShell
      backgroundImage="/auth/login-workspace.png"
      backgroundAlt="Fournitures de bureau disposées autour d’un clavier"
      footer={
        <>
          <span>Pas encore de compte ?</span>
          <Link
            href="/inscription"
            className="text-brand-strong underline underline-offset-2 hover:text-ink"
          >
            Créer un compte
          </Link>
        </>
      }
    >
      <LoginForm redirectTo={next} />
    </AuthPageShell>
  );
}
