import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { ModalProvider } from "@/components/modals/modal-provider";

export default function WorkspaceLayout({ children }: { children: ReactNode }) {
  return (
    <ModalProvider>
      <AppShell>{children}</AppShell>
    </ModalProvider>
  );
}
