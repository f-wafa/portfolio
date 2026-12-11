import { SectionHeading } from "@/components/section-heading";
import { ToolsExplorer } from "@/components/tools-explorer";
import { site } from "@/data/site";

export function Tools() {
  return (
    <section id="tools" aria-labelledby="tools-title" className="border-t border-line">
      <div className="shell py-16 sm:py-20">
        <SectionHeading id="tools-title" {...site.sections.tools} />
        <ToolsExplorer />
      </div>
    </section>
  );
}
