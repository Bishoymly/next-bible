"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { direction, readerText } from "@/lib/readerText";
import { ArrowRight, History } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export const RECENT_READING_KEY = "bible-reader.recent-locations.v1";
const RECENT_READING_EVENT = "bible-reader:recent-reading-updated";
const MAX_RECENT_BOOKS = 5;

type RecentLocation = {
  version: string;
  book: string;
  bookId?: string;
  chapter: number;
  label: string;
  href: string;
  visitedAt: number;
  /** Where the reader stopped. Missing at the start, or once the chapter is finished. */
  verse?: number;
};

function isRecentLocation(value: unknown): value is RecentLocation {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<RecentLocation>;
  return (
    typeof item.version === "string" &&
    typeof item.book === "string" &&
    (item.bookId === undefined || typeof item.bookId === "string") &&
    typeof item.chapter === "number" &&
    Number.isFinite(item.chapter) &&
    typeof item.label === "string" &&
    typeof item.href === "string" &&
    item.href.startsWith("/") &&
    typeof item.visitedAt === "number" &&
    (item.verse === undefined || typeof item.verse === "number")
  );
}

function sameBook(first: RecentLocation, second: RecentLocation) {
  return (
    first.book === second.book ||
    Boolean(first.bookId && second.bookId && first.bookId === second.bookId)
  );
}

function keepLatestChapterPerBook(locations: RecentLocation[]) {
  const unique: RecentLocation[] = [];

  for (const location of locations) {
    if (!unique.some((item) => sameBook(item, location))) {
      unique.push(location);
    }
    if (unique.length === MAX_RECENT_BOOKS) break;
  }

  return unique;
}

export function readRecentLocations(): RecentLocation[] {
  try {
    const stored = window.localStorage.getItem(RECENT_READING_KEY);
    const parsed: unknown = stored ? JSON.parse(stored) : [];
    return Array.isArray(parsed)
      ? keepLatestChapterPerBook(parsed.filter(isRecentLocation))
      : [];
  } catch {
    return [];
  }
}

function useRecentLocations() {
  const [locations, setLocations] = useState<RecentLocation[]>([]);

  useEffect(() => {
    const refresh = () => setLocations(readRecentLocations());
    refresh();
    window.addEventListener("storage", refresh);
    window.addEventListener(RECENT_READING_EVENT, refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener(RECENT_READING_EVENT, refresh);
    };
  }, []);

  return locations;
}

export function RecentReadingTracker({
  version,
  book,
  bookId,
  bookName,
  chapter,
}: {
  version: string;
  book: string;
  bookId: string;
  bookName: string;
  chapter: number;
}) {
  useEffect(() => {
    const location: RecentLocation = {
      version,
      book,
      bookId,
      chapter,
      label: `${bookName} ${chapter}`,
      href: `/${version}/${book}/${chapter}`,
      visitedAt: Date.now(),
    };
    const stored = readRecentLocations();
    const verse = stored.find((item) => item.href === location.href)?.verse;
    const next = [
      verse ? { ...location, verse } : location,
      ...stored.filter((item) => !sameBook(item, location)),
    ].slice(0, MAX_RECENT_BOOKS);

    try {
      window.localStorage.setItem(RECENT_READING_KEY, JSON.stringify(next));
      queueMicrotask(() =>
        window.dispatchEvent(new Event(RECENT_READING_EVENT)),
      );
    } catch {
      // Reading still works when storage is unavailable.
    }
  }, [book, bookId, bookName, chapter, version]);

  return null;
}

/** Skips the update event: only a page opened later needs the verse. */
export function saveReadingVerse(href: string, verse: number | null) {
  const next = readRecentLocations().map((item) => item.href === href ? { ...item, verse: verse ?? undefined } : item);
  try {
    window.localStorage.setItem(RECENT_READING_KEY, JSON.stringify(next));
  } catch {
    // Reading still works when storage is unavailable.
  }
}

export function RecentReadingMenu({ language }: { language?: string }) {
  const t = readerText(language);
  const locations = useRecentLocations();

  return (
    <DropdownMenu dir={direction(language)}>
      <DropdownMenuTrigger asChild>
        <button
          className="reader-recent-trigger"
          type="button"
          aria-label={t.openRecent}
          title={t.recentChapters}
        >
          <History aria-hidden="true" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="reader-recent-menu"
      >
        <DropdownMenuLabel className="reader-recent-menu-label">
          {t.recentChapters}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {locations.length ? (
          locations.map((location) => (
            <DropdownMenuItem
              asChild
              key={location.href}
              className="reader-recent-menu-item"
            >
              <Link href={location.href}>
                <span>
                  <strong>{location.label}</strong>
                  <small>{location.version.toUpperCase()}</small>
                </span>
                <ArrowRight aria-hidden="true" />
              </Link>
            </DropdownMenuItem>
          ))
        ) : (
          <DropdownMenuItem disabled className="reader-recent-menu-empty">
            {t.recentEmpty}
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild className="reader-recent-menu-item">
          <LastVersionLink language={language} path="">
            <span>
              <strong>{t.browseBooks}</strong>
            </span>
            <ArrowRight aria-hidden="true" />
          </LastVersionLink>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** The translation this reader last used in the page's language. */
function useLastVersion(language?: string) {
  const arabic = language === "Arabic";
  const last = useRecentLocations().find((item) => (item.version === "avd") === arabic);
  return last?.version ?? (arabic ? "avd" : "bsb");
}

export function LastVersionLink({
  language,
  path,
  ...props
}: { language?: string; path: string } & Omit<React.ComponentProps<typeof Link>, "href">) {
  return <Link href={`/${useLastVersion(language)}${path}`} {...props} />;
}

export function LastVersionInput({ language }: { language?: string }) {
  return <input type="hidden" name="v" value={useLastVersion(language)} />;
}

/** Hidden by CSS until the script in the root layout finds reading history, so nothing jumps while the page loads. */
export function ContinueReading({ language }: { language?: string }) {
  const t = readerText(language);
  const [latest, ...others] = useRecentLocations();

  useEffect(() => {
    document.documentElement.toggleAttribute("data-returning", readRecentLocations().length > 0);
  }, [latest]);

  return (
    <section className="home-reader-continue" aria-label={t.continueReading}>
      {latest ? (
        <>
          <Link className="home-reader-continue-latest" href={latest.href}>
            <span>
              <small>{t.continueReading}</small>
              <strong dir="auto">{latest.label}</strong>
              <small>{latest.version.toUpperCase()}{latest.verse ? ` · ${t.verseN(latest.verse)}` : ""}</small>
            </span>
            <ArrowRight aria-hidden="true" />
          </Link>
          {others.length ? (
            <div className="home-reader-continue-others">
              {others.slice(0, 3).map((location) => (
                <Link key={location.href} href={location.href} dir="auto">{location.label}</Link>
              ))}
            </div>
          ) : null}
        </>
      ) : null}
    </section>
  );
}
