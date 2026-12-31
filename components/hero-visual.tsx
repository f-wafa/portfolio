"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import type { HeroPointer } from "@/components/hero-scene";
import { LatticeSvg } from "@/components/lattice-svg";
import { SceneErrorBoundary } from "@/components/scene-error-boundary";

const HeroScene = dynamic(() => import("@/components/hero-scene"), {
  ssr: false,
  loading: () => null,
});

type Colors = { ink: string; accent: string };

function readColors(): Colors {
  const styles = getComputedStyle(document.documentElement);
  return {
    ink: styles.getPropertyValue("--stage-ink").trim() || "#f2efe8",
    accent: styles.getPropertyValue("--stage-accent").trim() || "#ff8a64",
  };
}

export function HeroVisual() {
  const container = useRef<HTMLDivElement>(null);
  const pointer = useRef<HeroPointer>({ x: 0, y: 0, active: false });
  const [spotlight, setSpotlight] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [active, setActive] = useState(true);
  const [paused, setPaused] = useState(false);
  const [colors, setColors] = useState<Colors>({ ink: "#f2efe8", accent: "#ff8a64" });

  // The spotlight layer and the lattice lean both read the pointer across the whole card,
  // including the header and footer, not just the WebGL canvas.
  function trackPointer(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType === "touch") return;
    const node = container.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    node.style.setProperty("--spot-x", `${Math.round(x)}px`);
    node.style.setProperty("--spot-y", `${Math.round(y)}px`);
    pointer.current.x = (x / rect.width) * 2 - 1;
    pointer.current.y = -((y / rect.height) * 2 - 1);
    pointer.current.active = true;
  }

  function handlePointerEnter(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType === "touch") return;
    trackPointer(event);
    setSpotlight(true);
  }

  function handlePointerLeave() {
    pointer.current.active = false;
    setSpotlight(false);
  }

  // The SVG is already complete; the scene loads only where it can run, pause, and be skipped.
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const saveData = Boolean(
      (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData,
    );
    if (reduce || coarse || saveData) return;

    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    if (!gl) return;

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const syncColors = () => setColors(readColors());
    const observer = new MutationObserver(syncColors);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    media.addEventListener("change", syncColors);

    const timer = window.setTimeout(() => {
      syncColors();
      setEnabled(true);
    }, 900);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      media.removeEventListener("change", syncColors);
    };
  }, []);

  useEffect(() => {
    const element = container.current;
    if (!element) return;
    const node: HTMLDivElement = element;

    const visibility = new IntersectionObserver(
      (entries) => setActive(entries.some((entry) => entry.isIntersecting)),
      { threshold: 0.05 },
    );
    visibility.observe(node);

    function onVisibility() {
      if (document.hidden) setActive(false);
      else if (node.getBoundingClientRect().bottom > 0) setActive(true);
    }

    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      visibility.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const statusLabel = enabled ? (paused ? "Motion paused" : "Pointer reactive") : "Static diagram";

  return (
    <div
      ref={container}
      onPointerEnter={handlePointerEnter}
      onPointerMove={trackPointer}
      onPointerLeave={handlePointerLeave}
      data-spotlight={spotlight ? "true" : "false"}
      className="stage-surface hero-stage relative flex w-full flex-col overflow-hidden rounded-stage"
    >
      <div className="flex items-center justify-between gap-3 px-4 pt-4 font-mono text-[10px] uppercase tracking-[0.16em] text-stage-muted">
        <span>Wire lattice</span>
        <span>Fig. 01</span>
      </div>

      <div className="relative aspect-square w-full">
        <div
          role="img"
          aria-label="A low-poly wireframe lattice with a single orbit ring, drawn in the browser."
          className="absolute inset-0"
        >
          <LatticeSvg
            className={`absolute inset-0 h-full w-full transition-opacity duration-700 ${
              enabled ? "opacity-0" : "opacity-100"
            }`}
          />
          <div
            aria-hidden="true"
            className={`absolute inset-0 transition-opacity duration-700 ${
              enabled ? "opacity-100" : "opacity-0"
            }`}
          >
            {enabled ? (
              <SceneErrorBoundary onError={() => setEnabled(false)}>
                <HeroScene
                  active={active && !paused}
                  ink={colors.ink}
                  accent={colors.accent}
                  pointer={pointer}
                />
              </SceneErrorBoundary>
            ) : null}
          </div>
        </div>

        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-3 h-3 w-3 border-l border-t border-stage-line"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-3 h-3 w-3 border-r border-t border-stage-line"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 left-3 h-3 w-3 border-b border-l border-stage-line"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 right-3 h-3 w-3 border-b border-r border-stage-line"
        />
      </div>

      <div className="flex min-h-12 items-center justify-between gap-3 border-t border-stage-line px-4 py-1.5">
        <span className="font-mono text-[10px] tracking-[0.02em] text-stage-muted">
          {statusLabel}
        </span>

        {enabled ? (
          <button
            type="button"
            onClick={() => setPaused((value) => !value)}
            aria-label={paused ? "Play hero motion" : "Pause hero motion"}
            aria-pressed={paused}
            className="press -mr-2 inline-flex min-h-11 items-center gap-1.5 rounded-control px-2 font-mono text-[10px] text-stage-ink transition-colors hover:text-stage-accent focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-stage-accent"
          >
            {paused ? (
              <svg
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="h-3.5 w-3.5"
              >
                <path d="m6 4 6 4-6 4Z" />
              </svg>
            ) : (
              <svg
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="h-3.5 w-3.5"
              >
                <path d="M6 4v8M10 4v8" />
              </svg>
            )}
            <span aria-hidden="true">{paused ? "Play" : "Pause"}</span>
          </button>
        ) : (
          <span aria-hidden="true" className="mr-1 h-1.5 w-1.5 rounded-full bg-stage-accent" />
        )}
      </div>
    </div>
  );
}
