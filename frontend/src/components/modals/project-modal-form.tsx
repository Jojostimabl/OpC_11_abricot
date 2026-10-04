"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { MultiSelectField } from "@/components/ui/multi-select-field";
import { assertApiSuccess } from "@/lib/api/client-response";
import type { Member, Project, ProjectMemberRole } from "@/data/demo";

type ProjectModalFormProps = {
  project?: Project;
  currentUserId: string;
  onComplete: () => void;
};

const inputClassName =
  "mt-[7px] h-[53px] w-full rounded-[4px] border border-line-strong bg-surface px-[17px] text-sm text-ink placeholder:text-muted hover:border-brand-strong";

export function ProjectModalForm({
  project,
  currentUserId,
  onComplete,
}: ProjectModalFormProps) {
  const router = useRouter();
  const [name, setName] = useState(project?.name ?? "");
  const [description, setDescription] = useState(project?.description ?? "");
  const [knownMembers, setKnownMembers] = useState<Member[]>(
    project?.members.slice(1) ?? [],
  );
  const [contributors, setContributors] = useState(
    project?.members
      .slice(1)
      .flatMap((member) => (member.id ? [member.id] : [])) ?? [],
  );
  const [memberRoles, setMemberRoles] = useState<
    Record<string, ProjectMemberRole>
  >(() =>
    Object.fromEntries(
      project?.members.slice(1).flatMap((member) =>
        member.id ? [[member.id, member.role ?? "CONTRIBUTOR"]] : [],
      ) ?? [],
    ),
  );
  const [search, setSearch] = useState("");
  const [searchError, setSearchError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isEditing = Boolean(project);
  const canSubmit =
    name.trim().length >= 2 &&
    (isEditing || description.trim().length > 0) &&
    !isSaving;

  useEffect(() => {
    if (search.trim().length < 2) {
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(
          `/api/users/search?query=${encodeURIComponent(search.trim())}`,
          { signal: controller.signal },
        );
        const result = (await response.json()) as {
          success?: boolean;
          message?: string;
          data?: {
            users?: Array<{ id: string; email: string; name: string | null }>;
          };
        };

        if (!response.ok || !result.success) {
          throw new Error(result.message ?? "Recherche impossible.");
        }

        setKnownMembers((current) => {
          const byId = new Map(
            current.flatMap((member) =>
              member.id ? [[member.id, member] as const] : [],
            ),
          );

          for (const user of result.data?.users ?? []) {
            if (
              user.id === currentUserId ||
              user.id === project?.members[0]?.id
            )
              continue;
            const displayName = user.name?.trim() || user.email;
            byId.set(user.id, {
              id: user.id,
              email: user.email,
              name: displayName,
              initials: displayName
                .split(/[\s._-]+/)
                .filter(Boolean)
                .slice(0, 2)
                .map((part) => part[0])
                .join("")
                .toUpperCase(),
            });
          }

          return [...byId.values()];
        });
        setSearchError(null);
      } catch (cause) {
        if (!controller.signal.aborted) {
          setSearchError(
            cause instanceof Error ? cause.message : "Recherche impossible.",
          );
        }
      }
    }, 250);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [search, project, currentUserId]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!canSubmit) return;

    setIsSaving(true);
    setError(null);

    try {
      const selectedMembers = contributors.map((id) =>
        knownMembers.find((member) => member.id === id),
      );

      if (selectedMembers.some((member) => !member?.email)) {
        throw new Error("Certains contributeurs sélectionnés sont invalides.");
      }

      const response = await fetch(
        project
          ? `/api/projects/${encodeURIComponent(project.id)}`
          : "/api/projects",
        {
          method: project ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: name.trim(),
            description: description.trim(),
            ...(project
              ? {
                  contributorIds: contributors,
                  memberRoles: Object.fromEntries(
                    contributors.map((id) => [
                      id,
                      memberRoles[id] ?? "CONTRIBUTOR",
                    ]),
                  ),
                }
              : {
                  contributors: selectedMembers.map((member) => member!.email),
                }),
          }),
        },
      );

      await assertApiSuccess(response);
      onComplete();
      router.refresh();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Enregistrement impossible.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete() {
    if (!project || !window.confirm(`Supprimer définitivement le projet « ${project.name} » et toutes ses tâches ?`)) return;

    setIsSaving(true);
    setError(null);
    try {
      await assertApiSuccess(
        await fetch(`/api/projects/${encodeURIComponent(project.id)}`, {
          method: "DELETE",
        }),
      );
      onComplete();
      router.replace("/projects");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Suppression impossible.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label
          htmlFor="modal-project-name"
          className="text-sm font-normal text-black"
        >
          Titre<span aria-hidden="true">*</span>
        </label>
        <input
          id="modal-project-name"
          name="name"
          autoComplete="off"
          required
          maxLength={100}
          data-modal-initial-focus
          value={name}
          onChange={(event) => setName(event.target.value)}
          className={inputClassName}
        />
      </div>

      <div className="mt-6">
        <label
          htmlFor="modal-project-description"
          className="text-sm font-normal text-black"
        >
          Description{!isEditing ? <span aria-hidden="true">*</span> : null}
        </label>
        <textarea
          id="modal-project-description"
          name="description"
          autoComplete="off"
          required={!isEditing}
          maxLength={500}
          rows={1}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          className={inputClassName}
        />
      </div>

      <div className="mt-6">
        <MultiSelectField
          id="project-contributors"
          label={isEditing ? "Membres du projet" : "Contributeurs"}
          members={knownMembers}
          selected={contributors}
          onChange={setContributors}
          placeholder="Choisir un ou plusieurs collaborateurs"
          searchValue={search}
          onSearchChange={(value) => {
            setSearch(value);
            setSearchError(null);
          }}
        />
        {searchError ? (
          <p role="alert" className="mt-2 text-xs text-danger">
            {searchError}
          </p>
        ) : null}
      </div>

      {isEditing && contributors.length > 0 ? (
        <fieldset className="mt-6">
          <legend className="text-sm text-ink">Rôle des membres</legend>
          <div className="mt-2 grid gap-3">
            {contributors.map((id) => {
              const member = knownMembers.find((item) => item.id === id);

              return (
                <div key={id} className="grid gap-1 sm:grid-cols-2 sm:items-center">
                  <label htmlFor={`project-member-role-${id}`} className="text-sm text-ink">
                    {member?.name ?? "Membre"}
                  </label>
                  <select
                    id={`project-member-role-${id}`}
                    value={memberRoles[id] ?? "CONTRIBUTOR"}
                    onChange={(event) =>
                      setMemberRoles((current) => ({
                        ...current,
                        [id]: event.target.value === "ADMIN" ? "ADMIN" : "CONTRIBUTOR",
                      }))
                    }
                    disabled={isSaving}
                    className="min-h-11 rounded-[4px] border border-line-strong bg-surface px-3 text-sm text-ink hover:border-brand-strong"
                  >
                    <option value="CONTRIBUTOR">Contributeur</option>
                    <option value="ADMIN">Administrateur</option>
                  </select>
                </div>
              );
            })}
          </div>
        </fieldset>
      ) : null}

      <button
        type="submit"
        disabled={!canSubmit}
        className="mt-14 h-[50px] min-w-[181px] rounded-[10px] bg-ink px-6 text-base font-normal text-white transition-colors hover:bg-black disabled:cursor-not-allowed disabled:bg-line disabled:text-line-strong"
      >
        {isSaving
          ? "Enregistrement…"
          : isEditing
            ? "Enregistrer"
            : "Ajouter un projet"}
      </button>
      {project?.role === "Propriétaire" ? (
        <button
          type="button"
          onClick={handleDelete}
          disabled={isSaving}
          className="mt-4 block min-h-11 rounded-[10px] border border-danger px-5 text-sm text-danger hover:bg-danger-soft disabled:opacity-60"
        >
          Supprimer le projet
        </button>
      ) : null}
      {error ? (
        <p role="alert" className="mt-3 text-sm text-danger">
          {error}
        </p>
      ) : null}
    </form>
  );
}
