"use client";

import type { PointerEvent, ReactNode } from "react";

type SpotlightProps = { children: ReactNode; className?: string };

export function Spotlight({ children, className = "" }: SpotlightProps) {
  const move = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch" || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--spot-x", `${event.clientX - bounds.left}px`);
    event.currentTarget.style.setProperty("--spot-y", `${event.clientY - bounds.top}px`);
  };
  const leave = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.style.setProperty("--spot-x", "50%");
    event.currentTarget.style.setProperty("--spot-y", "50%");
  };

  return <div className={`spotlight ${className}`} onPointerMove={move} onPointerLeave={leave}>{children}<span className="spotlight-glint" aria-hidden="true" /></div>;
}
