"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { normalizeSearchText, parseReference, referenceBook, referenceHref } from "@/lib/references";

type Entry = { version: string; book: string; bookSlug: string; chapter: number; verse: number; text: string };
type Passage = { href: string; label: string };
const versions = [
  ["bsb", "Berean Standard Bible"],
  ["asv", "American Standard Version"],
  ["kjv", "King James Version"],
  ["avd", "Arabic Van Dyck"],
];
const RESULT_LIMIT = 50;

const copy = {
  English: {
    prompt: "Search for words, or type a passage such as John 3:16.", loading: "Searching...", none: "No verses matched this search.",
    count: (total: number) => (total > RESULT_LIMIT ? `First ${RESULT_LIMIT} of ${total.toLocaleString("en")} matching verses` : `${total} matching ${total === 1 ? "verse" : "verses"}`),
    error: "Search could not load. Please try again.", placeholder: "Words or a passage, such as John 3:16", submit: "Search", open: "Open", translation: "Translation", passage: "Passage found",
  },
  Arabic: {
    prompt: "ابحث عن كلمات، أو اكتب شاهدًا مثل يوحنا 3:16.", loading: "جارٍ البحث...", none: "لا توجد آيات مطابقة.",
    count: (total: number) => (total > RESULT_LIMIT ? `أول ${RESULT_LIMIT} من أصل ${total} نتيجة` : `عدد النتائج: ${total}`),
    error: "تعذر تحميل البحث. حاول مرة أخرى.", placeholder: "كلمات أو شاهد مثل يوحنا 3:16", submit: "بحث", open: "افتح", translation: "الترجمة", passage: "تم العثور على الشاهد",
  },
};

const files = new Map<string, Promise<any>>();
function load(url: string) {
  if (!files.has(url)) {
    const request = fetch(url).then((response) => {
      if (!response.ok) throw new Error("Search data could not be loaded.");
      return response.json();
    });
    request.catch(() => files.delete(url));
    files.set(url, request);
  }
  return files.get(url)!;
}

export function ScriptureSearch() {
  const [version, setVersion] = useState("bsb");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Entry[]>([]);
  const [passage, setPassage] = useState<Passage | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const arabic = version === "avd";
  const t = copy[arabic ? "Arabic" : "English"];

  async function search(value = query, requested = version) {
    // Match the translation to the language that was typed.
    const typedArabic = /[\u0600-\u06ff]/.test(value);
    const selected = typedArabic ? "avd" : requested === "avd" && /[a-z]{2}/i.test(value) ? "bsb" : requested;
    const text = copy[selected === "avd" ? "Arabic" : "English"];
    setVersion(selected);
    setPassage(null);
    setResults([]);
    const terms = normalizeSearchText(value.trim()).split(/\s+/).filter(Boolean);
    if (terms.join("").length < 2) { setStatus(text.prompt); return; }
    setStatus(text.loading);
    try {
      const reference = parseReference(value);
      if (reference) {
        const book = referenceBook(reference, selected);
        const range = reference.verse ? `:${reference.verse}${reference.endVerse ? `-${reference.endVerse}` : ""}` : "";
        const verses = (await load(`/generated/scripture/${selected}/${book.slug}.json`)).chapters[reference.chapter] as { verse: number; text: string }[];
        const last = reference.verse ? reference.endVerse ?? reference.verse : 3;
        const found = verses.filter((item) => item.verse >= (reference.verse ?? 1) && item.verse <= last);
        if (!found.length) { setStatus(text.none); return; }
        setPassage({ href: referenceHref(reference, selected), label: `${book.n} ${reference.chapter}${range}` });
        setResults(found.map((item) => ({ ...item, version: selected, book: book.n, bookSlug: book.slug, chapter: reference.chapter })));
        setStatus(text.passage);
        return;
      }
      const entries = (await load(`/generated/scripture/search/${selected}.json`)).entries as Entry[];
      const matches = entries.filter((entry) => { const verse = normalizeSearchText(entry.text); return terms.every((term) => verse.includes(term)); });
      setResults(matches.slice(0, RESULT_LIMIT));
      setStatus(matches.length ? text.count(matches.length) : text.none);
    } catch { setStatus(text.error); }
  }

  useEffect(() => {
    const parameters = new URLSearchParams(window.location.search);
    const requested = versions.find(([id]) => id === parameters.get("v"))?.[0] ?? "bsb";
    const initialQuery = parameters.get("q")?.trim() ?? "";
    setVersion(requested);
    if (initialQuery) { setQuery(initialQuery); void search(initialQuery, requested); }
  // The URL is read once when the static search page hydrates.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <section className="reader-search" dir={arabic ? "rtl" : "ltr"} lang={arabic ? "ar" : "en"}>
    <form onSubmit={(event) => { event.preventDefault(); void search(); }}>
      <label className="sr-only" htmlFor="translation">{t.translation}</label>
      <select id="translation" value={version} onChange={(event) => { setVersion(event.target.value); setResults([]); setPassage(null); setStatus(null); }}>
        {versions.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
      </select>
      <label className="sr-only" htmlFor="scripture-search">{t.submit}</label>
      <input id="scripture-search" dir="auto" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t.placeholder} />
      <button type="submit">{t.submit}</button>
    </form>
    <p aria-live="polite" className="reader-search-status">{status ?? t.prompt}</p>
    {passage ? <Link className="reader-button reader-button-primary reader-search-passage" href={passage.href}>{t.open} {passage.label}<ArrowRight aria-hidden="true" /></Link> : null}
    <ol className="reader-search-results">{results.map((entry) => <li key={`${entry.version}-${entry.bookSlug}-${entry.chapter}-${entry.verse}`}><Link href={`/${entry.version}/${entry.bookSlug}/${entry.chapter}#${entry.verse}`}><strong>{entry.book} {entry.chapter}:{entry.verse}</strong><span>{entry.text}</span></Link></li>)}</ol>
  </section>;
}
