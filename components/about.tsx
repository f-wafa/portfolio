import { Reveal } from "@/components/reveal";
import { aboutMeta, aboutParagraphs } from "@/data/about";
import { site } from "@/data/site";

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="border-t border-line">
      <div className="shell py-20 sm:py-28">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <Reveal>
              <p className="mono-label flex items-center gap-2">
                <span className="text-accent">{site.sections.about.index}</span>
                <span aria-hidden="true" className="text-muted/50">
                  /
                </span>
                <span>{site.sections.about.label}</span>
              </p>
              <div className="heading-mask mt-5">
                <h2
                  id="about-title"
                  className="mask-rise max-w-[13ch] text-balance text-[clamp(2rem,4.6vw,3.35rem)] font-semibold leading-[1.02] tracking-[-0.04em]"
                >
                  {site.sections.about.titleLead}
                  <em className="font-serif font-normal italic tracking-[-0.02em] text-accent">
                    {site.sections.about.titleAccent}
                  </em>
                  {site.sections.about.titleTail}
                </h2>
              </div>

              <dl className="mt-12 hidden border-t border-line lg:block">
                {aboutMeta.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-baseline justify-between gap-4 border-b border-line py-3"
                  >
                    <dt className="font-mono text-[11px] text-muted">{item.label}</dt>
                    <dd className="text-sm">{item.value}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>

          <div className="lg:col-span-7 lg:col-start-6">
            <Reveal delay={70}>
              <div className="space-y-5">
                {aboutParagraphs.map((paragraph, index) => (
                  <p
                    key={paragraph.slice(0, 24)}
                    className={
                      index === 0
                        ? "text-pretty text-[1.125rem] leading-[1.7]"
                        : "text-[1.0625rem] leading-[1.75] text-muted"
                    }
                  >
                    {paragraph}
                  </p>
                ))}
              </div>

              <dl className="mt-10 border-t border-line lg:hidden">
                {aboutMeta.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-baseline justify-between gap-4 border-b border-line py-3"
                  >
                    <dt className="font-mono text-[11px] text-muted">{item.label}</dt>
                    <dd className="text-sm">{item.value}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
