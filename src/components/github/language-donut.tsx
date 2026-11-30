"use client";

import { useState } from "react";
import { formatBytes } from "@/lib/format";
import type { LanguageBasis, LanguageSlice } from "@/lib/github";

const MAX_SLICES = 5;
const RADIUS = 74;
const STROKE_WIDTH = 26;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
// A paper-coloured gap separates neighbouring slices, so a segment only has
// to contrast with the page, not with the segment beside it.
const GAP = 4;

type Slice = LanguageSlice & { color: string };

function buildSlices(languages: LanguageSlice[]) {
  const visible = languages.slice(0, MAX_SLICES);
  const rest = languages.slice(MAX_SLICES);

  const slices: Slice[] = visible.map((language, index) => ({
    ...language,
    color: `var(--chart-${index + 1})`,
  }));

  if (rest.length > 0) {
    slices.push({
      name: `Other (${rest.length})`,
      bytes: rest.reduce((sum, language) => sum + language.bytes, 0),
      repositories: rest.reduce(
        (sum, language) => sum + language.repositories,
        0,
      ),
      share: rest.reduce((sum, language) => sum + language.share, 0),
      color: `var(--chart-${MAX_SLICES + 1})`,
    });
  }

  return slices;
}

function formatShare(share: number) {
  const percent = share * 100;
  if (percent > 0 && percent < 0.1) return "<0.1%";
  return `${percent >= 10 ? Math.round(percent) : percent.toFixed(1)}%`;
}

export function LanguageDonut({
  languages,
  basis,
  repositoryCount,
}: {
  languages: LanguageSlice[];
  basis: LanguageBasis;
  repositoryCount: number;
}) {
  const slices = buildSlices(languages);
  const [pinned, setPinned] = useState<number | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const active = hovered ?? pinned;
  const activeSlice = active === null ? null : slices[active];

  const total = languages.reduce(
    (sum, language) =>
      sum + (basis === "bytes" ? language.bytes : language.repositories),
    0,
  );

  const arcs: (Slice & { offset: number; dash: number })[] = [];
  let offset = 0;

  for (const slice of slices) {
    const length = slice.share * CIRCUMFERENCE;
    arcs.push({
      ...slice,
      offset,
      dash: Math.max(length - GAP, 0.6),
    });
    offset += length;
  }

  if (languages.length === 0) {
    return (
      <p className="mt-6 border-t border-line pt-6 text-sm leading-relaxed text-muted">
        No language data yet. GitHub reports a repository&apos;s languages
        after the first push.
      </p>
    );
  }

  const select = (index: number) =>
    setPinned((current) => (current === index ? null : index));

  return (
    <figure className="mt-7">
      <div className="grid gap-8 sm:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] sm:items-center lg:grid-cols-12 lg:gap-8">
        <div className="relative mx-auto aspect-square w-full max-w-[15rem] lg:col-span-5 lg:max-w-[17rem]">
          <svg
            viewBox="0 0 200 200"
            aria-hidden="true"
            className="h-full w-full"
          >
            <g transform="rotate(-90 100 100)">
              {arcs.map((arc, index) => {
                const isActive = active === index;

                return (
                  <circle
                    key={arc.name}
                    cx="100"
                    cy="100"
                    r={RADIUS}
                    fill="none"
                    strokeWidth={isActive ? STROKE_WIDTH + 6 : STROKE_WIDTH}
                    strokeDasharray={`${arc.dash} ${CIRCUMFERENCE - arc.dash}`}
                    strokeDashoffset={-arc.offset}
                    className="cursor-pointer"
                    style={{
                      stroke: arc.color,
                      transition: "stroke-width 200ms ease",
                    }}
                    onPointerEnter={() => setHovered(index)}
                    onPointerLeave={() => setHovered(null)}
                    onClick={() => select(index)}
                  />
                );
              })}
            </g>
          </svg>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-12 text-center"
          >
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
              {activeSlice
                ? "Language"
                : basis === "bytes"
                  ? "Code"
                  : "Repos"}
            </span>
            <span className="mt-1 text-[1.75rem] font-semibold leading-none tracking-[-0.04em] tabular-nums">
              {activeSlice
                ? formatShare(activeSlice.share)
                : basis === "bytes"
                  ? formatBytes(total)
                  : total}
            </span>
            <span className="mt-1.5 line-clamp-2 text-xs leading-snug text-muted">
              {activeSlice ? activeSlice.name : `${languages.length} languages`}
            </span>
          </div>
        </div>

        <ul className="min-w-0 border-y border-line lg:col-span-6 lg:col-start-7">
          {arcs.map((arc, index) => {
            const isActive = active === index;

            return (
              <li
                key={arc.name}
                className="border-t border-line first:border-t-0"
              >
                <button
                  type="button"
                  onPointerEnter={(event) => {
                    if (event.pointerType === "mouse") setHovered(index);
                  }}
                  onPointerLeave={(event) => {
                    if (event.pointerType === "mouse") setHovered(null);
                  }}
                  onFocus={() => setHovered(index)}
                  onBlur={() => setHovered(null)}
                  onClick={() => select(index)}
                  aria-pressed={pinned === index}
                  className={`flex min-h-11 w-full items-center gap-3 px-1 py-2 text-left transition-colors hover:bg-ink/5 ${
                    isActive ? "bg-ink/5" : ""
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 shrink-0"
                    style={{ backgroundColor: arc.color }}
                  />
                  <span className="min-w-0 flex-1 truncate text-sm">
                    {arc.name}
                  </span>
                  <span className="shrink-0 font-mono text-[11px] tabular-nums text-muted">
                    {formatShare(arc.share)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <figcaption className="mt-5 font-mono text-[11px] leading-relaxed text-muted">
        {basis === "bytes"
          ? `Share of code bytes across ${repositoryCount} public ${
              repositoryCount === 1 ? "repository" : "repositories"
            }.`
          : "Share of public repositories by primary language. Byte counts were unavailable."}{" "}
        Hover or tap a language to read its share.
      </figcaption>
    </figure>
  );
}
