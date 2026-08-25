"use client";

import {
  useModal,
  type ModalRequest,
} from "@/components/modals/modal-provider";

type ModalTriggerProps = {
  modal: ModalRequest;
  label: string;
  className: string;
};

export function ModalTrigger({ modal, label, className }: ModalTriggerProps) {
  const { openModal } = useModal();

  return (
    <button
      type="button"
      onClick={() => openModal(modal)}
      className={className}
    >
      {label}
    </button>
  );
}
