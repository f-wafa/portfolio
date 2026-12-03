import { caseStudies } from "@/content/case-studies";
import { notes } from "@/content/notes";
import { profile } from "@/content/profile";

export type ToolReceipt = {
  kind: "Case study" | "Note";
  label: string;
  href: string;
};

export type ToolEntry = {
  name: string;
  group: string;
  receipts: ToolReceipt[];
};

// The kit uses the names a person would type. Case studies sometimes list the
// underlying technology instead ("HTML" for HTML5, "React Three Fiber" for
// React), so the index matches those spellings without guessing at usage.
const STACK_ALIASES: Record<string, readonly string[]> = {
  HTML5: ["html", "html5"],
  CSS3: ["css", "css3"],
  React: ["react", "react three fiber"],
  GitHub: ["github", "github api"],
};

function stackUses(stack: readonly string[], tool: string) {
  const wanted = STACK_ALIASES[tool] ?? [tool.toLowerCase()];
  return stack.some((item) => wanted.includes(item.toLowerCase()));
}

function buildToolEntries(): ToolEntry[] {
  return profile.stack.flatMap((group) =>
    group.items.map((name) => {
      const studies = caseStudies.filter((study) =>
        stackUses(study.stack, name),
      );
      const projects = new Set(studies.map((study) => study.project));

      const receipts: ToolReceipt[] = [
        ...studies.map((study) => ({
          kind: "Case study" as const,
          label: study.title,
          href: `/work/${study.slug}`,
        })),
        ...notes
          .filter((note) => projects.has(note.project))
          .map((note) => ({
            kind: "Note" as const,
            label: note.title,
            href: `/notes/${note.slug}`,
          })),
      ];

      return { name, group: group.label, receipts };
    }),
  );
}

export const toolEntries = buildToolEntries();
