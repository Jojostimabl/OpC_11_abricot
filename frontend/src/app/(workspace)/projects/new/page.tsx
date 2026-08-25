import type { Metadata } from "next";
import { ProjectForm } from "@/components/projects/project-form";
import { PageHeading } from "@/components/ui/page-heading";

export const metadata: Metadata = {
  title: "Créer un projet | Abricot",
};

export default function NewProjectPage() {
  return (
    <div>
      <PageHeading
        title="Créer un projet"
        description="Renseignez les informations essentielles et invitez vos premiers contributeurs."
      />
      <ProjectForm />
    </div>
  );
}
