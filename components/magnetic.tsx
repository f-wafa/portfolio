"use client";

import { useEffect, useRef, type ReactNode } from "react";

type MagneticProps = {
  children: ReactNode;
  className?: string;
  strength?: number;
  max?: number;
};

export function Magnetic({ children, className = "", strength = 0.16, max = 7 }: MagneticProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;

    function move(event: PointerEvent) {
      const rect = element!.getBoundingClientRect();
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);
      const x = Math.max(-max, Math.min(max, dx * strength));
      const y = Math.max(-max, Math.min(max, dy * strength));
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        element!.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
      });
    }

    function leave() {
      cancelAnimationFrame(frame);
      element!.style.transform = "";
    }

    // A few pixels of pull confirm the target under the pointer; touch and reduced motion skip it.
    element.style.transition = "transform 0.24s cubic-bezier(0.22, 1, 0.36, 1)";
    element.addEventListener("pointermove", move);
    element.addEventListener("pointerleave", leave);

    return () => {
      cancelAnimationFrame(frame);
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerleave", leave);
      element.style.transform = "";
    };
  }, [max, strength]);

  return (
    <span ref={ref} className={`inline-block ${className}`}>
      {children}
    </span>
  );
}
