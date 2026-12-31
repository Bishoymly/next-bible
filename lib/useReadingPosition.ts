import { useCallback, useEffect, useRef, type RefObject } from "react";

import { readRecentLocations, saveReadingVerse } from "@/components/recent-reading";

type Mode = "read" | "compare" | "study";

const isPhone = () => window.matchMedia("(max-width: 760px)").matches;
const verseElements = () => [...document.querySelectorAll<HTMLElement>("#chapter-text .reader-verse")];

/** The verse a little above the middle of the screen, or null at the start and at the end of the chapter. */
function verseInView(): { verse: number | null; finished: boolean } {
  const verses = verseElements();
  const last = verses.at(-1);
  if (!last) return { verse: null, finished: false };
  const scroller = document.getElementById("chapter-text")!;
  const line = (isPhone() ? 0 : scroller.getBoundingClientRect().top) + window.innerHeight * 0.4;
  let current = 1;
  for (const element of verses) {
    if (element.getClientRects()[0].top > line) break;
    current = Number(element.id);
  }
  return { verse: current > 1 ? current : null, finished: last.getBoundingClientRect().bottom < window.innerHeight };
}

/**
 * Keeps the reader's place in a chapter: reopens it at the last verse, lines Study and Compare up with
 * that verse, and hides the bars on phones while the reader moves down the page.
 */
export function useReadingPosition({ app, href, mode, comparisonReady, selectedVerse }: {
  app: RefObject<HTMLElement | null>;
  href: string;
  mode: Mode;
  comparisonReady: boolean;
  selectedVerse: number | null;
}) {
  const place = useRef<number | null>(null);
  const jumpedAt = useRef(0);
  const shownMode = useRef<Mode>("read");

  const jump = useCallback((scroll: () => void) => {
    jumpedAt.current = performance.now();
    scroll();
  }, []);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.hash || url.searchParams.has("verse")) return;
    const verse = readRecentLocations().find((item) => item.href === href)?.verse;
    if (!verse) return;
    // Wait for the router's own scroll to the top of a new page.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => jump(() => document.getElementById(String(verse))?.scrollIntoView({ block: "start", behavior: "instant" })));
    });
    return () => cancelAnimationFrame(frame);
  }, [href, jump]);

  useEffect(() => {
    let lastY = window.scrollY;
    let timer: number | undefined;
    const save = () => {
      timer = undefined;
      const { verse, finished } = verseInView();
      saveReadingVerse(href, finished ? null : verse);
    };
    const onScroll = () => {
      if (mode === "read") timer ??= window.setTimeout(save, 250);

      const y = window.scrollY;
      const atEdge = y < 120 || y + window.innerHeight > document.documentElement.scrollHeight - 60;
      if (atEdge || performance.now() - jumpedAt.current < 400) app.current?.removeAttribute("data-bars-hidden");
      else if (Math.abs(y - lastY) < 8) return;
      else app.current?.toggleAttribute("data-bars-hidden", y > lastY);
      lastY = y;
    };
    // Desktop scrolls the chapter inside the page, and scroll events do not bubble, so listen while they are captured.
    window.addEventListener("scroll", onScroll, { capture: true, passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll, { capture: true });
      window.clearTimeout(timer);
    };
  }, [app, href, mode]);

  useEffect(() => {
    if (mode === "compare" && !comparisonReady) return;
    if (mode === "read" && shownMode.current === "read") return;
    shownMode.current = mode;
    const verse = place.current ?? 1;
    const phone = isPhone();

    if (mode === "read") {
      if (!phone) return;
      jump(() => verse > 1 ? document.getElementById(String(verse))?.scrollIntoView({ block: "start", behavior: "instant" }) : window.scrollTo({ top: 0, behavior: "instant" }));
      return;
    }

    const marks = [...document.querySelectorAll<HTMLElement>(".reader-study-panel [data-verse]")];
    const target = marks.filter((element) => Number(element.dataset.verse) <= verse).at(-1);
    const panel = target?.closest<HTMLElement>(".reader-study-panel");
    if (phone) {
      const top = verse > 1 && target ? target.getBoundingClientRect().top + window.scrollY - 134 : 0;
      jump(() => window.scrollTo({ top, behavior: "instant" }));
    } else if (target && panel && verse > 1) {
      panel.scrollTo({ top: panel.scrollTop + target.getBoundingClientRect().top - panel.getBoundingClientRect().top - 24, behavior: "instant" });
    }
  }, [mode, comparisonReady, jump]);

  /** Call before leaving the chapter text, while its verses can still be measured. */
  return useCallback(() => {
    place.current = selectedVerse ?? verseInView().verse;
  }, [selectedVerse]);
}
