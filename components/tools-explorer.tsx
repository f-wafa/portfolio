"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { toolCount, toolGroups, toolWithEntryCount } from "@/data/tools";

export function ToolsExplorer() {
  const [query, setQuery] = useState("");
  const normalized = query.trim().toLowerCase();

  const filtered = useMemo(() => {
    if (!normalized) return toolGroups;
    return toolGroups
      .map((group) => ({
        ...group,
        tools: group.tools.filter((tool) => tool.name.toLowerCase().includes(normalized)),
      }))
      .filter((group) => group.tools.length > 0);
  }, [normalized]);

  const resultCount = filtered.reduce((total, group) => total + group.tools.length, 0);
  const resultWithEntries = filtered.reduce(
    (total, group) => total + group.tools.filter((tool) => tool.entries.length > 0).length,
    0,
  );

  const status = normalized
    ? resultCount === 0
      ? `No tools match "${query.trim()}". Try React, Git, or Figma.`
      : `${resultCount} ${resultCount === 1 ? "tool" : "tools"} match "${query.trim()}", ${resultWithEntries} with ${resultWithEntries === 1 ? "an entry" : "entries"}.`
    : `${toolCount} tools, ${toolWithEntryCount} with entries.`;

  return (
    <div>
      <div className="mt-10 flex flex-col gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-[22rem]">
          <label htmlFor="tool-search" className="sr-only">
            Find a tool
          </label>
          <input
            id="tool-search"
            type="text"
            inputMode="search"
            placeholder="Find a tool"
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="h-11 w-full rounded-sm border border-line bg-paper pl-3 pr-12 text-sm text-ink transition-colors placeholder:text-muted focus:border-accent focus:outline-2 focus:outline-offset-2 focus:outline-accent"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute inset-y-0 right-0 inline-flex w-11 items-center justify-center text-muted transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <svg
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                aria-hidden="true"
                className="h-4 w-4"
              >
                <path d="m4 4 8 8M12 4l-8 8" />
              </svg>
            </button>
          ) : (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-muted"
            >
              <svg
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                aria-hidden="true"
                className="h-4 w-4"
              >
                <circle cx="7" cy="7" r="4.5" />
                <path d="m10.5 10.5 3 3" />
              </svg>
            </span>
          )}
        </div>
        <p role="status" aria-live="polite" className="font-mono text-[11px] text-muted">
          {status}
        </p>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-8 rounded-sm border border-line bg-surface p-6">
          <p className="text-sm font-medium">No tools match this search.</p>
          <p className="mt-2 max-w-[44ch] text-sm leading-relaxed text-muted">
            The list has 17 names. Try a shorter term, or clear the field to see all three groups.
          </p>
          <button
            type="button"
            onClick={() => setQuery("")}
            className="press mt-4 inline-flex min-h-11 items-center rounded-sm border border-ink px-4 text-sm font-medium hover:bg-ink hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Clear search
          </button>
        </div>
      ) : (
        <div className="mt-8 grid border-t border-line md:grid-cols-3">
          {filtered.map((group) => (
            <div
              key={group.title}
              className="border-b border-line py-6 md:border-b-0 md:border-r md:px-7 md:first:pl-0 md:last:border-r-0 md:last:pr-0"
            >
              <h3 className="flex items-baseline justify-between gap-3 text-sm font-medium">
                {group.title}
                <span aria-hidden="true" className="font-mono text-[11px] text-muted">
                  {String(group.tools.length).padStart(2, "0")}
                </span>
              </h3>
              <ul className="mt-3">
                {group.tools.map((tool) =>
                  tool.entries.length > 0 ? (
                    <li key={tool.name}>
                      <details className="group/tool">
                        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 border-b border-line/70 py-2 text-left text-base leading-snug transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden">
                          <span className="min-w-0">{tool.name}</span>
                          <span className="flex shrink-0 items-center gap-1.5 font-mono text-[11px] tabular-nums text-muted transition-colors group-hover/tool:text-accent">
                            {tool.entries.length}
                            <span className="sr-only"> entries</span>
                            <svg
                              viewBox="0 0 16 16"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                              className="h-3 w-3 transition-transform group-open/tool:rotate-180"
                            >
                              <path d="m4 6 4 4 4-4" />
                            </svg>
                          </span>
                        </summary>
                        <div className="accordion-panel" data-open="true">
                          <div>
                            <ul className="mt-2 border-l border-accent/50 pl-3">
                              {tool.entries.map((entry, index) => (
                                <li key={`${entry.href}-${index}`}>
                                  <Link
                                    href={entry.href}
                                    className="group/receipt flex min-h-11 items-baseline justify-between gap-3 py-2 text-sm transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                                  >
                                    <span className="flex min-w-0 items-baseline gap-2">
                                      <span className="font-mono text-[11px] tabular-nums text-muted">
                                        {String(index + 1).padStart(2, "0")}
                                      </span>
                                      <span className="leading-snug">{entry.title}</span>
                                    </span>
                                    <span className="shrink-0 font-mono text-[11px] text-muted">
                                      {entry.kind}
                                    </span>
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </details>
                    </li>
                  ) : (
                    <li key={tool.name}>
                      <div className="flex min-h-11 items-center justify-between gap-3 border-b border-line/70 py-2 text-base leading-snug text-muted">
                        <span className="min-w-0">{tool.name}</span>
                        <span className="shrink-0 font-mono text-[11px]">No entry yet</span>
                      </div>
                    </li>
                  ),
                )}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
