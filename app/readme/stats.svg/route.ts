import { unstable_cache } from "next/cache";
import { getGitHubActivity, getGitHubStats } from "@/lib/readme/github";
import { buildStatsSvg } from "@/lib/readme/readme-svg";
import type { SvgTheme } from "@/lib/readme/readme-svg";

// GitHub's camo proxy follows the origin cache headers; the stricter set
// asks it to re-read the card instead of holding a stale copy for a day.
const CACHE_CONTROL = "no-store, no-cache, max-age=0, must-revalidate";

async function renderCard(theme: SvgTheme, motion: boolean) {
  const [stats, activity] = await Promise.all([getGitHubStats(), getGitHubActivity()]);
  return buildStatsSvg(stats, activity, theme, motion);
}

const cachedCard = unstable_cache(renderCard, ["readme-stats"], { revalidate: 3600 });

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const theme: SvgTheme = params.get("theme") === "dark" ? "dark" : "light";
  const motion = params.get("motion") !== "off";

  return new Response(await cachedCard(theme, motion), {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": CACHE_CONTROL,
    },
  });
}
