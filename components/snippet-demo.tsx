"use client";

import { useMemo, useState } from "react";

const INITIAL_CODE = `// Greet \${1:name} from \${TM_FILENAME}
const price = "$" + total;
const digits = /\\d+/g;

function greet(name) {
\treturn "Hello, " + name;
}`;

function encodeLine(line: string, keepPlaceholders: boolean) {
  let output = "";

  for (let index = 0; index < line.length; index += 1) {
    const character = line[index];

    if (character === "\\") {
      output += "\\\\";
      continue;
    }

    if (character === "$") {
      const next = line[index + 1];

      if (keepPlaceholders && next !== undefined && /\d/.test(next)) {
        let cursor = index + 1;
        while (cursor < line.length && /\d/.test(line[cursor])) cursor += 1;
        output += line.slice(index, cursor);
        index = cursor - 1;
        continue;
      }

      if (keepPlaceholders && next === "{") {
        let depth = 0;
        let cursor = index + 1;
        for (; cursor < line.length; cursor += 1) {
          if (line[cursor] === "{") depth += 1;
          if (line[cursor] === "}") {
            depth -= 1;
            if (depth === 0) {
              cursor += 1;
              break;
            }
          }
        }
        const token = line.slice(index, cursor);
        if (token.includes("}")) {
          output += token;
          index = cursor - 1;
          continue;
        }
      }

      output += "\\$";
      continue;
    }

    output += character;
  }

  return output;
}

function buildSnippet(code: string, keepPlaceholders: boolean) {
  const body = code
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => encodeLine(line, keepPlaceholders));

  return JSON.stringify(
    {
      "Portfolio demo": {
        prefix: "demo",
        body,
        description: "Converted in the portfolio demo",
        scope: "javascript",
      },
    },
    null,
    2,
  );
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.opacity = "0";
    document.body.appendChild(field);
    field.select();
    const copied = document.execCommand("copy");
    document.body.removeChild(field);
    return copied;
  }
}

export function SnippetDemo() {
  const [code, setCode] = useState(INITIAL_CODE);
  const [keepPlaceholders, setKeepPlaceholders] = useState(true);
  const [status, setStatus] = useState("");
  const output = useMemo(() => buildSnippet(code, keepPlaceholders), [code, keepPlaceholders]);

  async function handleCopy() {
    const copied = await copyText(output);
    setStatus(
      copied
        ? "Snippet copied to the clipboard."
        : "Copy failed. Select the JSON and copy it manually.",
    );
  }

  function handleDownload() {
    const blob = new Blob([output], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "portfolio-demo.code-snippets";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setStatus("Snippet file downloaded.");
  }

  return (
    <details
      id="snippet-demo"
      className="group/demo mt-5 scroll-mt-24 overflow-hidden rounded-sm border border-accent/60 bg-surface"
    >
      <summary className="flex min-h-16 cursor-pointer list-none items-start justify-between gap-3 border-b border-transparent bg-accent/[0.06] px-4 py-3 transition-colors hover:bg-accent/[0.1] group-open/demo:border-accent/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:items-center [&::-webkit-details-marker]:hidden">
        <span className="flex min-w-0 flex-col gap-1">
          <span className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
            <span className="text-sm font-semibold text-ink">Try the live demo</span>
            <span className="font-mono text-[10px] text-accent">code-to-snippet</span>
          </span>
          <span className="text-xs leading-relaxed text-muted">
            Paste code, keep placeholders, then copy or download a snippet file.
          </span>
        </span>
        <span className="inline-flex shrink-0 items-center gap-1.5 pt-0.5 font-mono text-[11px] text-accent transition-colors group-hover/demo:text-accent-hover sm:pt-0">
          <span className="group-open/demo:hidden">Open</span>
          <span className="hidden group-open/demo:inline">Close</span>
          <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="h-4 w-4 transition-transform group-open/demo:rotate-180"
          >
            <path d="m4 6 4 4 4-4" />
          </svg>
        </span>
      </summary>

      <div className="space-y-4 p-4">
        <div>
          <label htmlFor="snippet-code" className="font-mono text-[11px] text-muted">
            Plain code
          </label>
          <textarea
            id="snippet-code"
            value={code}
            onChange={(event) => {
              setCode(event.target.value);
              setStatus("");
            }}
            rows={8}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            className="mt-2 w-full resize-y rounded-sm border border-line bg-paper px-3 py-2 font-mono text-base leading-[1.6] text-ink transition-colors focus:border-accent focus:outline-2 focus:outline-offset-2 focus:outline-accent sm:text-[13px]"
          />
        </div>

        <label
          htmlFor="snippet-placeholders"
          className="flex cursor-pointer items-start gap-3 py-1"
        >
          <input
            id="snippet-placeholders"
            type="checkbox"
            checked={keepPlaceholders}
            onChange={(event) => {
              setKeepPlaceholders(event.target.checked);
              setStatus("");
            }}
            aria-describedby="snippet-placeholders-hint"
            className="mt-0.5 h-4 w-4 shrink-0 accent-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          />
          <span className="text-[13px] leading-snug text-ink">
            Keep placeholders
            <span
              id="snippet-placeholders-hint"
              className="mt-0.5 block text-xs leading-relaxed text-muted"
            >
              Leaves <code className="font-mono text-[11px]">{"${1:name}"}</code> and{" "}
              <code className="font-mono text-[11px]">{"${TM_FILENAME}"}</code> as tab stops. Turn
              it off to treat every dollar as text.
            </span>
          </span>
        </label>

        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <p id="snippet-output-label" className="font-mono text-[11px] text-muted">
              Snippet file
            </p>
            <p className="font-mono text-[11px] text-muted">portfolio-demo.code-snippets</p>
          </div>
          <div
            role="region"
            aria-labelledby="snippet-output-label"
            tabIndex={0}
            data-lenis-prevent
            className="mt-2 max-h-52 overflow-auto rounded-sm border border-line bg-paper px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <pre className="font-mono text-[12px] leading-[1.65] text-ink sm:text-[13px]">
              {output}
            </pre>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="press inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-sm bg-accent px-4 text-sm font-semibold text-accent-contrast hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:flex-none"
          >
            <svg
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="h-4 w-4"
            >
              <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
              <path d="M10.5 5.5v-1a1.5 1.5 0 0 0-1.5-1.5H4a1.5 1.5 0 0 0-1.5 1.5v5A1.5 1.5 0 0 0 4 11h1" />
            </svg>
            Copy JSON
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="press inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-sm border border-ink px-4 text-sm font-medium hover:bg-ink hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:flex-none"
          >
            <svg
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="h-4 w-4"
            >
              <path d="M8 2.5v8" />
              <path d="m4.5 7 3.5 3.5L11.5 7" />
              <path d="M2.5 13.5h11" />
            </svg>
            Download
          </button>
        </div>

        <p role="status" aria-live="polite" className="min-h-5 text-xs leading-relaxed text-muted">
          {status}
        </p>

        <p className="border-t border-line pt-3 text-xs leading-relaxed text-muted">
          This runs the same escaping rules as the published converter. The snippet details are
          fixed for the demo.
        </p>
      </div>
    </details>
  );
}
