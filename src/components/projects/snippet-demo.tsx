"use client";

import Image from "next/image";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  ArrowUpRightIcon,
  CheckIcon,
  ChevronDownIcon,
  CopyIcon,
  DownloadIcon,
} from "@/components/icons";
import { buildSnippetFile, type SnippetFileOptions } from "@/lib/snippet";

const SAMPLE_CODE = [
  "// Greet ${1:name} from ${TM_FILENAME}",
  'const price = "$" + total;',
  "const digits = /\\d+/g;",
  "",
  "function greet(name) {",
  '\treturn "Hello, " + name;',
  "}",
].join("\n");

const SNIPPET: SnippetFileOptions = {
  name: "Portfolio demo",
  prefix: "demo",
  description: "Converted in the portfolio demo",
  scope: "javascript",
};

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

type Status = "idle" | "copied" | "error";

type SnippetDemoProps = {
  image: string;
  imageAlt: string;
  title: string;
  destination: string;
  destinationLabel: string;
};

function fallbackCopy(text: string) {
  const previous = document.activeElement as HTMLElement | null;
  const helper = document.createElement("textarea");
  helper.value = text;
  helper.setAttribute("readonly", "");
  helper.style.position = "fixed";
  helper.style.top = "-1000px";
  helper.style.opacity = "0";
  document.body.appendChild(helper);
  helper.select();

  let copied = false;
  try {
    copied = document.execCommand("copy");
  } catch {
    copied = false;
  }

  helper.remove();
  if (previous && typeof previous.focus === "function") previous.focus();
  return copied;
}

export function SnippetDemo({
  image,
  imageAlt,
  title,
  destination,
  destinationLabel,
}: SnippetDemoProps) {
  const demoId = useId();
  const codeId = `${demoId}-code`;
  const placeholdersId = `${demoId}-placeholders`;
  const placeholdersLabelId = `${demoId}-placeholders-label`;
  const placeholdersHintId = `${demoId}-placeholders-hint`;
  const outputLabelId = `${demoId}-output-label`;
  const panelId = `${demoId}-panel`;

  const [open, setOpen] = useState(false);
  const [code, setCode] = useState(SAMPLE_CODE);
  const [keepPlaceholders, setKeepPlaceholders] = useState(true);
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const timer = useRef<number | null>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const { json, fileName } = useMemo(
    () => buildSnippetFile(code, SNIPPET, keepPlaceholders),
    [code, keepPlaceholders],
  );

  const isEmpty = code.trim().length === 0;

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  function resetStatus() {
    if (timer.current) window.clearTimeout(timer.current);
    setStatus("idle");
    setMessage("");
  }

  function showMessage(next: Status, text: string) {
    if (timer.current) window.clearTimeout(timer.current);
    setStatus(next);
    setMessage(text);

    if (next !== "error") {
      timer.current = window.setTimeout(() => {
        setStatus("idle");
        setMessage("");
      }, 3000);
    }
  }

  async function copyJson() {
    if (isEmpty) return;

    let copied = false;

    try {
      if (!navigator.clipboard) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(json);
      copied = true;
    } catch {
      copied = fallbackCopy(json);
    }

    if (copied) {
      showMessage("copied", "Snippet JSON copied to the clipboard.");
    } else {
      showMessage("error", "Copy failed. Select the JSON above and copy it.");
    }
  }

  function downloadJson() {
    if (isEmpty) return;

    try {
      const blob = new Blob([json], {
        type: "application/json;charset=utf-8",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      showMessage("idle", "Snippet file downloaded.");
    } catch {
      showMessage("error", "Download failed. Copy the JSON instead.");
    }
  }

  return (
    <div className="overflow-hidden rounded-sm border border-line bg-surface">
      <button
        ref={toggleRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? "Close live demo" : "Open live demo"}
        className="group/toggle flex min-h-11 w-full items-center justify-between gap-3 border-b border-line px-4 py-3 text-left transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <span className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent">
            Live demo
          </span>
          <span className="hidden font-mono text-[11px] text-muted sm:inline">
            {fileName}
          </span>
        </span>
        <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[11px] text-muted transition-colors group-hover/toggle:text-accent">
          {open ? "Close" : "Open"}
          <ChevronDownIcon
            className={`h-3.5 w-3.5 transition-transform motion-reduce:transition-none ${
              open ? "rotate-180" : ""
            }`}
          />
        </span>
      </button>

      {!open ? (
        <a
          href={destination}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${title} at ${destinationLabel}`}
          className="project-shot group/shot block bg-surface transition-colors hover:bg-paper focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
        >
          <span className="flex h-8 items-center justify-between gap-3 border-b border-line px-3">
            <span className="truncate font-mono text-[11px] text-muted">
              {destinationLabel}
            </span>
            <ArrowUpRightIcon className="h-3.5 w-3.5 shrink-0 text-muted transition-colors group-hover/shot:text-accent" />
          </span>
          <span className="relative block bg-paper">
            <Image
              src={image}
              alt={imageAlt}
              width={1207}
              height={952}
              quality={90}
              sizes="(min-width: 1024px) 58vw, calc(100vw - 2.5rem)"
              className="shot-print block aspect-[4/3] w-full object-cover object-center lg:aspect-[16/10]"
            />
            <span aria-hidden="true" className="shot-veil" />
          </span>
        </a>
      ) : null}

      <div
        id={panelId}
        hidden={!open}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            setOpen(false);
            toggleRef.current?.focus();
          }
        }}
        className="space-y-4 p-4"
      >
        <div>
          <label
            htmlFor={codeId}
            className="font-mono text-[11px] text-muted"
          >
            Plain code
          </label>
          <textarea
            id={codeId}
            value={code}
            onChange={(event) => {
              setCode(event.target.value);
              resetStatus();
            }}
            rows={8}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            className="mt-2 w-full resize-y rounded-sm border border-line bg-paper px-3 py-2 font-mono text-base leading-[1.6] text-ink transition-colors focus:border-accent focus:outline-2 focus:outline-offset-2 focus:outline-accent sm:text-[13px]"
          />
        </div>

        <label
          htmlFor={placeholdersId}
          className="flex cursor-pointer items-start gap-3 py-1"
        >
          <input
            id={placeholdersId}
            type="checkbox"
            checked={keepPlaceholders}
            onChange={(event) => {
              setKeepPlaceholders(event.target.checked);
              resetStatus();
            }}
            aria-labelledby={placeholdersLabelId}
            aria-describedby={placeholdersHintId}
            className={`mt-0.5 h-4 w-4 shrink-0 accent-[var(--accent)] ${FOCUS_RING}`}
          />
          <span className="text-[13px] leading-snug text-ink">
            <span id={placeholdersLabelId}>Keep placeholders</span>
            <span
              id={placeholdersHintId}
              className="mt-0.5 block text-xs leading-relaxed text-muted"
            >
              Leaves <code className="font-mono text-[11px]">{"${1:name}"}</code>{" "}
              and <code className="font-mono text-[11px]">{"${TM_FILENAME}"}</code>{" "}
              as tab stops. Turn it off to treat every dollar as text.
            </span>
          </span>
        </label>

        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <p id={outputLabelId} className="font-mono text-[11px] text-muted">
              Snippet file
            </p>
            <p className="font-mono text-[11px] text-muted">{fileName}</p>
          </div>
          <div
            role="region"
            aria-labelledby={outputLabelId}
            tabIndex={0}
            className="mt-2 max-h-52 overflow-auto rounded-sm border border-line bg-paper px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <pre className="font-mono text-[12px] leading-[1.65] text-ink sm:text-[13px]">
              {isEmpty ? "Paste code above to see the snippet file." : json}
            </pre>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={copyJson}
            disabled={isEmpty}
            className={`press inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-sm bg-accent px-4 text-sm font-semibold text-accent-contrast hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none ${FOCUS_RING}`}
          >
            <span className="grid h-4 w-4 place-items-center" aria-hidden="true">
              <CopyIcon
                className={`col-start-1 row-start-1 h-4 w-4 transition-opacity duration-150 ${
                  status === "copied" ? "opacity-0" : "opacity-100"
                }`}
              />
              <CheckIcon
                className={`col-start-1 row-start-1 h-4 w-4 ${
                  status === "copied" ? "copy-pop" : "opacity-0"
                }`}
              />
            </span>

            {/* One grid cell for both labels keeps the button width stable
                when it flips to the confirmation. */}
            <span className="grid text-left">
              <span
                aria-hidden={status === "copied"}
                className={`col-start-1 row-start-1 transition-opacity duration-150 ${
                  status === "copied" ? "opacity-0" : "opacity-100"
                }`}
              >
                Copy JSON
              </span>
              <span
                aria-hidden={status !== "copied"}
                className={`col-start-1 row-start-1 transition-opacity duration-150 ${
                  status === "copied" ? "opacity-100" : "opacity-0"
                }`}
              >
                Copied
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={downloadJson}
            disabled={isEmpty}
            className={`press inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-sm border border-ink px-4 text-sm font-medium hover:bg-ink hover:text-paper disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none ${FOCUS_RING}`}
          >
            <DownloadIcon className="h-4 w-4" />
            Download
          </button>
        </div>

        <p
          role="status"
          aria-live="polite"
          className="min-h-5 text-xs leading-relaxed text-muted"
        >
          {message}
        </p>

        <p className="border-t border-line pt-3 text-xs leading-relaxed text-muted">
          This runs the same escaping rules as the published converter. The
          snippet details are fixed for the demo.{" "}
          <a
            href="https://f-wafa.github.io/code-to-snippet/"
            target="_blank"
            rel="noopener noreferrer"
            className="group/link inline-flex items-center gap-1 font-medium text-ink underline decoration-line underline-offset-2 transition-colors hover:text-accent hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Open the full converter
            <ArrowUpRightIcon className="h-3 w-3 transition-transform group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5" />
          </a>
        </p>
      </div>
    </div>
  );
}
