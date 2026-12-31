"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Bookmark,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Columns2,
  LibraryBig,
  Search,
  Settings2,
  Sparkles,
  Square,
  StickyNote,
  Volume2,
  X,
} from "lucide-react";

import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import { LocalVerseTools } from "@/components/local-verse-tools";
import SocialShareButtons from "@/components/social-share-buttons";
import { VerseSelectionBar } from "@/components/verse-selection-bar";
import { ThemeToggle } from "@/components/theme-toggle";
import { RecentReadingMenu, RecentReadingTracker } from "@/components/recent-reading";
import versionsDropDown from "@/components/versions-drop-down";
import { getBookSlug } from "@/lib/getBookSlug";
import { ReadingSettings } from "@/components/reading-settings";
import { direction, languageCode, readerText } from "@/lib/readerText";
import { useReadingPosition } from "@/lib/useReadingPosition";

type ReaderMode = "read" | "compare" | "study";
type SelectedVerse = { key: string; version: string; text: string };

function ComparisonParamSync({ onChange }: { onChange: (value: string | null) => void }) {
  const searchParams = useSearchParams();
  const requestedComparison = searchParams.get("side");

  useEffect(() => {
    onChange(requestedComparison);
  }, [onChange, requestedComparison]);

  return null;
}


function crossReferenceHref(ref: string, version: string, books: any[], language: string) {
  const match = ref.match(/^(.+?)\s+(\d+):(\d+)/);
  if (!match) return "/search";
  const matchedBook = books.find((item) => item.short?.toLowerCase() === match[1].toLowerCase() || item.n?.toLowerCase() === match[1].toLowerCase());
  const slug = matchedBook?.slug ?? getBookSlug(books, language, match[1]);
  return `/${version}/${slug}/${match[2]}#${match[3]}`;
}

function crossReferenceLabel(ref: string, books: any[]) {
  const match = ref.match(/^(.+?)\s+(\d+):(\d+)/);
  if (!match) return ref;
  const matchedBook = books.find((item) => item.short?.toLowerCase() === match[1].toLowerCase() || item.n?.toLowerCase() === match[1].toLowerCase());
  return `${matchedBook?.n ?? match[1]} ${match[2]}:${match[3]}`;
}

function studyReference(reference: any, version: string, books: any[], language: string) {
  if (typeof reference === "string") return { label: crossReferenceLabel(reference, books), href: crossReferenceHref(reference, version, books, language) };
  const matchedBook = books.find((item) => item.n?.toLowerCase() === String(reference.book).toLowerCase() || item.short?.toLowerCase() === String(reference.book).toLowerCase());
  const slug = matchedBook?.slug ?? getBookSlug(books, language, reference.book);
  return { label: `${matchedBook?.n ?? reference.book} ${reference.chapter}:${reference.verse}`, href: `/${version}/${slug}/${reference.chapter}#${reference.verse}` };
}

function ReaderNav({ language, mode, setMode }: { language: string; mode: ReaderMode; setMode: (mode: ReaderMode) => void }) {
  const t = readerText(language);
  const items = [
    { id: "read" as const, label: t.read, icon: BookOpen },
    { id: "compare" as const, label: t.compare, icon: Columns2 },
    { id: "study" as const, label: t.study, icon: LibraryBig },
  ];
  return (
    <nav className="reader-primary-nav" aria-label={t.bibleTools}>
      <div className="reader-nav-stack">
        {items.map(({ id, label, icon: Icon }) => (
          <button key={id} type="button" className="reader-nav-button" data-active={mode === id} aria-pressed={mode === id} onClick={() => setMode(id)}>
            <Icon aria-hidden="true" />
            <span>{label}</span>
          </button>
        ))}
        <Link className="reader-nav-button" href="/library#notes">
          <StickyNote aria-hidden="true" />
          <span>{t.notes}</span>
        </Link>
        <Link className="reader-nav-button" href="/library#bookmarks">
          <Bookmark aria-hidden="true" />
          <span>{t.bookmarks}</span>
        </Link>
      </div>
      <Link className="reader-nav-button reader-settings" href="/translations">
        <Settings2 aria-hidden="true" />
        <span>{t.settings}</span>
      </Link>
    </nav>
  );
}

function ChapterRail({ language, version, bookInfo, chapter, chapterTitles }: any) {
  const t = readerText(language);
  const currentChapter = Number(chapter);
  const listRef = useRef<HTMLDivElement>(null);

  // Scroll only the list, never the page, so that the open chapter is in view.
  useEffect(() => {
    const list = listRef.current;
    const current = list?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!list || !current) return;
    const box = list.getBoundingClientRect();
    const item = current.getBoundingClientRect();
    list.scrollBy({
      left: item.left + item.width / 2 - (box.left + box.width / 2),
      top: item.top + item.height / 2 - (box.top + box.height / 2),
      behavior: "instant",
    });
  }, [chapter]);

  return (
    <aside className="reader-chapter-rail" aria-label={t.chaptersOf(bookInfo.n)}>
      <div className="reader-rail-title">
        <Link href={`/${version}`} aria-label={t.chooseBookLabel}><ChevronLeft aria-hidden="true" /></Link>
        <h2>{bookInfo.n}</h2>
      </div>
      <Link className="reader-overview-button" href={`/${version}/${bookInfo.slug}`}>
        <span>{t.bookOverview}</span><ChevronRight aria-hidden="true" />
      </Link>
      <p className="reader-rail-label">{t.chapters}</p>
      <div className="reader-chapter-list" ref={listRef}>
        {Array.from({ length: bookInfo.c }, (_, index) => index + 1).map((item) => (
          <Link key={item} href={`/${version}/${bookInfo.slug}/${item}`} data-active={item === currentChapter} aria-current={item === currentChapter ? "page" : undefined}>
            <span>{item}</span>
            <small>{chapterTitles?.[item] ?? t.chapterN(item)}</small>
          </Link>
        ))}
      </div>
    </aside>
  );
}

function ScriptureColumn({
  language,
  json,
  selectedVerse,
  onSelectVerse,
  version,
  versions,
  commentary,
}: any) {
  const verses = useMemo(() => Object.entries(json).filter(([key]) => /^\d+$/.test(key)), [json]);
  const nativeSections = useMemo(() => verses.flatMap(([key, verse]: [string, any]) => (verse.headings ?? []).map((title: string, index: number) => ({ id: `native-section-${key}-${index}`, verse: Number(key), title }))), [verses]);
  const cachedSections = useMemo(() => (commentary?.sections ?? []).filter((section: any) => section?.title && section.title !== "Study this chapter" && section.title !== "دراسة هذا الفصل").map((section: any) => ({ id: `cached-section-${section.fromVerse}`, verse: Number(section.fromVerse), title: section.title })), [commentary]);
  const sections = nativeSections.length ? nativeSections : cachedSections;
  const cachedSectionsByVerse = useMemo(() => new Map<number, { id: string; verse: number; title: string }>(cachedSections.map((section: any) => [section.verse, section])), [cachedSections]);

  useEffect(() => {
    if (!sections.length) return;
    const root = document.getElementById("chapter-text");
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (visible) visible.target.setAttribute("data-section-active", "true");
    }, { root, rootMargin: "0px 0px -65% 0px", threshold: 0 });
    sections.forEach((section: any) => {
      const element = document.getElementById(section.id);
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, [sections]);

  return (
    <div className="reader-text-layout">
      <div className={`reader-scripture ${language === "Arabic" ? "reader-scripture-arabic" : ""}`}>
      {verses.map(([key, verse]: [string, any]) => {
        const text = verse.text;
        const open = selectedVerse?.key === key && selectedVerse?.version === version;
        const cachedSection = cachedSectionsByVerse.get(Number(key));
        return (
          <React.Fragment key={key}>
            {cachedSection && nativeSections.length ? <span id={cachedSection.id} data-section-verse={cachedSection.verse} className="reader-section-anchor" aria-hidden="true" /> : null}
            {cachedSection && !nativeSections.length ? <h2 id={cachedSection.id} data-section-verse={cachedSection.verse}>{cachedSection.title}</h2> : null}
            {(verse.headings ?? []).map((heading: string, index: number) => <h2 id={`native-section-${key}-${index}`} key={heading}>{heading}</h2>)}
            <span
              role="button"
              tabIndex={0}
              id={key}
              className="reader-verse"
              data-selected={open}
              aria-pressed={open}
              onClick={() => onSelectVerse({ key, version, text })}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onSelectVerse({ key, version, text });
                }
              }}
            >
              <sup>{key}</sup>{text}{" "}
            </span>
          </React.Fragment>
        );
      })}
      <p className="reader-copyright">{versions.find((item: any) => item.id === version)?.copyright}</p>
      </div>
    </div>
  );
}

function VerseDetailsDrawer({
  selectedVerse,
  open,
  onOpenChange,
  language,
  version,
  bookInfo,
  chapter,
  chapterCrossReferences,
  books,
}: {
  selectedVerse: SelectedVerse | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  language: string;
  version: string;
  bookInfo: any;
  chapter: string;
  chapterCrossReferences: Record<string, string[]>;
  books: any[];
}) {
  if (!selectedVerse) return null;
  const t = readerText(language);
  const { key, text } = selectedVerse;

  return (
    <Drawer open={open} onOpenChange={onOpenChange} shouldScaleBackground={false}>
      <DrawerContent dir={direction(language)} lang={languageCode(language)} className="reader-details-drawer border-border bg-background p-6 sm:p-8">
        <div className="reader-drawer-heading">
          <div>
            <DrawerTitle className="reader-drawer-title">{bookInfo.n} {chapter}:{key}</DrawerTitle>
            <DrawerDescription className="reader-drawer-description">{t.verseDetails}</DrawerDescription>
          </div>
          <DrawerClose asChild>
            <button type="button" className="reader-drawer-close" aria-label={t.closeVerseDetails}><X aria-hidden="true" /></button>
          </DrawerClose>
        </div>
        <blockquote className="reader-drawer-verse">“{text}”</blockquote>
        <LocalVerseTools language={language} reference={`${version}:${bookInfo.slug}:${chapter}:${key}`} label={`${bookInfo.n} ${chapter}:${key}`} text={text} />
        {chapterCrossReferences?.[key]?.length ? (
          <div className="reader-drawer-references">
            {chapterCrossReferences[key].slice(0, 8).map((ref: string) => <Link key={ref} href={crossReferenceHref(ref, version, books, language)}>{crossReferenceLabel(ref, books)}</Link>)}
          </div>
        ) : null}
        <SocialShareButtons language={language} version={version} book={bookInfo.n} chapter={chapter} verse={key} verseText={text} />
      </DrawerContent>
    </Drawer>
  );
}

function StudyPanel({ mode, language, version, bookInfo, chapter, commentary, json, chapterCrossReferences, books, comparisonVersion, comparisonState, comparisonJson, versions, comparisonBookSlugs, chapterStudies, uiLanguage }: any) {
  const t = readerText(uiLanguage);
  const section = commentary?.sections?.[0];
  const observations = section?.commentary ?? section?.observations ?? [];
  const references = useMemo(() => [...new Set(Object.values(chapterCrossReferences ?? {}).flat() as string[])].slice(0, 4), [chapterCrossReferences]);
  const comparisonInfo = versions.find((item: any) => item.id === comparisonVersion);
  const [activeSectionVerse, setActiveSectionVerse] = useState<number | null>(commentary?.sections?.[0]?.fromVerse ?? null);

  useEffect(() => {
    const root = document.getElementById("chapter-text");
    const targets = (commentary?.sections ?? []).map((section: any) => document.getElementById(`cached-section-${section.fromVerse}`)).filter(Boolean) as HTMLElement[];
    if (!targets.length) return;
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (visible) setActiveSectionVerse(Number((visible.target as HTMLElement).dataset.sectionVerse));
    }, { root, rootMargin: "0px 0px -65% 0px", threshold: 0 });
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [commentary]);

  if (mode === "compare") {
    return (
      <aside className="reader-study-panel reader-comparison-panel" aria-label={t.translationComparison}>
        <div className="reader-panel-heading"><h2>{t.compareTranslations}</h2><Columns2 aria-hidden="true" /></div>
        <div className="reader-panel-translation">{versionsDropDown(versions, version, bookInfo.slug, chapter, comparisonVersion, true, comparisonBookSlugs)}</div>
        <p className="reader-panel-muted">{comparisonInfo?.name ?? comparisonVersion?.toUpperCase()}</p>
        {comparisonState === "same" ? <p>{t.chooseDifferent}</p> : comparisonState === "error" ? <p>{t.compareError}</p> : !comparisonJson ? <p>{t.compareLoading}</p> : (
          <div className="reader-comparison-verses" dir={direction(comparisonInfo?.lang)} lang={languageCode(comparisonInfo?.lang)}>
            {Object.entries(comparisonJson).filter(([key]) => /^\d+$/.test(key)).map(([key, verse]: [string, any]) => <p key={key} data-verse={key}><sup>{key}</sup>{verse.text}</p>)}
          </div>
        )}
      </aside>
    );
  }

  return (
    <aside className={`reader-study-panel ${mode === "study" ? "reader-panel-mobile-open" : ""}`} aria-label={t.studyPassage}>
      <div className="reader-panel-heading"><h2>{t.studyPassage}</h2><Sparkles aria-hidden="true" /></div>
      {commentary?.sections?.length ? <nav className="reader-study-outline" aria-label={t.passageSections}>{commentary.sections.map((studySection: any) => <a key={studySection.fromVerse} href={`#cached-section-${studySection.fromVerse}`} data-active={activeSectionVerse === studySection.fromVerse} onClick={(event) => { event.preventDefault(); document.getElementById(`cached-section-${studySection.fromVerse}`)?.scrollIntoView({ block: "start" }); }}><span className="reader-study-outline-verse">{studySection.fromVerse}</span><span className="reader-study-outline-title">{studySection.title}</span></a>)}</nav> : null}
      {mode === "study" ? commentary?.sections?.map((studySection: any) => {
        const importantVerses = commentary?.importantVerses?.filter((verse: any) => verse.verse >= studySection.fromVerse && verse.verse <= studySection.toVerse) ?? [];
        return (
          <section className="reader-study-section" data-verse={studySection.fromVerse} key={`${studySection.fromVerse}-${studySection.title}`}>
            <h3><BookOpen aria-hidden="true" /> {studySection.title}</h3>
            <p className="reader-study-range">{bookInfo.n} {chapter}:{studySection.fromVerse}{studySection.toVerse ? `-${studySection.toVerse}` : ""}</p>
            {(studySection.commentary ?? studySection.observations ?? []).map((observation: string, index: number) => <p key={index}>{observation}</p>)}
            {importantVerses.map((important: any) => (
              <figure className="reader-important-verse" key={important.verse}>
                <Link href={`#${important.verse}`}><strong>{bookInfo.n} {chapter}:{important.verse}</strong></Link>
                {json?.[String(important.verse)] ? <blockquote>“{json[String(important.verse)].text}”</blockquote> : null}
                <figcaption>{important.commentary}</figcaption>
                {important.crossReferences?.length ? <div className="reader-important-references">{important.crossReferences.map((reference: any, index: number) => {
                  const item = studyReference(reference, version, books, language);
                  return <Link key={`${item.label}-${index}`} href={item.href}>{item.label}</Link>;
                })}</div> : null}
              </figure>
            ))}
          </section>
        );
      }) : (
        <section className="reader-insight-section">
          <h3><BookOpen aria-hidden="true" /> {t.insight}</h3>
          <p><strong>{bookInfo.n} {chapter}:{section?.fromVerse ?? 1}{section?.toVerse ? `-${section.toVerse}` : ""}</strong></p>
          {observations.slice(0, 2).map((observation: string, index: number) => <p key={index}>{observation}</p>)}
        </section>
      )}
      {references.length ? (
        <section className="reader-references-section">
          <h3><Columns2 aria-hidden="true" /> {t.references}</h3>
          {references.map((ref) => <Link key={ref} href={crossReferenceHref(ref, version, books, language)}><span><u>{crossReferenceLabel(ref, books)}</u><small>{t.openReference(version.toUpperCase())}</small></span><ChevronRight aria-hidden="true" /></Link>)}
        </section>
      ) : null}
      {mode === "study" && commentary?.questions?.length ? (
        <section className="reader-questions-section"><h3>{t.reflection}</h3>{commentary.questions.map((question: string) => <p key={question}>{question}</p>)}</section>
      ) : null}
      {mode === "study" && commentary?.alternateViews?.length ? (
        <section className="reader-alternate-views"><h3>{t.alternateViews}</h3><p>{t.alternateViewsNote}</p>{commentary.alternateViews.map((view: any, index: number) => <div key={index}><p>{view.summary}</p>{view.citedVerses?.length ? <div className="reader-important-references">{view.citedVerses.map((verse: number) => <Link key={verse} href={`#${verse}`}>{bookInfo.n} {chapter}:{verse}</Link>)}</div> : null}</div>)}</section>
      ) : null}
      <ChapterStudies language={uiLanguage} studies={chapterStudies} />
      <form className="reader-explore-form" action="/search" method="get">
        <input type="hidden" name="v" value={version} />
        <label htmlFor="passage-search">{t.explorePassage}</label>
        <div><input id="passage-search" name="q" placeholder={t.explorePlaceholder} /><button type="submit" aria-label={t.searchScripture}><ChevronRight aria-hidden="true" /></button></div>
        <small>{t.explorePrivacy}</small>
      </form>
    </aside>
  );
}

function ChapterStudies({ language, studies }: { language: string; studies: { slug: string; title: string }[] }) {
  if (!studies?.length) return null;
  return (
    <section className="reader-chapter-studies">
      <h3>{readerText(language).chapterQuestions}</h3>
      {studies.map((study) => <Link key={study.slug} href={`/study/${study.slug}`}><span>{study.title.replace(/^[^:]{1,40}\d+: /, "")}</span><ChevronRight aria-hidden="true" /></Link>)}
    </section>
  );
}

export function BibleReaderWorkspace({
  language,
  book,
  chapter,
  version,
  version2,
  versions,
  bookInfo,
  json,
  language2,
  comparisonBookSlugs,
  comparisonBooksByVersion,
  comparisonBookInfoByVersion,
  chapterCrossReferences,
  books,
  initialCommentary,
  chapterTitles,
  chapterStudies,
}: any) {
  const t = readerText(language);
  const currentChapter = Number(chapter);
  const [mode, setMode] = useState<ReaderMode>("read");
  const [requestedComparison, setRequestedComparison] = useState<string | null>(null);
  const [comparisonJson, setComparisonJson] = useState<any>(null);
  const [comparisonState, setComparisonState] = useState<"idle" | "loading" | "ready" | "error" | "same">("idle");
  const [selectedVerse, setSelectedVerse] = useState<SelectedVerse | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [isReading, setIsReading] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const appRef = useRef<HTMLDivElement>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const keepPlace = useReadingPosition({
    app: appRef,
    href: `/${version}/${book}/${currentChapter}`,
    mode,
    comparisonReady: comparisonState === "ready",
    selectedVerse: selectedVerse ? Number(selectedVerse.key) : null,
  });

  function changeMode(next: ReaderMode) {
    if (next === mode) return;
    if (mode === "read") keepPlace();
    setMode(next);
  }

  const comparisonVersion = versions.some((item: any) => item.id === requestedComparison) ? requestedComparison! : version2;
  const comparisonLanguage = versions.find((item: any) => item.id === comparisonVersion)?.lang ?? language2;
  const comparisonBooks = comparisonBooksByVersion?.[comparisonVersion] ?? books;
  const comparisonBookInfo = comparisonBookInfoByVersion?.[comparisonVersion] ?? bookInfo;

  useEffect(() => {
    if (mode !== "compare") return;
    if (!comparisonVersion || comparisonVersion === version) { setComparisonJson(null); setComparisonState("same"); return; }
    const controller = new AbortController();
    setComparisonJson(null);
    setComparisonState("loading");
    fetch(`/generated/scripture/${comparisonVersion}/${comparisonBookSlugs?.[comparisonVersion] ?? book}.json`, { signal: controller.signal })
      .then((response) => response.ok ? response.json() : Promise.reject(new Error("Comparison translation unavailable")))
      .then((artifact) => {
        const verses = artifact?.chapters?.[chapter] ?? [];
        const normalized = Object.fromEntries(verses.map((item: any) => [String(item.verse), { text: item.text }]));
        if (!controller.signal.aborted) { setComparisonJson(normalized); setComparisonState("ready"); }
      })
      .catch(() => { if (!controller.signal.aborted) setComparisonState("error"); });
    return () => controller.abort();
  }, [book, chapter, comparisonBookSlugs, comparisonVersion, mode, version]);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); searchRef.current?.focus(); }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  useEffect(() => {
    function selectFromLocation() {
      const url = new URL(window.location.href);
      const hash = url.hash.slice(1);
      const numericHash = /^\d+$/.test(hash) ? hash : null;
      const requestedVerse = numericHash ?? (!hash ? url.searchParams.get("verse") : null);

      if (!requestedVerse || !json?.[requestedVerse]) {
        setSelectedVerse(null);
        setDetailsOpen(false);
        if (hash && !numericHash && url.searchParams.has("verse")) {
          url.searchParams.delete("verse");
          window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
        }
        return;
      }

      setSelectedVerse({ key: requestedVerse, version, text: json[requestedVerse].text });
      setDetailsOpen(false);
      if (url.searchParams.get("verse") !== requestedVerse || url.hash !== `#${requestedVerse}`) {
        url.searchParams.set("verse", requestedVerse);
        url.hash = requestedVerse;
        window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
      }

      window.requestAnimationFrame(() => {
        const target = document.getElementById(requestedVerse);
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        target?.scrollIntoView({ block: "center", behavior: reduceMotion ? "auto" : "smooth" });
      });
    }

    selectFromLocation();
    window.addEventListener("hashchange", selectFromLocation);
    window.addEventListener("popstate", selectFromLocation);
    return () => {
      window.removeEventListener("hashchange", selectFromLocation);
      window.removeEventListener("popstate", selectFromLocation);
    };
  }, [json, version]);

  useEffect(() => {
    if (!selectedVerse) return;
    const handler = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || detailsOpen) return;
      clearVerseSelection();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [detailsOpen, selectedVerse]);

  useEffect(() => () => {
    if (utteranceRef.current) {
      utteranceRef.current.onend = null;
      utteranceRef.current.onerror = null;
      utteranceRef.current = null;
    }
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }, []);

  function toggleChapterAudio() {
    if (!("speechSynthesis" in window)) return;
    if (isReading) {
      if (utteranceRef.current) {
        utteranceRef.current.onend = null;
        utteranceRef.current.onerror = null;
        utteranceRef.current = null;
      }
      window.speechSynthesis.cancel();
      setIsReading(false);
      return;
    }
    window.speechSynthesis.cancel();
    const text = Object.entries(json).filter(([key]) => /^\d+$/.test(key)).map(([, verse]: [string, any]) => verse.text).join(" ");
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === "Arabic" ? "ar" : "en";
    utterance.onend = () => { utteranceRef.current = null; setIsReading(false); };
    utterance.onerror = () => { utteranceRef.current = null; setIsReading(false); };
    utteranceRef.current = utterance;
    setIsReading(true);
    window.speechSynthesis.speak(utterance);
  }

  function updateVerseLocation(key: string) {
    const url = new URL(window.location.href);
    url.searchParams.set("verse", key);
    url.hash = key;
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
  }

  function clearVerseSelection() {
    setSelectedVerse(null);
    setDetailsOpen(false);
    const url = new URL(window.location.href);
    url.searchParams.delete("verse");
    if (/^#\d+$/.test(url.hash)) url.hash = "";
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
  }

  function handleSelectVerse(verse: SelectedVerse) {
    if (selectedVerse?.key === verse.key && selectedVerse.version === verse.version) {
      clearVerseSelection();
      return;
    }
    setSelectedVerse(verse);
    setDetailsOpen(false);
    updateVerseLocation(verse.key);
  }

  const subtitle = initialCommentary?.sections?.[0]?.title;
  const nextBook = books.find((item: any) => item.b === bookInfo.b + 1);
  const continueTo = currentChapter < bookInfo.c
    ? { href: `/${version}/${book}/${currentChapter + 1}`, label: `${bookInfo.n} ${currentChapter + 1}`, title: chapterTitles?.[currentChapter + 1] }
    : nextBook
      ? { href: `/${version}/${nextBook.slug}/1`, label: `${nextBook.n} 1`, title: undefined }
      : null;

  return (
    <div ref={appRef} className="bible-reader-app" dir={direction(language)} lang={languageCode(language)}>
      <RecentReadingTracker
        version={version}
        book={book}
        bookId={String(bookInfo.b)}
        bookName={bookInfo.n}
        chapter={currentChapter}
      />
      <Suspense fallback={null}>
        <ComparisonParamSync onChange={setRequestedComparison} />
      </Suspense>
      <header className="reader-topbar">
        <div className="reader-topbar-brand">
          <Link className="reader-wordmark" href={language === "Arabic" ? "/ar" : "/"} aria-label={t.bibleHome}>Bible</Link>
          <Link className="reader-topbar-books" href={`/${version}`}>{t.books}</Link>
        </div>
        <form className="reader-global-search" action="/search" method="get">
          <input type="hidden" name="v" value={version} />
          <Search aria-hidden="true" />
          <input ref={searchRef} name="q" placeholder={t.searchPlaceholder} aria-label={t.searchScripture} />
          <kbd>⌘ K</kbd>
        </form>
        <div className="reader-topbar-actions">
          {versionsDropDown(versions, version, book, chapter, comparisonVersion, false, comparisonBookSlugs)}
          <ReadingSettings language={language} />
          <RecentReadingMenu language={language} />
          <ThemeToggle language={language} />
        </div>
      </header>

      <div className="reader-workspace" data-mode={mode}>
        <ReaderNav language={language} mode={mode} setMode={changeMode} />
        <ChapterRail language={language} version={version} bookInfo={bookInfo} chapter={chapter} chapterTitles={chapterTitles} />
        <main className="reader-main" id="chapter-text">
          <div className="reader-main-heading">
            <div><h1>{bookInfo.n} {chapter}</h1>{subtitle && subtitle !== "Study this chapter" && subtitle !== "دراسة هذا الفصل" ? <p>{subtitle}</p> : null}</div>
            <div className="reader-main-tools">
              <button type="button" aria-label={isReading ? t.stopListening : t.listen} title={isReading ? t.stopListening : t.listen} aria-pressed={isReading} onClick={toggleChapterAudio}>{isReading ? <Square aria-hidden="true" /> : <Volume2 aria-hidden="true" />}</button>
            </div>
          </div>
          <ScriptureColumn language={language} json={json} selectedVerse={selectedVerse} onSelectVerse={handleSelectVerse} version={version} versions={versions} commentary={initialCommentary} />
          {selectedVerse ? (
            <VerseSelectionBar
              language={language}
              reference={`${bookInfo.n} ${chapter}:${selectedVerse.key}`}
              version={version}
              verse={selectedVerse.key}
              verseText={selectedVerse.text}
              onDetails={() => setDetailsOpen(true)}
              onClose={clearVerseSelection}
            />
          ) : null}
          {continueTo ? (
            <Link className="reader-continue" href={continueTo.href}>
              <span><small>{t.continueReading}</small><strong>{continueTo.label}</strong>{continueTo.title ? <em>{continueTo.title}</em> : null}</span>
              <ChevronRight aria-hidden="true" />
            </Link>
          ) : null}
          <nav className="reader-chapter-pagination" aria-label={t.adjacentChapters}>
            {currentChapter > 1 ? <Link href={`/${version}/${book}/${currentChapter - 1}`}><ChevronLeft aria-hidden="true" /> {t.previous}</Link> : <span />}
            {currentChapter < bookInfo.c ? <Link href={`/${version}/${book}/${currentChapter + 1}`}>{t.next} <ChevronRight aria-hidden="true" /></Link> : null}
          </nav>
          <ChapterStudies language={language} studies={chapterStudies} />
        </main>
        <StudyPanel uiLanguage={language} chapterStudies={mode === "study" ? chapterStudies : null} mode={mode} language={mode === "compare" ? comparisonLanguage : language} version={version} bookInfo={mode === "compare" ? comparisonBookInfo : bookInfo} chapter={chapter} commentary={initialCommentary} json={json} chapterCrossReferences={chapterCrossReferences} books={mode === "compare" ? comparisonBooks : books} comparisonVersion={comparisonVersion} comparisonState={comparisonState} comparisonJson={comparisonJson} versions={versions} comparisonBookSlugs={comparisonBookSlugs} />
      </div>
      <VerseDetailsDrawer selectedVerse={selectedVerse} open={detailsOpen} onOpenChange={setDetailsOpen} language={language} version={version} bookInfo={bookInfo} chapter={chapter} chapterCrossReferences={chapterCrossReferences} books={books} />
    </div>
  );
}
