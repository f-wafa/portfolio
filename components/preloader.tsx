"use client";

import { useEffect, useState } from "react";

export function Preloader() {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const minimum = new Promise((resolve) => window.setTimeout(resolve, 500));
    const fonts = document.fonts?.ready ?? Promise.resolve();

    Promise.all([minimum, fonts]).then(() => {
      if (!cancelled) setHidden(true);
    });

    const maximum = window.setTimeout(() => setHidden(true), 1200);
    return () => {
      cancelled = true;
      window.clearTimeout(maximum);
    };
  }, []);

  return (
    <div className={hidden ? "preloader preloader-out" : "preloader"} aria-hidden="true">
      <span className="preloader-mark">
        faiz<span className="text-accent">.</span>
      </span>
      <span className="preloader-track" />
    </div>
  );
}
