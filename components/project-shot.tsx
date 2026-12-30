"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type FocusEvent, type PointerEvent } from "react";
import type { ProjectPreview, ProjectPreviewImage } from "@/data/projects";

const SIZES = "(min-width: 1024px) 58vw, calc(100vw - 2.5rem)";
// Start loading the alternate state about one screen before the card arrives,
// so the first hover never waits on the network.
const PRELOAD_MARGIN = "900px 0px";

function displayHref(href: string) {
  return href.replace(/^https?:\/\//, "").replace(/\/$/, "");
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function ShotImage({
  image,
  className,
  loading,
  decorative = false,
}: {
  image: ProjectPreviewImage;
  className: string;
  loading: "eager" | "lazy";
  decorative?: boolean;
}) {
  return (
    <Image
      src={image.src}
      alt={decorative ? "" : image.alt}
      aria-hidden={decorative ? true : undefined}
      width={image.width}
      height={image.height}
      sizes={SIZES}
      quality={90}
      loading={loading}
      className={`shot-layer ${className}`}
    />
  );
}

export function ProjectShot({ preview }: { preview: ProjectPreview }) {
  const shotRef = useRef<HTMLAnchorElement>(null);
  const frameRef = useRef<HTMLSpanElement>(null);
  const hoveringRef = useRef(false);
  const keyboardFocusRef = useRef(false);
  const [active, setActive] = useState(false);
  const [armed, setArmed] = useState(false);
  const [flipArmed, setFlipArmed] = useState(false);

  useEffect(() => {
    const shot = shotRef.current;
    if (!shot) return;
    if (typeof IntersectionObserver === "undefined") return;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        // Both base themes load so a theme switch never shows a blank card.
        setArmed(true);
        if (finePointer.matches) setFlipArmed(true);
        observer.disconnect();
      },
      { rootMargin: PRELOAD_MARGIN },
    );
    observer.observe(shot);
    return () => observer.disconnect();
  }, []);

  // The reveal always starts or ends at the pointer, so the next view reads as
  // coming from the direction the cursor entered or left.
  function placeReveal(target: "center" | { x: number; y: number }) {
    const shot = shotRef.current;
    const frame = frameRef.current;
    if (!shot || !frame) return;
    const rect = frame.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    let x = rect.width / 2;
    let y = rect.height / 2;
    if (target !== "center") {
      x = clamp(target.x - rect.left, 0, rect.width);
      y = clamp(target.y - rect.top, 0, rect.height);
    }
    const radius = Math.hypot(Math.max(x, rect.width - x), Math.max(y, rect.height - y)) + 16;
    shot.style.setProperty("--shot-x", `${x.toFixed(1)}px`);
    shot.style.setProperty("--shot-y", `${y.toFixed(1)}px`);
    shot.style.setProperty("--shot-r", `${radius.toFixed(1)}px`);
  }

  function onPointerEnter(event: PointerEvent<HTMLAnchorElement>) {
    if (event.pointerType === "touch") return;
    hoveringRef.current = true;
    placeReveal({ x: event.clientX, y: event.clientY });
    setActive(true);
  }

  function onPointerLeave(event: PointerEvent<HTMLAnchorElement>) {
    if (event.pointerType === "touch") return;
    hoveringRef.current = false;
    if (keyboardFocusRef.current) return;
    placeReveal({ x: event.clientX, y: event.clientY });
    setActive(false);
  }

  function onFocus(event: FocusEvent<HTMLAnchorElement>) {
    if (hoveringRef.current || !event.currentTarget.matches(":focus-visible")) return;
    keyboardFocusRef.current = true;
    placeReveal("center");
    setActive(true);
  }

  function onBlur() {
    keyboardFocusRef.current = false;
    if (hoveringRef.current) return;
    placeReveal("center");
    setActive(false);
  }

  const external = preview.href.startsWith("http");
  const baseLoading = armed ? "eager" : "lazy";
  const flipLoading = flipArmed ? "eager" : "lazy";

  return (
    <a
      ref={shotRef}
      href={preview.href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      aria-label={preview.hrefLabel}
      data-preview-kind={preview.kind}
      data-preview-active={active ? "true" : "false"}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      onFocus={onFocus}
      onBlur={onBlur}
      className="project-shot block overflow-hidden rounded-sm border border-line bg-surface transition-colors hover:border-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <span className="flex h-9 items-center justify-between gap-3 border-b border-line px-4">
        <span className="truncate font-mono text-[11px] text-muted">
          {displayHref(preview.href)}
        </span>
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="h-3.5 w-3.5 shrink-0 text-muted"
        >
          <path d="M5 11 11 5" />
          <path d="M6 5h5v5" />
        </svg>
      </span>
      <span
        ref={frameRef}
        className="relative block aspect-[4/3] overflow-hidden bg-paper lg:aspect-[16/10]"
      >
        {preview.kind === "themes" ? (
          <>
            <ShotImage image={preview.light} loading={baseLoading} className="shot-base-light" />
            <ShotImage image={preview.dark} loading={baseLoading} className="shot-base-dark" />
            <ShotImage
              image={preview.dark}
              loading={flipLoading}
              className="shot-flip shot-flip-dark"
              decorative
            />
            <ShotImage
              image={preview.light}
              loading={flipLoading}
              className="shot-flip shot-flip-light"
              decorative
            />
          </>
        ) : (
          <>
            <ShotImage
              image={preview.primary}
              loading={baseLoading}
              className="shot-base-primary"
            />
            <ShotImage
              image={preview.alternate}
              loading={flipLoading}
              className="shot-flip shot-flip-gallery"
              decorative
            />
          </>
        )}
        <span aria-hidden="true" className="shot-veil" />
      </span>
    </a>
  );
}
