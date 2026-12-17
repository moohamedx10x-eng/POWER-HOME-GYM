"use client";

import { useRef, type MouseEventHandler, type PointerEvent, type ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/format";
import type { ButtonVariant } from "@/lib/design/tokens";

type Props = {
  children: ReactNode;
  href?: string;
  onClick?: MouseEventHandler<HTMLElement>;
  variant?: ButtonVariant;
  size?: "md" | "sm";
  arrow?: boolean;
  magnetic?: boolean;
  block?: boolean;
  className?: string;
  ariaLabel?: string;
  type?: "button" | "submit";
  disabled?: boolean;
};

const variantClass: Record<ButtonVariant, string> = {
  primary: "btn-primary",
  ghost: "btn-ghost",
  dark: "btn-dark",
  light: "btn-light",
};

export function Button({
  children,
  href,
  onClick,
  variant = "primary",
  size = "md",
  arrow = false,
  magnetic = true,
  block = false,
  className,
  ariaLabel,
  type = "button",
  disabled,
}: Props) {
  const ref = useRef<HTMLElement | null>(null);

  const move = (e: PointerEvent<HTMLElement>) => {
    const el = ref.current;
    if (!magnetic || !el || e.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) * 0.16;
    const dy = (e.clientY - (r.top + r.height / 2)) * 0.22;
    el.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
  };
  const leave = () => {
    if (ref.current) ref.current.style.transform = "";
  };

  const classes = cn(
    "btn",
    variantClass[variant],
    size === "sm" && "btn-sm",
    block && "btn-block",
    "transition-transform duration-300 ease-out",
    className,
  );
  const content = (
    <>
      <span>{children}</span>
      {arrow && <ArrowLeft className="arrow size-[1.1em]" aria-hidden />}
    </>
  );

  if (href) {
    const external = /^https?:\/\//.test(href);
    return (
      <a
        ref={(n) => {
          ref.current = n;
        }}
        href={href}
        className={classes}
        onPointerMove={move}
        onPointerLeave={leave}
        onClick={onClick}
        aria-label={ariaLabel}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {content}
      </a>
    );
  }
  return (
    <button
      ref={(n) => {
        ref.current = n;
      }}
      type={type}
      className={classes}
      onPointerMove={move}
      onPointerLeave={leave}
      onClick={onClick}
      aria-label={ariaLabel}
      disabled={disabled}
    >
      {content}
    </button>
  );
}
