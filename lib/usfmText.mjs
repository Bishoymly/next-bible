/**
 * Extracts plain verse text straight from USFM.
 *
 * Reading the source instead of the parsed usfm-js tree matters: the parser moves or drops text that
 * follows nested markers such as `\nd \+w LORD|...\+w*\nd*; and in his`, which silently removed words.
 */
const NOTE = /\\(f|fe|x|ef|rq|fig)(?:\s[\s\S]*?)?\\\1\*/g;
const TITLE_LINE = /^\\(?:id|ide|h|toc\d?|toca\d?|mt\d?|mte\d?|ms\d?|mr|s\d?|sr|r|rem|sp|cl|cp|cd|qa|sts|usfm)\b.*$/gm;

export function cleanUsfmText(value) {
  return value
    .replace(NOTE, "")
    .replace(TITLE_LINE, " ")
    .replace(/\\ref\s([^|\\]*)(?:\|[^\\]*)?\\ref\*/g, "")
    .replace(/\\\+?w\s([^|\\]*)(?:\|[^\\]*)?\\\+?w\*/g, "$1")
    .replace(/\\\+?[a-z]+\d*\*/g, "")
    .replace(/\\\+?[a-z]+\d*(?:\s|$)/g, "")
    .replace(/¶\s*/g, "")
    .replace(/\s+/g, " ")
    .replace(/\s+([,.;:!?])/g, "$1")
    .trim();
}

const HEADING_LINE = /^\\(?:s\d?|ms\d?)\s+(.*)$/gm;

function headingsIn(value) {
  return [...value.matchAll(HEADING_LINE)].map((match) => cleanUsfmText(match[1])).filter(Boolean);
}

/**
 * Headings printed after one verse introduce the next verse, so they are attached to the verse they precede.
 * @returns {Record<string, { verse: number, text: string, headings?: string[] }[]>}
 */
export function versesFromUsfm(source) {
  const chapters = {};
  for (const part of source.replace(/\r/g, "").split(/^\s*\\c\s+/m).slice(1)) {
    const chapter = part.match(/^\d+/)?.[0];
    if (!chapter) continue;
    const [front, ...bodies] = part.split(/\\v\s+/);
    let pending = headingsIn(front);
    chapters[chapter] = [];
    for (const body of bodies) {
      const match = body.match(/^(\d+)\S*\s?([\s\S]*)$/);
      const text = match ? cleanUsfmText(match[2]) : "";
      if (text) {
        chapters[chapter].push({ verse: Number(match[1]), text, ...(pending.length ? { headings: pending } : {}) });
        pending = [];
      }
      pending.push(...headingsIn(body));
    }
  }
  return chapters;
}
