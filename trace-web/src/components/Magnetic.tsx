"use client";

import type { PointerEvent, ReactNode } from "react";

type MagneticProps = {
  children: ReactNode;
  className?: string;
  href?: string;
  onClick?: () => void;
  type?: "button" | "submit";
  ariaLabel?: string;
};

function applyMagnet(element: HTMLElement, event: PointerEvent<HTMLElement>) {
  if (event.pointerType === "touch" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const bounds = element.getBoundingClientRect();
  const x = event.clientX - bounds.left - bounds.width / 2;
  const y = event.clientY - bounds.top - bounds.height / 2;
  element.style.setProperty("--magnetic-x", `${x * 0.2}px`);
  element.style.setProperty("--magnetic-y", `${y * 0.25}px`);
}

export function Magnetic({ children, className = "", href, onClick, type = "button", ariaLabel }: MagneticProps) {
  const reset = (element: HTMLElement) => {
    element.style.setProperty("--magnetic-x", "0px");
    element.style.setProperty("--magnetic-y", "0px");
  };
  if (href) {
    return <a href={href} className={`magnetic ${className}`} aria-label={ariaLabel} onPointerMove={(event) => applyMagnet(event.currentTarget, event)} onPointerLeave={(event) => reset(event.currentTarget)}>{children}</a>;
  }
  return <button type={type} className={`magnetic ${className}`} aria-label={ariaLabel} onClick={onClick} onPointerMove={(event) => applyMagnet(event.currentTarget, event)} onPointerLeave={(event) => reset(event.currentTarget)}>{children}</button>;
}
