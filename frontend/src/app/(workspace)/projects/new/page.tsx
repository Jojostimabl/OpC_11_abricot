import type { Metadata } from "next";
import { ProjectForm } from "@/components/projects/project-form";
import { PageHeading } from "@/components/ui/page-heading";
import { requireCurrentUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Créer un projet | Abricot",
};

export default async function NewProjectPage() {
  const user = await requireCurrentUser();
  return (
    <div>
      <PageHeading
        title="Créer un projet"
        description="Renseignez les informations essentielles et invitez vos premiers contributeurs."
      />
      <ProjectForm currentUserId={user.id} />
    </div>
  );
}
