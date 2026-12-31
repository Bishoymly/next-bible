import fs from "node:fs";
import path from "node:path";
import legacy from "@/public/generated/legacy/manifest.json";
import getBooks from "@/lib/getBooks";
import { parseReference } from "@/lib/references";

type RawStudy = { slug: string; title: string; paragraphs: string[]; topicSlug: string; updatedAt: string | null };
export type Study = {
  slug: string;
  title: string;
  language: "English" | "Arabic";
  bookId: number | null;
  chapter: number | null;
  description: string;
  topicSlug: string;
  updatedAt: string | null;
  paragraphs: string[];
};
export type StudyLink = Pick<Study, "slug" | "title">;

const directory = path.join(process.cwd(), "public", "generated", "legacy", "studies");
const questionStart = /^(what|why|how|who|whom|whose|when|where|which|is|are|was|were|do|does|did|can|could|should|would|will|has|have|in what|in which|if|any)\b/i;

function cleanTypography(value: string) {
  return value.replace(/[—–]/g, "-");
}

export function isStudyHeading(paragraph: string) {
  return paragraph.length < 90 && !/(?:[.!?:;؟]|\s[-–])$/.test(paragraph) && !/[\d٠-٩]:[\d٠-٩]/.test(paragraph);
}

const letters = (value: string) => value.toLowerCase().replace(/[’']/g, "");

/** The import lost capitals and apostrophes in titles. The article prose shows how each word is normally written. */
function buildSpelling(studies: RawStudy[]) {
  const counts = new Map<string, Map<string, number>>();
  for (const study of studies) {
    for (const paragraph of study.paragraphs) {
      if (isStudyHeading(paragraph) || paragraph.endsWith("?")) continue;
      for (const match of paragraph.matchAll(/(?<=[a-z,] )[A-Za-z]+(?:[’'][A-Za-z]*)?(?=[\s,.;:)?!])/g)) {
        const word = match[0].replace(/’/g, "'");
        const forms = counts.get(letters(word)) ?? new Map<string, number>();
        forms.set(word, (forms.get(word) ?? 0) + 1);
        counts.set(letters(word), forms);
      }
    }
  }
  return new Map([...counts].map(([key, forms]) => [key, [...forms].sort((a, b) => b[1] - a[1])[0][0]]));
}

/** Title words the prose cannot settle, including typing mistakes from the original questions. */
const spellingFixes: Record<string, string> = {
  amoss: "Amos's", dariuss: "Darius's", felixs: "Felix's", jephthahs: "Jephthah's", sarahs: "Sarah's", ive: "I've", cannan: "Canaan", wep: "weep", isalm: "Islam",
  ...Object.fromEntries("affirmations demoniac designs distract exuberance gaining goals incorporate limitation minded pave sharpen".split(" ").map((word) => [word, word])),
};

function sentenceTitle(value: string, spelling: Map<string, string>) {
  // Titles that already have punctuation were typed by hand.
  const words = value.trim().replace(/%20/g, " ").replace(/\.com$/i, "").split(/\s+/)
    .map((word) => (/^[A-Za-z]+$/.test(word) ? spellingFixes[letters(word)] ?? spelling.get(letters(word)) ?? word : word));
  let title = words.join(" ");
  title = title.charAt(0).toUpperCase() + title.slice(1);
  return questionStart.test(title) && !/[?.!]$/.test(title) ? `${title}?` : title;
}

const numberTitles: Record<string, string> = {
  "17": "The number 17 in the Bible",
  "19": "The number 19 in the Bible",
  "144000": "Who are the 144,000 in Revelation?",
};

function describe(paragraphs: string[]) {
  const text = paragraphs.filter((paragraph) => !isStudyHeading(paragraph) && paragraph.length > 60)[0] ?? paragraphs[0] ?? "";
  const clean = cleanTypography(text).replace(/\s+/g, " ").trim();
  if (clean.length <= 160) return clean;
  const cut = clean.slice(0, 157);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:.-]+$/, "")}...`;
}

function loadStudies(): Study[] {
  const slugs = [...new Set((legacy.studies as { slug: string }[]).map((study) => study.slug))];
  const raw = slugs.map((slug) => JSON.parse(fs.readFileSync(path.join(directory, `${slug}.json`), "utf8")) as RawStudy);
  const spelling = buildSpelling(raw);
  const books = getBooks("English") as { b: number; n: string }[];
  const seen = new Set<string>();
  return raw.map((study) => {
    const arabic = /[\u0600-\u06ff]/.test(study.title);
    const base = { slug: study.slug, topicSlug: study.topicSlug, updatedAt: study.updatedAt, paragraphs: study.paragraphs.map(cleanTypography), description: describe(study.paragraphs) };
    if (arabic) {
      const reference = parseReference(study.title.match(/^في\s+(.+?\s\d+)\s*:/)?.[1] ?? "");
      return { ...base, title: study.title, language: "Arabic" as const, bookId: reference?.book.b ?? null, chapter: reference?.chapter ?? null };
    }
    const trimmed = study.title.trim();
    const passage = trimmed.match(/^In ((?:[1-3] )?[A-Za-z]+(?: Of [A-Za-z]+)?) (\d{1,3})\b[,:]?\s*(.*)$/i);
    const reference = passage ? parseReference(`${passage[1]} ${passage[2]}`) : parseReference(trimmed.replace(/ chapter /i, " "));
    let title = numberTitles[trimmed];
    if (!title && passage && reference && passage[3]) {
      const book = books.find((item) => item.b === reference.book.b)!;
      title = `${book.n} ${reference.chapter}: ${sentenceTitle(passage[3], spelling)}`;
    }
    title ??= sentenceTitle(trimmed, spelling);
    return { ...base, title, language: "English" as const, bookId: reference?.book.b ?? null, chapter: reference?.chapter ?? null };
  }).filter((study) => {
    if (seen.has(study.slug)) return false;
    seen.add(study.slug);
    return true;
  });
}

let cache: { studies: Study[]; bySlug: Map<string, Study>; vectors: Map<string, Map<string, number>> } | null = null;

const stopWords = new Set("the and for that with this from what does how why are was were can our who his her him you your they them their have has had not but will into about when which should would there been being through also more than chapter teach learn reveal bible today lives life ways apply understanding".split(" "));
function tokens(study: Study) {
  const text = `${`${study.title} `.repeat(4)}${study.paragraphs.join(" ")}`.toLowerCase();
  return (text.match(/\p{L}{3,}/gu) ?? []).filter((word) => !stopWords.has(word));
}

function library() {
  if (cache) return cache;
  const studies = loadStudies();
  const counts = studies.map((study) => {
    const count = new Map<string, number>();
    for (const word of tokens(study)) count.set(word, (count.get(word) ?? 0) + 1);
    return count;
  });
  const documents = new Map<string, number>();
  for (const count of counts) for (const word of count.keys()) documents.set(word, (documents.get(word) ?? 0) + 1);
  const vectors = new Map(studies.map((study, index) => {
    const weighted = [...counts[index]].map(([word, count]) => [word, (1 + Math.log(count)) * Math.log(studies.length / documents.get(word)!)] as [string, number]);
    const top = weighted.sort((a, b) => b[1] - a[1]).slice(0, 60);
    const length = Math.hypot(...top.map(([, weight]) => weight)) || 1;
    return [study.slug, new Map(top.map(([word, weight]) => [word, weight / length]))];
  }));
  cache = { studies, bySlug: new Map(studies.map((study) => [study.slug, study])), vectors };
  return cache;
}

export function getStudies() { return library().studies; }
export function getStudy(slug: string) { return library().bySlug.get(slug); }

const link = ({ slug, title }: Study): StudyLink => ({ slug, title });

export function getRelatedStudies(study: Study, limit = 5): StudyLink[] {
  const { studies, vectors } = library();
  const own = vectors.get(study.slug)!;
  const titles = new Set([study.title]);
  return studies
    .filter((item) => item.slug !== study.slug && item.language === study.language)
    .map((item) => {
      let score = 0;
      for (const [word, weight] of vectors.get(item.slug)!) score += weight * (own.get(word) ?? 0);
      if (study.bookId && item.bookId === study.bookId) score += item.chapter === study.chapter ? 0.25 : 0.05;
      return { item, score };
    })
    .sort((a, b) => b.score - a.score)
    .filter(({ item }) => !titles.has(item.title) && titles.add(item.title))
    .slice(0, limit)
    .map(({ item }) => link(item));
}

export function findStudyByQuestion(question: string): StudyLink | null {
  const key = (value: string) => letters(value).replace(/[^\p{L}\p{N} ]/gu, "").trim();
  const found = library().studies.find((study) => key(study.title) === key(question));
  return found ? link(found) : null;
}

export function getChapterStudies(language: string, bookId: number, chapter: number): StudyLink[] {
  return library().studies.filter((study) => study.language === language && study.bookId === bookId && study.chapter === chapter).map(link);
}

export const GENERAL_QUESTIONS = "general-questions";
export const ARABIC_STUDIES = "arabic";
export type StudyGroup = { slug: string; name: string; bookId: number | null; language: "English" | "Arabic"; studies: Study[] };

export function getStudyGroups(): StudyGroup[] {
  const studies = getStudies();
  const order = (a: Study, b: Study) => (a.bookId ?? 99) - (b.bookId ?? 99) || (a.chapter ?? 0) - (b.chapter ?? 0) || a.title.localeCompare(b.title);
  const english = studies.filter((study) => study.language === "English").sort(order);
  const books = getBooks("English") as { b: number; n: string; slug: string }[];
  return [
    { slug: GENERAL_QUESTIONS, name: "General questions", bookId: null, language: "English" as const, studies: english.filter((study) => !study.bookId) },
    { slug: ARABIC_STUDIES, name: "دراسات بالعربية", bookId: null, language: "Arabic" as const, studies: studies.filter((study) => study.language === "Arabic").sort(order) },
    ...books.map((book) => ({ slug: book.slug, name: book.n, bookId: book.b, language: "English" as const, studies: english.filter((study) => study.bookId === book.b) })),
  ].filter((group) => group.studies.length);
}
