"use client";

import Link from "next/link";
import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  ReactNode,
} from "react";

export type ButtonVariant =
  | "unstyled"
  | "outline"
  | "secondary"
  | "nav-text"
  | "nav-pill"
  | "menu-ghost"
  | "menu-pill"
  | "ghost-dark"
  | "hero-primary"
  | "cta-purple"
  | "cta-white"
  | "auth-gradient"
  | "pill-active"
  | "pill-outline"
  | "dark"
  | "icon-dark";

type SharedButtonProps = {
  children: ReactNode;
  className?: string;
  variant?: ButtonVariant;
  width?: "auto" | "full";
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
};

type LinkButtonProps = SharedButtonProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "className"> & {
    href: string;
    external?: boolean;
  };

type NativeButtonProps = SharedButtonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className"> & {
    href?: never;
    external?: never;
  };

export type ButtonProps = LinkButtonProps | NativeButtonProps;

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

const baseClasses =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-full transition disabled:cursor-not-allowed disabled:opacity-70";

const variantClasses: Record<ButtonVariant, string> = {
  unstyled: "",
  outline:
    "border border-[#d7dbe4] bg-white px-5 py-2.5 text-sm font-medium text-[#121217] shadow-sm hover:border-[#bcc3d0] hover:bg-[#fafbff]",
  secondary:
    "border border-[#d7dbe4] bg-white px-5 py-2.5 text-sm font-semibold text-[#5f6570] hover:border-[#c1c7d4] hover:text-[#121217]",
  "nav-text": "text-[15px] font-medium leading-6 tracking-[-0.01em] text-white hover:text-white/80",
  "nav-pill":
    "h-10 bg-white px-6 text-[15px] font-medium leading-6 tracking-[-0.01em] text-[#121217] shadow-lg shadow-black/15 hover:bg-white/90",
  "menu-ghost":
    "rounded-2xl px-4 py-3 text-base font-semibold text-white hover:bg-white/5",
  "menu-pill":
    "rounded-2xl bg-white px-4 py-3 text-base font-medium text-[#121217] hover:bg-white/90",
  "ghost-dark":
    "border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-white hover:bg-white/10",
  "hero-primary":
    "bg-[#7F00FF] px-5 py-3 text-xs font-medium text-white shadow-lg shadow-violet-500/20 hover:bg-[#6D00DB] sm:text-base",
  "cta-purple":
    "bg-[#6530F3] px-5 py-3 text-sm font-medium text-white hover:bg-[#5421DF]",
  "cta-white":
    "bg-white px-6 py-2.5 text-[15px] font-medium text-[#121217] hover:bg-[#FCFBF7]",
  "auth-gradient":
    "h-[48px] bg-[linear-gradient(90deg,#7600F8_0%,#9800FF_100%)] px-6 text-[15px] font-medium text-white shadow-[0_18px_36px_rgba(118,0,248,0.22)] hover:brightness-105",
  "pill-active":
    "border border-[#7F00FF] bg-[#7F00FF] px-4 py-1.5 text-sm font-medium tracking-[-0.02em] text-white shadow-[0_8px_24px_rgba(127,0,255,0.18)]",
  "pill-outline":
    "border border-black/15 bg-white px-4 py-1.5 text-sm font-medium tracking-[-0.02em] text-black hover:border-black/30",
  dark: "bg-[#121217] px-5 py-2.5 text-sm font-medium text-white hover:bg-black",
  "icon-dark": "h-7 w-7 bg-[#2c2e35] text-white hover:bg-[#1f2127]",
};

export default function Button(props: ButtonProps) {
  const {
    children,
    className,
    variant = "unstyled",
    width = "auto",
    iconLeft,
    iconRight,
  } = props;

  const classes = cx(
    baseClasses,
    variantClasses[variant],
    width === "full" && "w-full",
    className,
  );

  const content = (
    <>
      {iconLeft}
      {children}
      {iconRight}
    </>
  );

  if ("href" in props && typeof props.href === "string") {
    const {
      href,
      external = false,
      className: _className,
      iconLeft: _iconLeft,
      iconRight: _iconRight,
      ...anchorProps
    } = props;

    if (
      external ||
      href.startsWith("http://") ||
      href.startsWith("https://") ||
      href.startsWith("mailto:") ||
      href.startsWith("tel:")
    ) {
      return (
        <a {...anchorProps} href={href} className={classes}>
          {content}
        </a>
      );
    }

    return (
      <Link href={href} className={classes} {...anchorProps}>
        {content}
      </Link>
    );
  }

  const {
    type = "button",
    iconLeft: _iconLeft,
    iconRight: _iconRight,
    ...buttonProps
  } = props;

  return (
    <button {...buttonProps} type={type} className={classes}>
      {content}
    </button>
  );
}
