"use client";

import type { ReactNode } from "react";
import {
  useModal,
  type ModalRequest,
} from "@/components/modals/modal-provider";

type ModalTriggerProps = {
  modal: ModalRequest;
  label: ReactNode;
  ariaLabel?: string;
  className: string;
};

export function ModalTrigger({
  modal,
  label,
  ariaLabel,
  className,
}: ModalTriggerProps) {
  const { openModal } = useModal();

  return (
    <button
      type="button"
      onClick={() => openModal(modal)}
      aria-label={ariaLabel}
      className={className}
    >
      {label}
    </button>
  );
}
