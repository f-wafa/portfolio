"use client";

import { useState } from "react";
import { site } from "@/data/site";

function mailtoFor(name: string, email: string, message: string) {
  const subject = `Portfolio message from ${name}`;
  const body = `${message}\n\nFrom: ${name}\nReply to: ${email}`;
  return `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function ContactForm() {
  const [status, setStatus] = useState("");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();

    if (!name || !email || !message) {
      setStatus("Fill in your name, email, and message first.");
      return;
    }

    setStatus("Opening a draft in your email app. Send it from there.");
    window.location.href = mailtoFor(name, email, message);
  }

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(site.email);
      setStatus("Email address copied.");
    } catch {
      setStatus("Copy failed. Select the address and copy it manually.");
    }
  }

  return (
    <div className="mt-10 rounded-sm border border-line bg-surface p-5 sm:p-6">
      <p className="marker">Send a message</p>

      <form onSubmit={handleSubmit} className="mt-4 grid gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="contact-name" className="font-mono text-[11px] text-muted">
              Your name
            </label>
            <input
              id="contact-name"
              name="name"
              type="text"
              required
              autoComplete="name"
              className="mt-1.5 min-h-12 w-full rounded-sm border border-line bg-paper px-3 text-sm text-ink transition-colors focus:border-accent focus:outline-2 focus:outline-offset-2 focus:outline-accent"
            />
          </div>
          <div>
            <label htmlFor="contact-email" className="font-mono text-[11px] text-muted">
              Your email
            </label>
            <input
              id="contact-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              className="mt-1.5 min-h-12 w-full rounded-sm border border-line bg-paper px-3 text-sm text-ink transition-colors focus:border-accent focus:outline-2 focus:outline-offset-2 focus:outline-accent"
            />
          </div>
        </div>

        <div>
          <label htmlFor="contact-message" className="font-mono text-[11px] text-muted">
            Message
          </label>
          <textarea
            id="contact-message"
            name="message"
            required
            rows={5}
            className="mt-1.5 w-full resize-y rounded-sm border border-line bg-paper px-3 py-2 text-sm leading-relaxed text-ink transition-colors focus:border-accent focus:outline-2 focus:outline-offset-2 focus:outline-accent"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            className="press inline-flex min-h-12 items-center justify-center gap-2 rounded-sm bg-accent px-5 text-sm font-semibold text-accent-contrast hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            Compose email
            <svg
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="h-4 w-4"
            >
              <path d="M3 4h10v8H3z" />
              <path d="m3 4 5 4 5-4" />
            </svg>
          </button>
          <button
            type="button"
            onClick={copyAddress}
            className="inline-flex min-h-11 items-center text-xs font-medium text-muted underline decoration-line underline-offset-4 transition-colors hover:text-accent hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Or copy {site.email}
          </button>
        </div>

        <p role="status" aria-live="polite" className="min-h-5 text-xs leading-relaxed text-muted">
          {status}
        </p>

        <p className="border-t border-line pt-3 text-xs leading-relaxed text-muted">
          This form builds an email draft in your mail app. Nothing is sent or stored by this site.
        </p>
      </form>
    </div>
  );
}
