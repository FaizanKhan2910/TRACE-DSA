"use client";

import { useEffect, useRef, useState } from "react";

type RevealTag = "span" | "div" | "p" | "h1" | "h2" | "h3";
type RevealTextProps = {
  text: string | string[];
  as?: RevealTag;
  className?: string;
  mode?: "words" | "lines";
  delay?: number;
  ariaHidden?: boolean;
};

export function RevealText({ text, as = "span", className = "", mode = "words", delay = 0, ariaHidden = false }: RevealTextProps) {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const lines = Array.isArray(text) ? text : [text];
  const Tag = as;

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setVisible(true);
      observer.disconnect();
    }, { threshold: 0.05, rootMargin: "0px 0px 100px 0px" });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag ref={ref as never} className={`reveal-text ${visible ? "is-revealed" : ""} ${className}`} aria-label={lines.join(" ")} aria-hidden={ariaHidden || undefined}>
      {lines.map((line, lineIndex) => (
        <span className="reveal-mask" key={`${lineIndex}-${line}`}>
          {mode === "lines" ? (
            <span className="reveal-line" style={{ transitionDelay: `${delay + lineIndex * 45}ms` }}>{line}</span>
          ) : line.split(/\s+/).map((word, wordIndex) => (
            <span className="reveal-word-mask" key={`${wordIndex}-${word}`}>
              <span className="reveal-word" style={{ transitionDelay: `${delay + (lineIndex * 8 + wordIndex) * 45}ms` }}>{word}</span>
              {wordIndex < line.split(/\s+/).length - 1 ? " " : null}
            </span>
          ))}
        </span>
      ))}
    </Tag>
  );
}
