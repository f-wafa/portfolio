import { Reveal } from "@/components/reveal";
import { SectionLabel } from "@/components/section-label";
import { ToolsIndex } from "@/components/tools-index";
import { toolEntries } from "@/content/tool-index";

export function ToolsSection() {
  return (
    <section
      id="tools"
      tabIndex={-1}
      className="border-t border-line focus:outline-none"
    >
      <div className="mx-auto max-w-[1180px] px-5 py-16 sm:px-8 sm:py-20">
        <Reveal>
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <SectionLabel index="03">Tools</SectionLabel>
              <div className="heading-mask">
                <h2 className="heading-rise mt-5 max-w-[15ch] text-balance text-[clamp(2rem,4.6vw,3.35rem)] font-semibold leading-[1.02] tracking-[-0.04em]">
                  {"The "}
                  <em className="font-serif font-normal italic tracking-[-0.02em] text-accent">
                    kit
                  </em>
                  {" behind the work."}
                </h2>
              </div>
            </div>

            <div className="lg:col-span-5 lg:pb-2">
              <p className="max-w-[44ch] text-[0.9375rem] leading-relaxed text-muted">
                Grouped by where they sit in the process. Open a name to see the
                case study or note behind it. Names without an entry say so.
              </p>
            </div>
          </div>
        </Reveal>

        <ToolsIndex entries={toolEntries} />
      </div>
    </section>
  );
}
