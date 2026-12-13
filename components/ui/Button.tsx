"use client";

import Link from "next/link";
import { haptic, playSound } from "@/lib/sound";
import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from "react";

export type ButtonVariant = "primary" | "coral" | "success" | "danger" | "secondary" | "ghost";
type Size = "sm" | "md" | "lg";

const variants: Record<ButtonVariant, { face: string; edge: string; text: string; border?: string }> = {
  primary: { face: "var(--color-primary)", edge: "var(--color-primary-dark)", text: "#fff" },
  coral: { face: "var(--color-coral)", edge: "var(--color-coral-dark)", text: "#fff" },
  success: { face: "var(--color-success-dark)", edge: "#0F5A3A", text: "#fff" },
  danger: { face: "var(--color-error-dark)", edge: "#8C2328", text: "#fff" },
  secondary: {
    face: "#fff",
    edge: "var(--color-line)",
    text: "var(--color-ink)",
    border: "var(--color-line)",
  },
  ghost: { face: "transparent", edge: "transparent", text: "var(--color-ink-soft)" },
};

const sizes: Record<Size, string> = {
  sm: "min-h-10 px-4 text-sm rounded-xl",
  md: "min-h-12 px-5 text-base rounded-2xl",
  lg: "min-h-14 px-6 text-lg rounded-2xl",
};

function classes(size: Size, block?: boolean, extra?: string) {
  return [
    "relative inline-flex select-none items-center justify-center gap-2 font-display font-bold tracking-tight",
    "transition-[transform,box-shadow,filter] duration-100 ease-out",
    "shadow-[0_4px_0_var(--btn-edge)] hover:brightness-[1.04]",
    "active:translate-y-[4px] active:shadow-[0_0_0_var(--btn-edge)]",
    "disabled:cursor-not-allowed disabled:opacity-50 disabled:active:translate-y-0 disabled:active:shadow-[0_4px_0_var(--btn-edge)]",
    "border-2 border-[var(--btn-border)]",
    sizes[size],
    block ? "w-full" : "",
    extra ?? "",
  ].join(" ");
}

function style(variant: ButtonVariant, custom?: { face: string; edge: string }): CSSProperties {
  const v = variants[variant];
  return {
    background: custom?.face ?? v.face,
    color: v.text,
    ["--btn-edge" as string]: custom?.edge ?? v.edge,
    ["--btn-border" as string]: v.border ?? custom?.face ?? v.face,
  };
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: Size;
  block?: boolean;
  /** Override colors, e.g. with a unit theme. */
  colors?: { face: string; edge: string };
  /** No tap sound (when the click triggers its own sound, e.g. "Vérifier"). */
  silent?: boolean;
  children: ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  block,
  colors,
  className,
  type = "button",
  silent,
  onClick,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={classes(size, block, className)}
      style={style(variant, colors)}
      onClick={(e) => {
        if (!silent) {
          playSound("tap");
          haptic("light");
        }
        onClick?.(e);
      }}
      {...rest}
    >
      {children}
    </button>
  );
}

interface LinkButtonProps {
  href: string;
  variant?: ButtonVariant;
  size?: Size;
  block?: boolean;
  className?: string;
  children: ReactNode;
}

export function LinkButton({ href, variant = "primary", size = "md", block, className, children }: LinkButtonProps) {
  return (
    <Link href={href} className={classes(size, block, className)} style={style(variant)} onClick={() => playSound("tap")}>
      {children}
    </Link>
  );
}
