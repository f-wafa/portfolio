import { cacheLife } from "next/cache";
import { getGitHubActivity, getGitHubStats } from "@/lib/github";
import { buildStatsSvg } from "@/lib/readme-svg";
import type { SvgTheme } from "@/lib/readme-svg";

// GitHub's camo proxy follows the origin cache headers; the stricter set
// asks it to re-read the card instead of holding a stale copy for a day.
const CACHE_CONTROL = "no-store, no-cache, max-age=0, must-revalidate";

async function renderCard(theme: SvgTheme, motion: boolean) {
  "use cache";
  cacheLife("hours");

  const [stats, activity] = await Promise.all([
    getGitHubStats(),
    getGitHubActivity(),
  ]);
  return buildStatsSvg(stats, activity, theme, motion);
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const theme: SvgTheme = params.get("theme") === "dark" ? "dark" : "light";
  const motion = params.get("motion") !== "off";

  return new Response(await renderCard(theme, motion), {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": CACHE_CONTROL,
    },
  });
}
