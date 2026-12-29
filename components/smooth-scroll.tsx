"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const ANCHOR_DURATION = 1.05;
const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4);

function prefersInstantScroll() {
  return (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    getComputedStyle(document.documentElement).scrollBehavior === "auto"
  );
}

export function SmoothScroll() {
  const lenisRef = useRef<Lenis | null>(null);
  const pathname = usePathname();
  const lastPathname = useRef(pathname);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      lerp: 0.075,
      wheelMultiplier: 1,
      smoothWheel: true,
      // Touch devices keep native momentum scrolling; it already feels right there.
      syncTouch: false,
      autoRaf: true,
      allowNestedScroll: true,
      stopInertiaOnNavigate: true,
    });
    lenisRef.current = lenis;

    // Own the hash-anchor glide so it respects the sticky header offset,
    // reduced motion, and CSS `scroll-behavior: auto` opt-outs.
    function onClick(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!(link instanceof HTMLAnchorElement) || link.hasAttribute("download")) return;
      if (link.target && link.target !== "_self") return;

      const url = new URL(link.href, window.location.href);
      if (
        url.origin !== window.location.origin ||
        url.pathname !== window.location.pathname ||
        url.search !== window.location.search ||
        !url.hash
      ) {
        return;
      }

      const id = decodeURIComponent(url.hash.slice(1));
      const target = document.getElementById(id);
      if (!target) return;

      // preventDefault stops both the native jump and Next's <Link> scroll handler,
      // while the click still reaches React handlers such as closing the mobile menu.
      event.preventDefault();

      if (target.hasAttribute("tabindex")) {
        target.focus({ preventScroll: true });
      }

      if (window.location.hash !== url.hash) {
        window.history.pushState(null, "", url.hash);
      }

      if (id === "top" || prefersInstantScroll()) {
        lenis.scrollTo(target, { immediate: true });
        return;
      }

      lenis.scrollTo(target, { duration: ANCHOR_DURATION, easing: easeOutQuart });
    }

    document.addEventListener("click", onClick, true);

    return () => {
      document.removeEventListener("click", onClick, true);
      lenisRef.current = null;
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    if (lastPathname.current === pathname) return;
    lastPathname.current = pathname;

    const lenis = lenisRef.current;
    if (!lenis) return;

    const frame = requestAnimationFrame(() => {
      lenis.resize();
      const hash = window.location.hash;
      const target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;

      if (hash && target) {
        if (prefersInstantScroll()) {
          lenis.scrollTo(hash, { immediate: true });
        } else {
          lenis.scrollTo(hash, { duration: ANCHOR_DURATION, easing: easeOutQuart });
        }
        return;
      }

      lenis.scrollTo(0, { immediate: true });
    });

    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  return null;
}
