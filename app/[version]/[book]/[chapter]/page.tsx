import type { Metadata } from "next";
import Script from "next/script";
import { notFound } from "next/navigation";
import { BibleReaderWorkspace } from "@/components/bible-reader-workspace";
import { getChapterVerses } from "@/lib/getBibleText";
import { languageCode, versionName } from "@/lib/readerText";
import { getChapterStudies } from "@/lib/studies";
import getBooks from "@/lib/getBooks";
import getBooksCategorized from "@/lib/getBooksCategorized";
import getVersions from "@/lib/getVersions";
import { findBookBySlug } from "@/lib/findBookBySlug";
import curateChapter, { getChapterTitles } from "@/lib/curateChapter";
import { getByBC } from "@texttree/bible-crossref";

export const dynamicParams = false;
type Params = { version: string; book: string; chapter: string };

export function generateStaticParams(): Params[] {
  return getVersions().flatMap((version) => getBooks(version.lang).flatMap((book) =>
    Array.from({ length: book.c }, (_, index) => ({ version: version.id, book: book.slug, chapter: String(index + 1) }))));
}

function shorten(value: string, limit: number) {
  if (value.length <= limit) return value;
  const cut = value.slice(0, limit);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:،؛]$/, "")}...`;
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { version, book, chapter } = await params;
  const versionInfo = getVersions().find((item) => item.id === version);
  const bookInfo = versionInfo && findBookBySlug(getBooks(versionInfo.lang), book);
  if (!versionInfo || !bookInfo) return {};
  const name = versionName(versionInfo, versionInfo.lang);
  const title = `${bookInfo.n} ${chapter} | ${name}`;
  const opening = shorten(getChapterVerses(bookInfo.b, version, chapter)?.[0]?.text ?? "", 95);
  const description = versionInfo.lang === "Arabic"
    ? `اقرأ ${bookInfo.n} ${chapter} كاملاً بالتشكيل، ${name}: «${opening}»`
    : `Read ${bookInfo.n} ${chapter} in the ${name}, with study notes: “${opening}”`;
  const canonical = `/${version}/${bookInfo.slug}/${chapter}`;
  return { title, description, alternates: { canonical }, openGraph: { title, description, url: canonical, locale: versionInfo.lang === "Arabic" ? "ar" : "en_US" } };
}

export default async function Read({ params }: { params: Promise<Params> }) {
  const { version, book, chapter } = await params;
  const versions = getVersions();
  const versionInfo = versions.find((item) => item.id === version);
  if (!versionInfo) notFound();
  const language = versionInfo.lang;
  const books = getBooks(language);
  const bookInfo = findBookBySlug(books, book);
  if (!bookInfo || !/^\d+$/.test(chapter) || Number(chapter) < 1 || Number(chapter) > bookInfo.c) notFound();
  const verses = getChapterVerses(bookInfo.b, version, chapter);
  if (!verses?.length) notFound();
  const json = Object.fromEntries(verses.map(({ verse, text, headings }) => [verse, { text, headings }]));
  const chapterCrossReferences = getByBC({ book: bookInfo.short, chapter });
  const initialCommentary = await curateChapter(version, language, bookInfo.slug, chapter, verses[verses.length - 1].verse);
  const chapterTitles = getChapterTitles(language, bookInfo.slug);
  const canonical = `https://bible.bishoy.io/${version}/${bookInfo.slug}/${chapter}`;
  const jsonLd = { "@context": "https://schema.org", "@type": "Article", headline: `${bookInfo.n} ${chapter} | ${versionName(versionInfo, language)}`, url: canonical, inLanguage: languageCode(language), isPartOf: { "@type": "Book", name: bookInfo.n, bookFormat: "https://schema.org/EBook" } };
  return <>
    <Script id="scripture-json-ld" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    <BibleReaderWorkspace
      language={language}
      book={bookInfo.slug}
      comparisonBookSlugs={Object.fromEntries(versions.map((item) => [item.id, getBooks(item.lang).find((candidate) => candidate.b === bookInfo.b)?.slug ?? bookInfo.slug]))}
      comparisonBooksByVersion={Object.fromEntries(versions.map((item) => [item.id, getBooks(item.lang)]))}
      comparisonBookInfoByVersion={Object.fromEntries(versions.map((item) => [item.id, getBooks(item.lang).find((candidate) => candidate.b === bookInfo.b) ?? bookInfo]))}
      chapterCrossReferences={chapterCrossReferences}
      bookInfo={bookInfo}
      chapter={chapter}
      version={version}
      version2={versions.find((item) => item.id !== version)?.id ?? version}
      versions={versions}
      json={json}
      language2={language}
      booksCategorized={getBooksCategorized(language)}
      books={books}
      initialCommentary={initialCommentary}
      chapterTitles={chapterTitles}
      chapterStudies={getChapterStudies(language, bookInfo.b, Number(chapter))}
    />
  </>;
}
