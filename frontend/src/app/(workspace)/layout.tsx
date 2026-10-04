import type { ReactNode } from "react";
import { requireCurrentUser } from "@/lib/auth/session";
import { AppShell } from "@/components/layout/app-shell";
import { ModalProvider } from "@/components/modals/modal-provider";

export default async function WorkspaceLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await requireCurrentUser();

  return (
    <ModalProvider currentUserId={user.id}>
      <AppShell user={user}>{children}</AppShell>
    </ModalProvider>
  );
}
