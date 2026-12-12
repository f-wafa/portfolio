"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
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
    ink: styles.getPropertyValue("--ink").trim() || "#171512",
    accent: styles.getPropertyValue("--accent").trim() || "#bc3d18",
  };
}

export function HeroVisual() {
  const container = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [active, setActive] = useState(true);
  const [paused, setPaused] = useState(false);
  const [colors, setColors] = useState<Colors>({ ink: "#171512", accent: "#bc3d18" });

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

  return (
    <div
      ref={container}
      className="relative mx-auto w-full max-w-[280px] sm:max-w-[390px] lg:max-w-[540px]"
    >
      <div className="relative aspect-square">
        <div
          role="img"
          aria-label="A low-poly wireframe lattice with a single orbit ring, drawn in the browser."
          className="absolute inset-0"
        >
          <LatticeSvg className="absolute inset-0 h-full w-full" />
          <div
            aria-hidden="true"
            className={`absolute inset-0 transition-opacity duration-700 ${
              enabled ? "opacity-100" : "opacity-0"
            }`}
          >
            {enabled ? (
              <SceneErrorBoundary>
                <HeroScene active={active && !paused} ink={colors.ink} accent={colors.accent} />
              </SceneErrorBoundary>
            ) : null}
          </div>
        </div>
      </div>

      {enabled ? (
        <div className="mt-1 flex justify-end">
          <button
            type="button"
            onClick={() => setPaused((value) => !value)}
            aria-label={paused ? "Play hero motion" : "Pause hero motion"}
            aria-pressed={paused}
            className="press inline-flex min-h-11 items-center gap-2 rounded-sm px-2.5 font-mono text-[11px] text-muted transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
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
            <span aria-hidden="true">{paused ? "Play motion" : "Pause motion"}</span>
          </button>
        </div>
      ) : null}
    </div>
  );
}
