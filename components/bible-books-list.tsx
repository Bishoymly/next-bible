"use client";

import { useEffect, useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";

import ChaptersList from "@/components/chapters-list";
import { ReaderPageFooter } from "@/components/reader-page";
import { readRecentLocations } from "@/components/recent-reading";
import { UtilityHeader } from "@/components/utility-header";
import versionsDropDown from "@/components/versions-drop-down";
import { direction, languageCode, readerText, versionDescription, versionName } from "@/lib/readerText";
import { uiText } from "@/lib/uiText";

type BookInfo = { slug: string; n: string; c: number };
type BookGroup = { category: string; books: BookInfo[] };
type CategorizedBooks = {
  oldTestament: BookGroup[];
  newTestament: BookGroup[];
};
type VersionInfo = {
  id: string;
  name: string;
  lang: keyof typeof uiText;
  desc?: string;
  year?: string | number;
};

function summarizeDescription(description: string | undefined, fallback: string) {
  if (!description) return fallback;
  const sentences = description.match(/[^.!?]+[.!?]+/g);
  if (!sentences) return description;
  return sentences.slice(0, 2).join(" ").trim();
}

function TestamentColumn({
  title,
  groups,
  language,
  version,
  book,
  chapter,
  aside,
  openBook,
  setOpenBook,
}: {
  title: string;
  groups: BookGroup[];
  language: keyof typeof uiText;
  version: string;
  book: string | null;
  chapter: string | number | null;
  aside: boolean;
  openBook: string | null;
  setOpenBook: (book: string | null) => void;
}) {
  return (
    <section className={aside ? "reader-book-nav-testament" : "reader-testament"}>
      <h2>{title}</h2>
      <div className="reader-book-groups">
        {groups.map((group) => (
          <section key={`${title}-${group.category}`} className="reader-book-group">
            <h3>{group.category}</h3>
            <div>
              {group.books.map((bookInfo) => {
                const isOpen = bookInfo.slug === openBook;
                const isActive = bookInfo.slug === book;
                return (
                  <div
                    key={bookInfo.slug}
                    className={`reader-book-entry ${isActive ? "reader-book-entry-active" : ""}`}
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenBook(isOpen ? null : bookInfo.slug)}
                    >
                      <span>{bookInfo.n}</span>
                      {isOpen ? (
                        <ChevronDown aria-hidden="true" />
                      ) : (
                        <ChevronRight aria-hidden="true" />
                      )}
                    </button>
                    {isOpen ? (
                      <ChaptersList
                        language={language}
                        version={version}
                        book={bookInfo.slug}
                        chaptersCount={bookInfo.c}
                        chapter={bookInfo.slug === book ? chapter : null}
                        aside={aside}
                      />
                    ) : null}
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </section>
  );
}

export function BibleBooksList({
  language,
  versions,
  version,
  book,
  chapter,
  booksCategorized,
  aside,
}: {
  language: keyof typeof uiText;
  versions: VersionInfo[];
  version: string;
  book: string | null;
  chapter: string | number | null;
  booksCategorized: CategorizedBooks;
  aside: boolean;
}) {
  const [openBook, setOpenBook] = useState<string | null>(book);
  const [testament, setTestament] = useState<"old" | "new">("old");
  const versionInfo = versions.find((entry) => entry.id === version);
  const text = uiText[language];
  const t = readerText(language);

  // Phones show one testament at a time, so open the one this reader was last in.
  useEffect(() => {
    if (aside) return;
    const last = readRecentLocations()[0]?.book;
    if (booksCategorized.newTestament.some((group) => group.books.some((item) => item.slug === last))) setTestament("new");
  }, [aside, booksCategorized]);

  if (aside) {
    return (
      <nav className="reader-book-nav" aria-label={t.booksAndChapters}>
        <TestamentColumn
          title={text.oldTestament}
          groups={booksCategorized.oldTestament}
          language={language}
          version={version}
          book={book}
          chapter={chapter}
          aside
          openBook={openBook}
          setOpenBook={setOpenBook}
        />
        <TestamentColumn
          title={text.newTestament}
          groups={booksCategorized.newTestament}
          language={language}
          version={version}
          book={book}
          chapter={chapter}
          aside
          openBook={openBook}
          setOpenBook={setOpenBook}
        />
      </nav>
    );
  }

  return (
    <div
      className="bible-reader-app reader-site-page reader-library-page"
      dir={direction(language)}
      lang={languageCode(language)}
    >
      <UtilityHeader language={language} />
      <main className="reader-library-main">
        <header className="reader-library-intro">
          <div>
            <p>{versionName(versionInfo, language)}</p>
            <h1>{t.chooseBook}</h1>
          </div>
          <div className="reader-library-edition">
            <span>{t.currentTranslation}</span>
            {versionsDropDown(versions, version, null, null, null, false)}
          </div>
        </header>

        <div className="reader-testament-tabs" role="group" aria-label={t.chooseTestament}>
          <button type="button" aria-pressed={testament === "old"} onClick={() => setTestament("old")}>{text.oldTestament}</button>
          <button type="button" aria-pressed={testament === "new"} onClick={() => setTestament("new")}>{text.newTestament}</button>
        </div>

        <div className="reader-testament-grid" data-testament={testament}>
          <TestamentColumn
            title={text.oldTestament}
            groups={booksCategorized.oldTestament}
            language={language}
            version={version}
            book={book}
            chapter={chapter}
            aside={false}
            openBook={openBook}
            setOpenBook={setOpenBook}
          />
          <TestamentColumn
            title={text.newTestament}
            groups={booksCategorized.newTestament}
            language={language}
            version={version}
            book={book}
            chapter={chapter}
            aside={false}
            openBook={openBook}
            setOpenBook={setOpenBook}
          />
        </div>

        <section className="reader-library-about" aria-labelledby="about-translation-title">
          <h2 id="about-translation-title">{t.aboutTranslation}</h2>
          <p>{summarizeDescription(versionDescription(versionInfo, language), t.chooseBookHint)}</p>
          {versionInfo?.year ? <small>{t.published(versionInfo.year)}</small> : null}
        </section>
      </main>
      <ReaderPageFooter language={language} />
    </div>
  );
}
