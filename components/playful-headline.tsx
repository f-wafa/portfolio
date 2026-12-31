"use client";

import {
  Fragment,
  useMemo,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";

type PlayfulHeadlineProps = {
  lead: string;
  accent: string;
  tail: string;
};

type HeadlineLetter = {
  char: string;
  accent: boolean;
  index: number;
};

function buildWords(lead: string, accent: string, tail: string) {
  const words: HeadlineLetter[][] = [];
  let word: HeadlineLetter[] = [];
  let index = 0;

  const segments = [
    { text: lead, accent: false },
    { text: accent, accent: true },
    { text: tail, accent: false },
  ];

  for (const segment of segments) {
    for (const char of Array.from(segment.text)) {
      if (/\s/.test(char)) {
        if (word.length > 0) {
          words.push(word);
          word = [];
        }
        continue;
      }
      word.push({ char, accent: segment.accent, index });
      index += 1;
    }
  }

  if (word.length > 0) words.push(word);
  return words;
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function hopLetter(element: HTMLSpanElement, index: number) {
  const direction = index % 2 === 0 ? 1 : -1;
  element.getAnimations().forEach((animation) => animation.cancel());
  element.animate(
    [
      { transform: "translateY(0) rotate(0deg) scale(1, 1)" },
      {
        transform: `translateY(-0.19em) rotate(${direction * 5}deg) scale(1.045, 0.965)`,
        offset: 0.32,
      },
      { transform: "translateY(0.018em) rotate(0deg) scale(1.03, 0.95)", offset: 0.58 },
      { transform: "translateY(-0.035em) rotate(0deg) scale(1, 1)", offset: 0.78 },
      { transform: "translateY(0) rotate(0deg) scale(1, 1)" },
    ],
    {
      duration: 560,
      easing: "cubic-bezier(0.32, 0.72, 0.35, 1)",
    },
  );
}

export function PlayfulHeadline({ lead, accent, tail }: PlayfulHeadlineProps) {
  const words = useMemo(() => buildWords(lead, accent, tail), [lead, accent, tail]);

  function play(element: HTMLSpanElement, index: number) {
    if (prefersReducedMotion()) return;
    hopLetter(element, index);
  }

  function onLetterPointerEnter(event: ReactPointerEvent<HTMLSpanElement>, index: number) {
    if (event.pointerType !== "touch") play(event.currentTarget, index);
  }

  return (
    <h1
      id="hero-title"
      aria-label={`${lead}${accent}${tail}`}
      style={{ "--arrive-delay": "90ms" } as CSSProperties}
      className="hero-mask mt-5 text-[clamp(2.9rem,min(6.4vw,9.2vh),5.75rem)] font-semibold leading-[0.95] tracking-[-0.05em] sm:mt-6"
    >
      <span>
        <span aria-hidden="true">
          {words.map((word, wordIndex) => (
            <Fragment key={wordIndex}>
              {wordIndex > 0 ? " " : null}
              <span className="hero-word">
                {word.map((letter) => (
                  <span
                    key={letter.index}
                    className={letter.accent ? "hero-letter hero-letter-accent" : "hero-letter"}
                    onPointerEnter={(event) => onLetterPointerEnter(event, letter.index)}
                    onPointerDown={(event) => play(event.currentTarget, letter.index)}
                  >
                    {letter.char}
                  </span>
                ))}
              </span>
            </Fragment>
          ))}
        </span>
      </span>
    </h1>
  );
}
