import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeading } from "@/components/ui/page-heading";
import { SparklesIcon } from "@/components/ui/icons";
import { getProject, projects } from "@/data/demo";

type NewTaskPageProps = {
  params: Promise<{ projectId: string }>;
  searchParams: Promise<{ mode?: string | string[] }>;
};

export const metadata: Metadata = {
  title: "Créer une tâche | Abricot",
};

export function generateStaticParams() {
  return projects.map((project) => ({ projectId: project.id }));
}

const inputClassName =
  "mt-2 min-h-11 w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm text-ink placeholder:text-muted hover:border-line-strong";

export default async function NewTaskPage({
  params,
  searchParams,
}: NewTaskPageProps) {
  const [{ projectId }, query] = await Promise.all([params, searchParams]);
  const project = getProject(projectId);

  if (!project) {
    notFound();
  }

  const aiMode = query.mode === "ai";

  return (
    <div>
      <PageHeading
        title={aiMode ? "Générer des tâches avec l’IA" : "Créer une tâche"}
        description={`Ajoutez une tâche au projet « ${project.name} » et assignez-la à un ou plusieurs contributeurs.`}
      />

      <form
        action={`/projects/${project.id}`}
        className="mt-8 max-w-2xl rounded-xl border border-line bg-surface p-5 sm:p-7"
      >
        {aiMode ? (
          <div className="mb-6 rounded-lg bg-brand-soft p-4 text-sm leading-6 text-brand-strong">
            <p className="flex items-center gap-2 font-semibold">
              <SparklesIcon className="size-5" />
              Proposition assistée
            </p>
            <p className="mt-1">
              Décrivez le travail à réaliser. Les propositions devront être
              relues et validées avant leur ajout au projet.
            </p>
          </div>
        ) : null}

        <div>
          <label
            htmlFor="task-title"
            className="text-sm font-semibold text-ink"
          >
            {aiMode ? "Objectif" : "Titre"}
          </label>
          <input
            id="task-title"
            name="title"
            required
            placeholder={
              aiMode
                ? "Ex. Sécuriser les routes de gestion des projets"
                : "Ex. Ajouter les contrôles d’accès"
            }
            className={inputClassName}
          />
        </div>

        <div className="mt-5">
          <label
            htmlFor="task-description"
            className="text-sm font-semibold text-ink"
          >
            Description
          </label>
          <textarea
            id="task-description"
            name="description"
            required
            rows={5}
            placeholder="Précisez le résultat attendu et les contraintes utiles."
            className={inputClassName}
          />
        </div>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="due-date"
              className="text-sm font-semibold text-ink"
            >
              Date d’échéance
            </label>
            <input
              id="due-date"
              name="dueDate"
              type="date"
              required
              className={inputClassName}
            />
          </div>
          <div>
            <label htmlFor="status" className="text-sm font-semibold text-ink">
              Statut
            </label>
            <select id="status" name="status" className={inputClassName}>
              <option>À faire</option>
              <option>En cours</option>
              <option>Terminée</option>
            </select>
          </div>
        </div>

        <div className="mt-7 flex flex-wrap justify-end gap-2 border-t border-line pt-5">
          <Link
            href={`/projects/${project.id}`}
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-line px-4 text-sm font-semibold text-ink hover:bg-surface-muted"
          >
            Annuler
          </Link>
          <button
            type="submit"
            className="min-h-11 rounded-lg bg-ink px-5 text-sm font-semibold text-white hover:bg-black"
          >
            {aiMode ? "Prévisualiser" : "Créer la tâche"}
          </button>
        </div>
      </form>
    </div>
  );
}
