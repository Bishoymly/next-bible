import english from "@/public/data/key_English.json";
import arabic from "@/public/data/key_Arabic.json";

type Book = { b: number; c: number; n: string; slug: string; short: string };
export type Reference = { book: Book; chapter: number; verse: number | null; endVerse: number | null; arabic: boolean };

const englishBooks = english.resultset.keys as Book[];
const arabicBooks = arabic.resultset.keys as Book[];

const englishAliases: Record<string, string[]> = {
  genesis: ["gen"], exodus: ["ex", "exod"], leviticus: ["lev"], numbers: ["num"], deuteronomy: ["deut", "dt"], joshua: ["josh"],
  judges: ["judg"], "1-samuel": ["1 sam"], "2-samuel": ["2 sam"], "1-kings": ["1 kgs"], "2-kings": ["2 kgs"], "1-chronicles": ["1 chron", "1 chr"],
  "2-chronicles": ["2 chron", "2 chr"], nehemiah: ["neh"], esther: ["esth"], psalms: ["psalm", "ps"], proverbs: ["prov"], ecclesiastes: ["eccl"],
  "song-of-solomon": ["song of songs", "song"], "song-of-songs": ["song of solomon", "song"], isaiah: ["isa"], jeremiah: ["jer"], lamentations: ["lam"],
  ezekiel: ["ezek"], daniel: ["dan"], hosea: ["hos"], obadiah: ["obad"], micah: ["mic"], nahum: ["nah"], habakkuk: ["hab"], zephaniah: ["zeph"],
  haggai: ["hag"], zechariah: ["zech"], malachi: ["mal"], matthew: ["matt", "mt"], mark: ["mk"], luke: ["lk"], john: ["jn"], romans: ["rom"],
  "1-corinthians": ["1 cor"], "2-corinthians": ["2 cor"], galatians: ["gal"], ephesians: ["eph"], philippians: ["phil"], colossians: ["col"],
  "1-thessalonians": ["1 thess"], "2-thessalonians": ["2 thess"], "1-timothy": ["1 tim"], "2-timothy": ["2 tim"], philemon: ["philem"],
  hebrews: ["heb"], james: ["jas"], "1-peter": ["1 pet"], "2-peter": ["2 pet"], revelation: ["rev", "revelations"],
};
const arabicAliases: Record<string, string[]> = {
  genesis: ["تكوين"], exodus: ["خروج"], leviticus: ["لاويين"], numbers: ["عدد"], deuteronomy: ["تثنية"], judges: ["قضاة"],
  psalms: ["مزمور", "مزامير", "المزمور"], proverbs: ["أمثال"], ecclesiastes: ["جامعة"], lamentations: ["مراثي"], acts: ["أعمال", "الأعمال"],
  romans: ["روميه"], galatians: ["غلاطيه"], hebrews: ["عبرانيين"], revelation: ["رؤيا", "الرؤيا"],
};
const ordinals: [string, string][] = [["الأول", "1"], ["الأولى", "1"], ["الثاني", "2"], ["الثانية", "2"], ["الثالثة", "3"]];

export function normalizeSearchText(value: string) {
  return value
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replace(/[ٱأإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/ـ/g, "")
    .toLocaleLowerCase();
}

function normalizeName(value: string) {
  return normalizeSearchText(value).replace(/[.\s]+/g, " ").trim();
}

const names = new Map<string, { book: Book; arabic: boolean }>();
for (const book of englishBooks) {
  const forms = [book.n, book.short, ...(englishAliases[book.slug] ?? [])];
  for (const form of forms) {
    const name = normalizeName(form);
    names.set(name, { book, arabic: false });
    if (/^\d /.test(name)) names.set(name.replace(" ", ""), { book, arabic: false });
  }
}
for (const book of arabicBooks) {
  for (const form of [book.n, ...(arabicAliases[book.slug] ?? [])]) names.set(normalizeName(form), { book, arabic: true });
  const ordinal = ordinals.find(([word]) => book.n.endsWith(` ${word}`));
  if (ordinal) {
    const base = book.n.slice(0, -ordinal[0].length - 1);
    for (const form of [`${ordinal[1]} ${base}`, `${ordinal[1]}${base}`, `${base} ${ordinal[1]}`]) names.set(normalizeName(form), { book, arabic: true });
  }
}

function westernDigits(value: string) {
  return value.replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)));
}

function build(name: string, chapter: string, verse?: string, endVerse?: string): Reference | null {
  const match = names.get(normalizeName(name)) ?? names.get(normalizeName(name).replace(/^(?:سفر|انجيل|رسالة) /, ""));
  const number = Number(chapter);
  if (!match || number < 1 || number > match.book.c) return null;
  return { book: match.book, chapter: number, verse: verse ? Number(verse) : null, endVerse: endVerse ? Number(endVerse) : null, arabic: match.arabic };
}

/** Reads a whole query such as "John 3:16", "ps 23", "1 cor 13:4-7" or "يوحنا ٣:١٦". */
export function parseReference(query: string): Reference | null {
  const match = westernDigits(query).trim().match(/^(.*?[\p{L}.])\s*(\d{1,3})(?:\s*[:：.]\s*(\d{1,3})(?:\s*[-–—]\s*(\d{1,3}))?)?$/u);
  return match ? build(match[1], match[2], match[3], match[4]) : null;
}

export type TextPart = { text: string; reference?: Reference; version?: string };

/** Splits prose so that every "Book 1:2" reference in it can be linked. */
export function splitReferences(text: string): TextPart[] {
  const source = westernDigits(text);
  const pattern = /(?<![\p{L}\d:])((?:[1-3]\s)?\p{L}[\p{L}\p{M}]*\.?(?:\s\p{L}[\p{L}\p{M}]*){0,2})\s(\d{1,3}):(\d{1,3})(?:[-–](\d{1,3}))?(?![\d:])(?:\s(ASV|KJV|BSB)\b)?/gu;
  const parts: TextPart[] = [];
  let last = 0;
  for (const match of source.matchAll(pattern)) {
    // The capture may include words before the book name ("see also John 3:16"), so drop leading words until a book matches.
    const words = match[1].split(" ");
    for (let index = 0; index < words.length; index += 1) {
      const name = words.slice(index).join(" ");
      const reference = build(name, match[2], match[3], match[4]);
      if (!reference) continue;
      const start = match.index + match[1].length - name.length;
      if (start > last) parts.push({ text: text.slice(last, start) });
      last = match.index + match[0].length;
      parts.push({ text: text.slice(start, last), reference, version: match[5]?.toLowerCase() });
      break;
    }
  }
  if (last < text.length) parts.push({ text: text.slice(last) });
  return parts;
}

export function referenceHref(reference: Reference, version: string) {
  const books = version === "avd" ? arabicBooks : englishBooks;
  const slug = books.find((book) => book.b === reference.book.b)?.slug ?? reference.book.slug;
  return `/${version}/${slug}/${reference.chapter}${reference.verse ? `#${reference.verse}` : ""}`;
}

export function referenceBook(reference: Reference, version: string) {
  return (version === "avd" ? arabicBooks : englishBooks).find((book) => book.b === reference.book.b) ?? reference.book;
}
