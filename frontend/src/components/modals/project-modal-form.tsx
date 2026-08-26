"use client";

import { useState, type FormEvent } from "react";
import { MultiSelectField } from "@/components/ui/multi-select-field";
import { members, type Project } from "@/data/demo";

type ProjectModalFormProps = {
  project?: Project;
  onComplete: () => void;
};

const inputClassName =
  "mt-[7px] h-[53px] w-full rounded-[4px] border border-line bg-surface px-[17px] text-xs text-ink placeholder:text-muted hover:border-line-strong";

export function ProjectModalForm({
  project,
  onComplete,
}: ProjectModalFormProps) {
  const [name, setName] = useState(project?.name ?? "");
  const [description, setDescription] = useState(project?.description ?? "");
  const [contributors, setContributors] = useState(
    project?.members.map((member) => member.initials) ?? [],
  );
  const isEditing = Boolean(project);
  const canSubmit = name.trim().length > 0 && description.trim().length > 0;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (canSubmit) {
      onComplete();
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
          required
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
          Description<span aria-hidden="true">*</span>
        </label>
        <textarea
          id="modal-project-description"
          name="description"
          required
          rows={1}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          className={inputClassName}
        />
      </div>

      <div className="mt-6">
        <MultiSelectField
          id="project-contributors"
          label="Contributeurs"
          members={members}
          selected={contributors}
          onChange={setContributors}
          placeholder="Choisir un ou plusieurs collaborateurs"
        />
      </div>

      <button
        type="submit"
        disabled={!canSubmit}
        className="mt-14 h-[50px] min-w-[181px] rounded-[10px] bg-ink px-6 text-base font-normal text-white transition-colors hover:bg-black disabled:cursor-not-allowed disabled:bg-line disabled:text-line-strong"
      >
        {isEditing ? "Enregistrer" : "Ajouter un projet"}
      </button>
    </form>
  );
}
