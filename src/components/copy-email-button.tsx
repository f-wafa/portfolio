"use client";

import { useEffect, useRef, useState } from "react";
import { CheckIcon, CopyIcon } from "@/components/icons";

type Status = "idle" | "copied" | "error";

export function CopyEmailButton({ email }: { email: string }) {
  const [status, setStatus] = useState<Status>("idle");
  const timeout = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeout.current) window.clearTimeout(timeout.current);
    };
  }, []);

  async function copyAddress() {
    try {
      if (!navigator.clipboard) {
        throw new Error("Clipboard unavailable");
      }

      await navigator.clipboard.writeText(email);
      setStatus("copied");

      if (timeout.current) window.clearTimeout(timeout.current);
      timeout.current = window.setTimeout(() => setStatus("idle"), 2500);
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <button
        type="button"
        onClick={copyAddress}
        className="press inline-flex min-h-11 items-center justify-center gap-2 rounded-sm px-3 text-sm font-medium text-muted hover:bg-paper hover:text-ink active:bg-line/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <span className="grid h-4 w-4 place-items-center" aria-hidden="true">
          <CopyIcon
            className={`col-start-1 row-start-1 h-4 w-4 transition-opacity duration-150 ${
              status === "copied" ? "opacity-0" : "opacity-100"
            }`}
          />
          <CheckIcon
            className={`col-start-1 row-start-1 h-4 w-4 ${
              status === "copied" ? "copy-pop" : "opacity-0"
            }`}
          />
        </span>

        {/* Both labels share one grid cell, so the button keeps the width of
            "Copy address" instead of shrinking when the state changes. */}
        <span className="grid text-left">
          <span
            aria-hidden={status === "copied"}
            className={`col-start-1 row-start-1 transition-opacity duration-150 ${
              status === "copied" ? "opacity-0" : "opacity-100"
            }`}
          >
            Copy address
          </span>
          <span
            aria-hidden={status !== "copied"}
            className={`col-start-1 row-start-1 transition-opacity duration-150 ${
              status === "copied" ? "opacity-100" : "opacity-0"
            }`}
          >
            Copied
          </span>
        </span>
      </button>

      <span
        role="status"
        aria-live="polite"
        className="min-h-5 max-w-[36ch] text-xs leading-relaxed text-muted"
      >
        {status === "copied"
          ? "Email address copied to the clipboard."
          : status === "error"
            ? "Copy failed. Select the address above."
            : ""}
      </span>
    </div>
  );
}
