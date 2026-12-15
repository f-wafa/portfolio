"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { site } from "@/data/site";
import { ThemeToggle } from "@/components/theme-toggle";

export function SiteHeader() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isLinks = pathname === "/links";
  const [active, setActive] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const progressRef = useRef<HTMLSpanElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const menuPanelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isHome) {
      return;
    }

    const sections = Array.from(document.querySelectorAll<HTMLElement>("main section[id]"));
    if (sections.length === 0) return;

    let frame = 0;

    function update() {
      const header = document.querySelector("header")?.getBoundingClientRect().height ?? 65;
      const probe = header + 24;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const atBottom = max - window.scrollY < 2;
      let current: string | null = null;

      if (atBottom) {
        current = sections[sections.length - 1]?.id ?? null;
      } else {
        for (const section of sections) {
          if (section.getBoundingClientRect().top > probe) break;
          current = section.id;
        }
      }

      setActive((value) => (value === current ? value : current));
    }

    function onScroll() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    }

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("hashchange", onScroll);
    const resize = new ResizeObserver(onScroll);
    resize.observe(document.body);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("hashchange", onScroll);
      resize.disconnect();
    };
  }, [isHome, pathname]);

  useEffect(() => {
    let frame = 0;

    function update() {
      const bar = progressRef.current;
      if (!bar) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      bar.style.transform = `scaleX(${progress})`;
    }

    function onScroll() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    }

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const firstLink = menuPanelRef.current?.querySelector<HTMLAnchorElement>("a");
    firstLink?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const homeHref = (id: string) => (isHome ? `#${id}` : `/#${id}`);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-paper">
      <div className="shell relative flex h-16 items-center justify-between gap-4">
        <Link
          href="/#top"
          className="-mx-2 inline-flex min-h-11 items-center px-2 text-xl font-semibold tracking-[-0.04em]"
        >
          {site.wordmark}
          <span className="text-accent">.</span>
          <span className="sr-only">, {site.name}, back to top</span>
        </Link>

        {isLinks ? (
          <Link
            href="/#work"
            className="absolute left-1/2 top-1/2 inline-flex min-h-11 -translate-x-1/2 -translate-y-1/2 items-center px-2.5 text-sm font-medium text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Portfolio
          </Link>
        ) : (
          <nav
            aria-label="Primary"
            className="absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 md:block"
          >
            <ul className="group flex items-center">
              {site.nav.map((item) => {
                const isActive = isHome && active === item.id;
                return (
                  <li key={item.id}>
                    <a
                      href={homeHref(item.id)}
                      aria-current={isActive ? "location" : undefined}
                      aria-label={`${item.index} ${item.label}`}
                      className={`group/item relative inline-flex min-h-11 items-center whitespace-nowrap rounded-sm px-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                        isActive ? "text-ink" : "text-muted hover:text-ink"
                      }`}
                    >
                      <span
                        className={`font-mono text-[10px] tabular-nums transition-colors ${
                          isActive ? "text-accent" : "text-muted group-hover:text-ink"
                        }`}
                      >
                        {item.index}
                      </span>
                      <span className="ml-1.5 w-[3.5rem] overflow-hidden whitespace-nowrap text-left opacity-0 transition-opacity duration-300 group-focus-within:opacity-100 group-hover:opacity-100 motion-reduce:transition-none">
                        {item.label}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`absolute inset-x-2 bottom-1 h-px origin-center bg-accent transition-transform duration-300 ${
                          isActive ? "scale-x-100" : "scale-x-0 group-hover/item:scale-x-100"
                        }`}
                      />
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}

        <div className="flex items-center gap-1">
          <ThemeToggle />

          <button
            ref={menuButtonRef}
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-sm text-ink transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent md:hidden"
            hidden={isLinks}
          >
            <span aria-hidden="true" className="grid w-5 gap-1.5">
              <span
                className={`h-px w-full bg-current transition-transform duration-300 ${
                  menuOpen ? "translate-y-[3.5px] rotate-45" : ""
                }`}
              />
              <span
                className={`h-px w-full bg-current transition-transform duration-300 ${
                  menuOpen ? "-translate-y-[3.5px] -rotate-45" : ""
                }`}
              />
            </span>
          </button>
        </div>
      </div>

      <div
        id="mobile-menu"
        ref={menuPanelRef}
        hidden={!menuOpen || isLinks}
        className="border-b border-line bg-paper md:hidden"
      >
        <nav aria-label="Sections" className="shell flex flex-col pb-3">
          {site.nav.map((item) => (
            <a
              key={item.id}
              href={homeHref(item.id)}
              onClick={closeMenu}
              className="flex min-h-12 items-center justify-between border-t border-line text-base transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <span>{item.label}</span>
              <span aria-hidden="true" className="font-mono text-[11px] text-muted">
                {item.index}
              </span>
            </a>
          ))}
        </nav>
      </div>

      <span
        ref={progressRef}
        aria-hidden="true"
        className="progress-bar absolute inset-x-0 bottom-0 h-[2px] scale-x-0"
      />
    </header>
  );
}
