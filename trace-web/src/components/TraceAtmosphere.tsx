"use client";

import { useEffect, useRef } from "react";

type Particle = { x: number; y: number; vx: number; vy: number };

export function TraceAtmosphere() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: -1000, y: -1000 };
    let particles: Particle[] = [];
    let width = 0;
    let height = 0;
    let animationFrame = 0;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = Math.min(75, Math.max(28, Math.round(width / 20)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.34,
        vy: (Math.random() - 0.5) * 0.34,
      }));
    };

    const movePointer = (event: PointerEvent) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      document.documentElement.style.setProperty("--trace-mx", `${pointer.x}px`);
      document.documentElement.style.setProperty("--trace-my", `${pointer.y}px`);
    };

    const draw = () => {
      context.clearRect(0, 0, width, height);
      for (const particle of particles) {
        if (!reducedMotion) {
          particle.x += particle.vx;
          particle.y += particle.vy;
          if (particle.x < -2 || particle.x > width + 2) particle.vx *= -1;
          if (particle.y < -2 || particle.y > height + 2) particle.vy *= -1;
          const dx = pointer.x - particle.x;
          const dy = pointer.y - particle.y;
          const distance = Math.hypot(dx, dy);
          if (distance < 150) {
            particle.x -= dx * 0.008;
            particle.y -= dy * 0.008;
          }
        }

        context.beginPath();
        context.fillStyle = "rgba(255, 176, 138, 0.65)";
        context.shadowColor = "rgba(255, 122, 69, 0.55)";
        context.shadowBlur = 9;
        context.arc(particle.x, particle.y, 1.35, 0, Math.PI * 2);
        context.fill();
        context.shadowBlur = 0;
      }

      if (!reducedMotion) {
        for (let index = 0; index < particles.length; index += 1) {
          for (let other = index + 1; other < particles.length; other += 1) {
            const first = particles[index];
            const second = particles[other];
            const distance = Math.hypot(first.x - second.x, first.y - second.y);
            if (distance > 125) continue;
            context.strokeStyle = `rgba(255, 122, 69, ${0.18 * (1 - distance / 125)})`;
            context.beginPath();
            context.moveTo(first.x, first.y);
            context.lineTo(second.x, second.y);
            context.stroke();
          }
        }
      }

      if (!reducedMotion) animationFrame = window.requestAnimationFrame(draw);
    };

    resize();
    draw();
    const handleResize = () => {
      resize();
      if (reducedMotion) draw();
    };
    window.addEventListener("resize", handleResize, { passive: true });
    window.addEventListener("pointermove", movePointer, { passive: true });
    return () => {
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("pointermove", movePointer);
      document.documentElement.style.removeProperty("--trace-mx");
      document.documentElement.style.removeProperty("--trace-my");
    };
  }, []);

  return (
    <>
      <canvas ref={canvasRef} className="trace-atmosphere-canvas" aria-hidden="true" />
      <div className="trace-aurora" aria-hidden="true"><i /><i /><i /></div>
      <div className="trace-grid" aria-hidden="true" />
      <div className="trace-spot" aria-hidden="true" />
    </>
  );
}
