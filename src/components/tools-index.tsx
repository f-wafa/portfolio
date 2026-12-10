"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { ArrowRightIcon, CloseIcon } from "@/components/icons";
import type { ToolEntry } from "@/content/tool-index";

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

function normalize(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function matches(entry: ToolEntry, query: string) {
  const needle = normalize(query);
  if (!needle) return true;
  return (
    normalize(entry.name).includes(needle) ||
    normalize(entry.group).includes(needle)
  );
}

function withMatch(name: string, query: string) {
  const needle = normalize(query);
  if (!needle) return name;

  const characters: string[] = [];
  const positions: number[] = [];

  for (let index = 0; index < name.length; index += 1) {
    const character = name[index].toLowerCase();
    if (/[a-z0-9]/.test(character)) {
      characters.push(character);
      positions.push(index);
    }
  }

  const found = characters.join("").indexOf(needle);
  if (found === -1) return name;

  const start = positions[found];
  const end = positions[found + needle.length - 1] + 1;

  return (
    <>
      {name.slice(0, start)}
      <mark className="bg-accent/20 text-ink">{name.slice(start, end)}</mark>
      {name.slice(end)}
    </>
  );
}

function panelId(name: string) {
  return `tool-entry-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
}

export function ToolsIndex({ entries }: { entries: ToolEntry[] }) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const rowRef = useRef<HTMLButtonElement>(null);

  const filtered = useMemo(
    () => entries.filter((entry) => matches(entry, query)),
    [entries, query],
  );

  const groups = useMemo(() => {
    const map = new Map<string, ToolEntry[]>();

    for (const entry of filtered) {
      const list = map.get(entry.group);
      if (list) list.push(entry);
      else map.set(entry.group, [entry]);
    }

    return [...map.entries()];
  }, [filtered]);

  const withEntries = useMemo(
    () => entries.filter((entry) => entry.receipts.length > 0).length,
    [entries],
  );

  const hasQuery = query.trim().length > 0;
  const countText = hasQuery
    ? `${filtered.length} of ${entries.length} tools`
    : withEntries > 0
      ? `${entries.length} tools, ${withEntries} with entries`
      : `${entries.length} tools`;

  function handleQuery(value: string) {
    setQuery(value);

    if (!selected) return;
    const current = entries.find((entry) => entry.name === selected);
    if (current && !matches(current, value)) setSelected(null);
  }

  function clearQuery() {
    setQuery("");
    inputRef.current?.focus();
  }

  return (
    <div>
      <div className="mt-10 flex flex-col gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-[22rem]">
          <label htmlFor="tool-search" className="sr-only">
            Find a tool
          </label>
          <input
            ref={inputRef}
            id="tool-search"
            type="text"
            inputMode="search"
            value={query}
            onChange={(event) => handleQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape" && query) {
                event.preventDefault();
                clearQuery();
              }
            }}
            placeholder="Find a tool"
            autoComplete="off"
            spellCheck={false}
            className="h-11 w-full rounded-sm border border-line bg-paper pl-3 pr-12 text-sm text-ink transition-colors placeholder:text-muted focus:border-accent focus:outline-2 focus:outline-offset-2 focus:outline-accent"
          />
          {query ? (
            <button
              type="button"
              onClick={clearQuery}
              aria-label="Clear search"
              className={`absolute right-0 top-0 flex h-11 w-11 items-center justify-center text-muted transition-colors hover:text-accent ${FOCUS_RING}`}
            >
              <CloseIcon className="h-3.5 w-3.5" />
            </button>
          ) : null}
        </div>

        <p role="status" className="font-mono text-[11px] text-muted">
          {countText}
        </p>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-8 border-t border-line pt-6">
          <p className="text-[0.9375rem] leading-relaxed text-muted">
            No tool matches “{query.trim()}”.
          </p>
          <button
            type="button"
            onClick={clearQuery}
            className={`mt-1 inline-flex min-h-11 items-center text-sm font-medium text-ink transition-colors hover:text-accent ${FOCUS_RING}`}
          >
            Clear search
          </button>
        </div>
      ) : (
        <div className="mt-8 grid border-t border-line md:grid-cols-3">
          {groups.map(([label, items]) => (
            <div
              key={label}
              className={`py-6 md:border-r md:border-line md:px-7 md:first:pl-0 md:last:border-r-0 md:last:pr-0 ${
                groups.length === 1 ? "md:col-span-3" : ""
              }`}
            >
              <h3 className="text-sm font-medium">{withMatch(label, query)}</h3>

              <ul className="mt-3">
                {items.map((entry) => {
                  const expanded = selected === entry.name;
                  const count = entry.receipts.length;
                  const id = panelId(entry.name);

                  return (
                    <li key={entry.name}>
                      <button
                        type="button"
                        ref={expanded ? rowRef : undefined}
                        onClick={() => setSelected(expanded ? null : entry.name)}
                        onKeyDown={(event) => {
                          if (event.key === "Escape" && expanded) {
                            event.preventDefault();
                            setSelected(null);
                          }
                        }}
                        aria-expanded={expanded}
                        aria-controls={id}
                        aria-label={`${entry.name}, ${
                          count === 0
                            ? "no entries yet"
                            : `${count} ${count === 1 ? "entry" : "entries"}`
                        }`}
                        className={`group/row flex min-h-11 w-full items-center justify-between gap-3 border-b border-line/70 py-2 text-left text-base leading-snug transition-colors hover:text-accent ${FOCUS_RING} ${
                          expanded ? "text-accent" : ""
                        }`}
                      >
                        <span className="min-w-0">
                          {withMatch(entry.name, query)}
                        </span>
                        {count > 0 ? (
                          <span
                            className={`shrink-0 font-mono text-[11px] tabular-nums ${
                              expanded
                                ? "text-accent"
                                : "text-muted group-hover/row:text-accent"
                            }`}
                          >
                            {count}
                          </span>
                        ) : null}
                      </button>

                      <div
                        id={id}
                        inert={!expanded}
                        data-open={expanded}
                        className="accordion"
                        onKeyDown={(event) => {
                          if (event.key === "Escape") {
                            event.preventDefault();
                            rowRef.current?.focus();
                            setSelected(null);
                          }
                        }}
                      >
                        <div
                          className={
                            expanded ? "border-b border-line/70" : undefined
                          }
                        >
                          {count > 0 ? (
                            <ul className="border-l border-accent/50 pl-3">
                              {entry.receipts.map((receipt, index) => (
                                <li key={receipt.href}>
                                  <Link
                                    href={receipt.href}
                                    className={`group/receipt flex min-h-11 items-baseline justify-between gap-3 py-2 text-sm transition-colors hover:text-accent ${FOCUS_RING}`}
                                  >
                                    <span className="flex min-w-0 items-baseline gap-2">
                                      <span className="font-mono text-[11px] tabular-nums text-muted">
                                        {String(index + 1).padStart(2, "0")}
                                      </span>
                                      <span className="leading-snug">
                                        {receipt.label}
                                      </span>
                                    </span>
                                    <span className="shrink-0 font-mono text-[11px] text-muted">
                                      {receipt.kind}
                                    </span>
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <div className="border-l border-line pl-3">
                              <p className="py-2 text-sm leading-relaxed text-muted">
                                No case study or note mentions it yet.
                              </p>
                              <Link
                                href="/notes"
                                className={`group/link inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-ink transition-colors hover:text-accent ${FOCUS_RING}`}
                              >
                                Read the build log
                                <ArrowRightIcon className="h-3.5 w-3.5 transition-transform group-hover/link:translate-x-0.5" />
                              </Link>
                            </div>
                          )}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
