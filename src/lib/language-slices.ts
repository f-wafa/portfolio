import type { LanguageSlice } from "@/lib/github";

// Five languages plus a grouped rest keeps the legend readable at six rows,
// which is also the maximum the README card can draw.
export const MAX_SLICES = 5;

export type LanguageGroup = LanguageSlice & { slot: number };

export function groupLanguages(languages: LanguageSlice[]): LanguageGroup[] {
  const groups: LanguageGroup[] = languages
    .slice(0, MAX_SLICES)
    .map((language, slot) => ({ ...language, slot }));

  const rest = languages.slice(MAX_SLICES);

  if (rest.length > 0) {
    groups.push({
      name: `Other (${rest.length})`,
      bytes: rest.reduce((sum, language) => sum + language.bytes, 0),
      repositories: rest.reduce(
        (sum, language) => sum + language.repositories,
        0,
      ),
      share: rest.reduce((sum, language) => sum + language.share, 0),
      slot: MAX_SLICES,
    });
  }

  return groups;
}

export function formatShare(share: number) {
  const percent = share * 100;
  if (percent > 0 && percent < 0.1) return "<0.1%";
  return `${percent >= 10 ? Math.round(percent) : percent.toFixed(1)}%`;
}
