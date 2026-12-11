import { GitHubPanel } from "@/components/github-panel";
import { SectionHeading } from "@/components/section-heading";
import { site } from "@/data/site";
import { getGitHubData } from "@/lib/github";

export async function GitHub() {
  const initial = await getGitHubData();

  return (
    <section id="github" aria-labelledby="github-title" className="border-t border-line">
      <div className="shell py-20 sm:py-28">
        <SectionHeading id="github-title" {...site.sections.github} />
        <GitHubPanel initial={initial} />
      </div>
    </section>
  );
}
