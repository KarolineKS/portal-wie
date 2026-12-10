"use client";

import { useFormStatus } from "react-dom";
import { buttonClass } from "./button";

type Props = {
  children: React.ReactNode;
  pendingLabel?: string;
  variant?: Parameters<typeof buttonClass>[0];
  className?: string;
  confirm?: string;
};

export function SubmitButton({ children, pendingLabel, variant, className, confirm }: Props) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={buttonClass(variant, className)}
      onClick={(e) => {
        if (confirm && !window.confirm(confirm)) e.preventDefault();
      }}
    >
      {pending ? (pendingLabel ?? "Salvando…") : children}
    </button>
  );
}
