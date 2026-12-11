import { Reveal } from "@/components/reveal";

type SectionHeadingProps = {
  id: string;
  index: string;
  label: string;
  titleLead: string;
  titleAccent: string;
  titleTail: string;
  intro?: string;
};

export function SectionHeading({
  id,
  index,
  label,
  titleLead,
  titleAccent,
  titleTail,
  intro,
}: SectionHeadingProps) {
  return (
    <Reveal>
      <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
        <div className={intro ? "lg:col-span-7" : "lg:col-span-8"}>
          <p className="mono-label flex items-center gap-2">
            <span className="text-accent">{index}</span>
            <span aria-hidden="true" className="text-muted/50">
              /
            </span>
            <span>{label}</span>
          </p>
          <div className="heading-mask mt-5">
            <h2
              id={id}
              className="mask-rise max-w-[18ch] text-balance text-[clamp(2rem,4.6vw,3.35rem)] font-semibold leading-[1.02] tracking-[-0.04em]"
            >
              {titleLead}
              <em className="font-serif font-normal italic tracking-[-0.02em] text-accent">
                {titleAccent}
              </em>
              {titleTail}
            </h2>
          </div>
        </div>
        {intro ? (
          <div className="lg:col-span-5 lg:pb-2">
            <p className="max-w-[46ch] text-[0.9375rem] leading-relaxed text-muted">{intro}</p>
          </div>
        ) : null}
      </div>
    </Reveal>
  );
}
