// The converter below is ported from the published tool at
// github.com/f-wafa/code-to-snippet so the portfolio demo and the real app
// escape a snippet the same way. Keep the two in sync if the tool changes.

const BACKSLASH = "\\";

// Variables VS Code understands inside a snippet body.
const VS_CODE_VARIABLES = new Set([
  "TM_SELECTED_TEXT",
  "TM_CURRENT_LINE",
  "TM_CURRENT_WORD",
  "TM_LINE_INDEX",
  "TM_LINE_NUMBER",
  "TM_FILENAME",
  "TM_FILENAME_BASE",
  "TM_DIRECTORY",
  "TM_FILEPATH",
  "RELATIVE_FILEPATH",
  "CLIPBOARD",
  "WORKSPACE_NAME",
  "WORKSPACE_FOLDER",
  "CURRENT_YEAR",
  "CURRENT_YEAR_SHORT",
  "CURRENT_MONTH",
  "CURRENT_MONTH_NAME",
  "CURRENT_MONTH_NAME_SHORT",
  "CURRENT_DATE",
  "CURRENT_DAY_NAME",
  "CURRENT_DAY_NAME_SHORT",
  "CURRENT_HOUR",
  "CURRENT_MINUTE",
  "CURRENT_SECOND",
  "CURRENT_SECONDS_UNIX",
  "CURRENT_TIMEZONE_OFFSET",
  "RANDOM",
  "RANDOM_HEX",
  "UUID",
  "BLOCK_COMMENT_START",
  "BLOCK_COMMENT_END",
  "LINE_COMMENT",
]);

export type SnippetFileOptions = {
  name: string;
  prefix: string;
  description?: string;
  scope?: string;
};

function findClosingBrace(text: string, start: number): number {
  let depth = 1;

  for (let i = start; i < text.length; i += 1) {
    const ch = text[i];

    if (ch === BACKSLASH) {
      i += 1;
      continue;
    }

    if (ch === "{") {
      depth += 1;
    } else if (ch === "}") {
      depth -= 1;
      if (depth === 0) return i;
    }
  }

  return -1;
}

function isSnippetPlaceholder(inner: string): boolean {
  // ${1}, ${1:default}, ${1|a,b|}
  if (/^\d+/.test(inner)) return true;

  // ${TM_FILENAME}, ${TM_FILENAME/(.*)/x/}, ${CLIPBOARD:...}
  const variable = /^([A-Z][A-Z0-9_]*)/.exec(inner);
  if (!variable || !VS_CODE_VARIABLES.has(variable[1])) return false;

  const next = inner[variable[1].length];
  return next === undefined || next === ":" || next === "/" || next === "|";
}

/**
 * Turn one line of plain code into snippet body text.
 * Literal backslashes are doubled and non-syntax dollars escaped, because
 * VS Code would otherwise interpret them.
 */
export function toSnippetText(
  line: string,
  keepPlaceholders: boolean,
): string {
  let out = "";

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];

    if (ch === BACKSLASH) {
      if (line[i + 1] === "$") {
        // Plain code contains "\$": keep both characters.
        out += BACKSLASH + BACKSLASH + BACKSLASH + "$";
        i += 1;
      } else {
        out += BACKSLASH + BACKSLASH;
      }
      continue;
    }

    if (ch !== "$") {
      out += ch;
      continue;
    }

    if (!keepPlaceholders) {
      out += BACKSLASH + "$";
      continue;
    }

    if (line[i + 1] === "{") {
      const end = findClosingBrace(line, i + 2);
      if (end !== -1 && isSnippetPlaceholder(line.slice(i + 2, end))) {
        out += line.slice(i, end + 1);
        i = end;
        continue;
      }
      out += BACKSLASH + "$";
      continue;
    }

    const digits = /^\d+/.exec(line.slice(i + 1));
    if (digits) {
      out += "$" + digits[0];
      i += digits[0].length;
      continue;
    }

    const variable = /^[A-Z][A-Z0-9_]*/.exec(line.slice(i + 1));
    if (variable && VS_CODE_VARIABLES.has(variable[0])) {
      out += "$" + variable[0];
      i += variable[0].length;
      continue;
    }

    out += BACKSLASH + "$";
  }

  return out;
}

export function splitLines(code: string): string[] {
  return code.replace(/\r\n?/g, "\n").split("\n");
}

export function slugify(value: string): string {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");

  return slug || "snippet";
}

export function buildSnippetFile(
  code: string,
  options: SnippetFileOptions,
  keepPlaceholders: boolean,
): { json: string; fileName: string } {
  const body = splitLines(code).map((line) =>
    toSnippetText(line, keepPlaceholders),
  );
  const snippet: {
    prefix: string;
    body: string[];
    description?: string;
    scope?: string;
  } = { prefix: options.prefix, body };

  if (options.description) snippet.description = options.description;
  if (options.scope) snippet.scope = options.scope;

  const file: Record<string, typeof snippet> = {};
  file[options.name] = snippet;

  return {
    json: `${JSON.stringify(file, null, 2)}\n`,
    fileName: `${slugify(options.name || "snippet")}.code-snippets`,
  };
}
