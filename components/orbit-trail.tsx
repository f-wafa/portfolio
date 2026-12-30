"use client";

import { useEffect, useRef } from "react";

const PRESENCE_FLOOR = 0.02;
const NATIVE_CURSOR_SELECTOR = "input, textarea, select, [contenteditable='true']";
const INTERACTIVE_SELECTOR = "a, button, summary, label, [role='button']";

type PointerContext = {
  editable: boolean;
  interactive: boolean;
  preview: boolean;
};

function resolveContext(target: Element | null): PointerContext {
  if (!target) return { editable: false, interactive: false, preview: false };
  const editable = Boolean(target.closest(NATIVE_CURSOR_SELECTOR));
  return {
    editable,
    interactive: !editable && Boolean(target.closest(INTERACTIVE_SELECTOR)),
    preview: !editable && Boolean(target.closest(".project-shot")),
  };
}

function startOrbitTrail(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
  let width = window.innerWidth;
  let height = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();

  let accent = "#bc3d18";
  let ink = "#171512";
  let paper = "#f7f5f0";
  function readColors() {
    const styles = getComputedStyle(document.documentElement);
    accent = styles.getPropertyValue("--accent").trim() || accent;
    ink = styles.getPropertyValue("--ink").trim() || ink;
    paper = styles.getPropertyValue("--paper").trim() || paper;
  }
  readColors();

  const pointer = { x: width / 2, y: height / 2 };
  let orbitX = pointer.x;
  let orbitY = pointer.y;
  let active = false;
  let hoverPreview = false;
  let interactive = false;
  let overEditable = false;
  let pressed = false;
  let presence = 0;
  let hoverMix = 0;
  let interactiveMix = 0;
  let pressMix = 0;
  let phase = 0;
  let precession = -0.42;
  let lastFrame = 0;
  let raf = 0;
  let scrollProbe = 0;

  function draw(dt: number) {
    const visible = active && !overEditable;
    if (!visible && presence < PRESENCE_FLOOR) {
      ctx.clearRect(0, 0, width, height);
      presence = 0;
      return false;
    }

    presence += ((visible ? 1 : 0) - presence) * (1 - Math.exp(-dt * (visible ? 16 : 12)));
    hoverMix += ((hoverPreview ? 1 : 0) - hoverMix) * (1 - Math.exp(-dt * 11));
    interactiveMix += ((interactive ? 1 : 0) - interactiveMix) * (1 - Math.exp(-dt * 12));
    pressMix += ((pressed ? 1 : 0) - pressMix) * (1 - Math.exp(-dt * 24));
    if (visible) {
      phase += dt * (1.15 + hoverMix * 1.15);
      precession += dt * (0.16 + hoverMix * 0.2);
    }

    const follow = 1 - Math.exp(-dt * 13);
    orbitX += (pointer.x - orbitX) * follow;
    orbitY += (pointer.y - orbitY) * follow;

    const scale = 0.84 + presence * 0.16;
    const rx = (22 + hoverMix * 18 + interactiveMix * 3) * scale;
    const ry = (8 + hoverMix * 8 + interactiveMix * 1.4) * scale;
    const planetRadius = (8 + hoverMix * 5 + interactiveMix * 2) * scale * (1 - pressMix * 0.2);

    ctx.clearRect(0, 0, width, height);
    ctx.save();

    // The orbit: one hairline ellipse with a single satellite, passing behind
    // the planet that replaced the native cursor.
    ctx.translate(orbitX, orbitY);
    ctx.rotate(precession);
    const lineAlpha = 0.36 + hoverMix * 0.26 + interactiveMix * 0.08;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    if (hoverMix < 0.995) {
      // Idle orbit is ink; while a preview flips, the ring crossfades to accent
      // so it stays legible against the opposite-theme screenshot underneath.
      ctx.globalAlpha = lineAlpha * presence * (1 - hoverMix);
      ctx.strokeStyle = ink;
      ctx.stroke();
    }
    if (hoverMix > 0.005) {
      ctx.globalAlpha = Math.min(1, lineAlpha * presence * hoverMix * 1.35);
      ctx.strokeStyle = accent;
      ctx.stroke();
    }

    ctx.globalAlpha = 0.95 * presence;
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(
      Math.cos(phase) * rx,
      Math.sin(phase) * ry,
      (2 + hoverMix * 0.6) * scale,
      0,
      Math.PI * 2,
    );
    ctx.fill();
    ctx.restore();

    // The cursor planet: a paper disc with an ink rim and an accent nucleus.
    // The opaque fill hides the orbit behind it so the ring reads in depth.
    ctx.globalAlpha = presence;
    ctx.fillStyle = paper;
    ctx.beginPath();
    ctx.arc(pointer.x, pointer.y, planetRadius, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 0.9 * presence;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(pointer.x, pointer.y, planetRadius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.globalAlpha = 0.96 * presence;
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(pointer.x, pointer.y, 2.3 + hoverMix * 0.5, 0, Math.PI * 2);
    ctx.fill();

    return visible || presence >= PRESENCE_FLOOR;
  }

  function frame(now: number) {
    raf = 0;
    const dt = lastFrame ? Math.min((now - lastFrame) / 1000, 0.05) : 1 / 60;
    lastFrame = now;
    if (draw(dt)) {
      raf = requestAnimationFrame(frame);
    } else {
      lastFrame = 0;
      ctx.clearRect(0, 0, width, height);
    }
  }

  function ensureLoop() {
    if (!raf) raf = requestAnimationFrame(frame);
  }

  function applyContext(target: Element | null) {
    const context = resolveContext(target);
    overEditable = context.editable;
    interactive = context.interactive;
    hoverPreview = context.preview;
  }

  function onPointerMove(event: PointerEvent) {
    if (event.pointerType === "touch") return;
    const wasActive = active;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    active = true;
    pressed = event.buttons > 0;
    if (!wasActive) {
      orbitX = pointer.x;
      orbitY = pointer.y;
    }
    applyContext(event.target instanceof Element ? event.target : null);
    ensureLoop();
  }

  function onPointerDown(event: PointerEvent) {
    if (event.pointerType === "touch") return;
    pressed = true;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    active = true;
    ensureLoop();
  }

  function onPointerUp(event: PointerEvent) {
    if (event.pointerType === "touch") return;
    pressed = false;
    ensureLoop();
  }

  function deactivate() {
    active = false;
    hoverPreview = false;
    interactive = false;
    overEditable = false;
    pressed = false;
  }

  function onPointerOut(event: PointerEvent) {
    if (event.relatedTarget) return;
    deactivate();
  }

  function onScroll() {
    if (!active || scrollProbe) return;
    scrollProbe = requestAnimationFrame(() => {
      scrollProbe = 0;
      if (!active) return;
      applyContext(document.elementFromPoint(pointer.x, pointer.y));
    });
  }

  function onVisibilityChange() {
    if (document.hidden) {
      deactivate();
      presence = 0;
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      ctx.clearRect(0, 0, width, height);
    }
  }

  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("pointerdown", onPointerDown, { passive: true });
  window.addEventListener("pointerup", onPointerUp, { passive: true });
  window.addEventListener("pointercancel", onPointerUp, { passive: true });
  document.addEventListener("pointerout", onPointerOut);
  window.addEventListener("blur", deactivate);
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", onVisibilityChange);

  const themeObserver = new MutationObserver(readColors);
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });

  return () => {
    if (raf) cancelAnimationFrame(raf);
    if (scrollProbe) cancelAnimationFrame(scrollProbe);
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerdown", onPointerDown);
    window.removeEventListener("pointerup", onPointerUp);
    window.removeEventListener("pointercancel", onPointerUp);
    document.removeEventListener("pointerout", onPointerOut);
    window.removeEventListener("blur", deactivate);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", resize);
    document.removeEventListener("visibilitychange", onVisibilityChange);
    themeObserver.disconnect();
    ctx.clearRect(0, 0, width, height);
  };
}

export function OrbitTrail() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const target = canvas;
    const context = ctx;
    const root = document.documentElement;

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let stop: (() => void) | null = null;

    // The native cursor is only hidden while the canvas cursor is actually
    // running, so touch, reduced motion, or a failed mount keep it visible.
    function syncCapability() {
      stop?.();
      stop = null;
      const enabled = finePointer.matches && !reducedMotion.matches;
      root.classList.toggle("orbit-cursor-active", enabled);
      if (enabled) stop = startOrbitTrail(target, context);
    }

    syncCapability();
    finePointer.addEventListener("change", syncCapability);
    reducedMotion.addEventListener("change", syncCapability);

    return () => {
      finePointer.removeEventListener("change", syncCapability);
      reducedMotion.removeEventListener("change", syncCapability);
      stop?.();
      root.classList.remove("orbit-cursor-active");
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="orbit-trail" />;
}
