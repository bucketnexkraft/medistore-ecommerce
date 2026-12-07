"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import Button, { type ButtonVariant } from "../common/Button";
import { useAuthModal, type AuthModalMode } from "./AuthModalProvider";

type AuthTriggerButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "type" | "onClick"
> & {
  mode: AuthModalMode;
  children: ReactNode;
  onOpen?: () => void;
  variant?: ButtonVariant;
  width?: "auto" | "full";
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
};

export default function AuthTriggerButton({
  mode,
  children,
  onOpen,
  className,
  variant,
  width,
  iconLeft,
  iconRight,
  ...buttonProps
}: AuthTriggerButtonProps) {
  const { openAuthModal } = useAuthModal();

  return (
    <Button
      {...buttonProps}
      type="button"
      className={className}
      variant={variant}
      width={width}
      iconLeft={iconLeft}
      iconRight={iconRight}
      onClick={() => {
        onOpen?.();
        openAuthModal(mode);
      }}
    >
      {children}
    </Button>
  );
}
