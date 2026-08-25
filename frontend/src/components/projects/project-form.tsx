import Link from "next/link";
import type { Project } from "@/data/demo";

type ProjectFormProps = {
  project?: Project;
};

const inputClassName =
  "mt-2 min-h-11 w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm text-ink placeholder:text-muted hover:border-line-strong";

export function ProjectForm({ project }: ProjectFormProps) {
  const isEditing = Boolean(project);

  return (
    <form
      action={project ? `/projects/${project.id}` : "/projects"}
      className="mt-8 max-w-2xl rounded-xl border border-line bg-surface p-5 sm:p-7"
    >
      <div>
        <label
          htmlFor="project-name"
          className="text-sm font-semibold text-ink"
        >
          Nom du projet
        </label>
        <input
          id="project-name"
          name="name"
          required
          defaultValue={project?.name}
          placeholder="Ex. Refonte de l’espace client"
          className={inputClassName}
        />
      </div>

      <div className="mt-5">
        <label
          htmlFor="project-description"
          className="text-sm font-semibold text-ink"
        >
          Description
        </label>
        <textarea
          id="project-description"
          name="description"
          required
          rows={5}
          defaultValue={project?.description}
          placeholder="Décrivez l’objectif et le périmètre du projet."
          className={inputClassName}
        />
      </div>

      <div className="mt-5">
        <label
          htmlFor="contributors"
          className="text-sm font-semibold text-ink"
        >
          Contributeurs
        </label>
        <input
          id="contributors"
          name="contributors"
          type="email"
          multiple
          placeholder="alice@exemple.fr, bertrand@exemple.fr"
          className={inputClassName}
        />
        <p className="mt-2 text-xs leading-5 text-muted">
          Séparez plusieurs adresses par une virgule.
        </p>
      </div>

      <div className="mt-7 flex flex-wrap justify-end gap-2 border-t border-line pt-5">
        <Link
          href={project ? `/projects/${project.id}` : "/projects"}
          className="inline-flex min-h-11 items-center justify-center rounded-lg border border-line px-4 text-sm font-semibold text-ink hover:bg-surface-muted"
        >
          Annuler
        </Link>
        <button
          type="submit"
          className="min-h-11 rounded-lg bg-ink px-5 text-sm font-semibold text-white hover:bg-black"
        >
          {isEditing ? "Enregistrer" : "Créer le projet"}
        </button>
      </div>
    </form>
  );
}
