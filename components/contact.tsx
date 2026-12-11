import Link from "next/link";
import { EmailActions } from "@/components/email-actions";
import { Reveal } from "@/components/reveal";
import { contactLinks, mailtoHref, site } from "@/data/site";

export function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="border-t border-line">
      <div className="shell py-20 sm:py-28">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <Reveal>
              <p className="mono-label flex items-center gap-2">
                <span className="text-accent">{site.sections.contact.index}</span>
                <span aria-hidden="true" className="text-muted/50">
                  /
                </span>
                <span>{site.sections.contact.label}</span>
              </p>
              <div className="heading-mask mt-5">
                <h2
                  id="contact-title"
                  className="mask-rise max-w-[15ch] text-balance text-[clamp(2rem,4.6vw,3.35rem)] font-semibold leading-[1.02] tracking-[-0.04em]"
                >
                  {site.sections.contact.titleLead}
                  <em className="font-serif font-normal italic tracking-[-0.02em] text-accent">
                    {site.sections.contact.titleAccent}
                  </em>
                  {site.sections.contact.titleTail}
                </h2>
              </div>
              <p className="mt-6 max-w-[44ch] text-[1.0625rem] leading-[1.7] text-muted">
                {site.sections.contact.intro}
              </p>

              <div className="mt-10 rounded-sm border border-line bg-surface p-5 sm:p-6">
                <p className="marker">Write to me</p>
                <a
                  href={mailtoHref()}
                  className="mt-2 inline-flex min-h-11 items-center break-all py-px font-mono text-[clamp(1.125rem,3.4vw,1.75rem)] tracking-[-0.02em] underline decoration-line underline-offset-[5px] transition-colors hover:text-accent hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                >
                  {site.email}
                </a>
                <EmailActions email={site.email} mailto={mailtoHref()} />
                <p className="mt-2 text-xs leading-relaxed text-muted">
                  The draft opens in your email app. There is no form and no server to send to.
                </p>
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-4 lg:col-start-9">
            <Reveal delay={80}>
              <p className="marker">Elsewhere</p>
              <ul className="mt-3 border-t border-line">
                {contactLinks.map((link) =>
                  link.external ? (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex min-h-11 items-baseline justify-between gap-4 border-b border-line py-3 text-sm transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                      >
                        <span className="flex min-w-0 items-baseline gap-2">
                          <span className="font-mono text-[11px] text-muted">{link.label}</span>
                          <span className="truncate">{link.value}</span>
                        </span>
                        <svg
                          viewBox="0 0 16 16"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                          className="h-3.5 w-3.5 shrink-0 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
                        >
                          <path d="M5 11 11 5" />
                          <path d="M6 5h5v5" />
                        </svg>
                      </a>
                    </li>
                  ) : (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        download={link.download}
                        className="group flex min-h-11 items-baseline justify-between gap-4 border-b border-line py-3 text-sm transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                      >
                        <span className="flex min-w-0 items-baseline gap-2">
                          <span className="font-mono text-[11px] text-muted">{link.label}</span>
                          <span className="truncate">{link.value}</span>
                        </span>
                        <svg
                          viewBox="0 0 16 16"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                          className="h-3.5 w-3.5 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-accent"
                        >
                          <path d="M3 8h10" />
                          <path d="m9 4 4 4-4 4" />
                        </svg>
                      </Link>
                    </li>
                  ),
                )}
              </ul>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
