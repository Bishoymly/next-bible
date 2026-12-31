import fs from "fs";
import path from "path";
import { versesFromUsfm } from "@/lib/usfmText.mjs";

var usfm = require("usfm-js");

export default function getBibleText() {
  const filePath = path.join(process.cwd(), "public", "data", "t_asv.json");
  const fileContents = fs.readFileSync(filePath, "utf-8");
  const text = JSON.parse(fileContents).resultset.row;
  return text;
}

export function getBibleJson(b, version) {
  const filePath = path.join(process.cwd(), "public", "data", version, `${b}.usfm`);
  const fileContents = fs.readFileSync(filePath, "utf-8");
  const text = usfm.toJSON(fileContents);
  return text;
}

const chapterCache = new Map<string, ReturnType<typeof versesFromUsfm>>();

export function getChapterVerses(b: number, version: string, chapter: string | number) {
  const key = `${version}/${b}`;
  let chapters = chapterCache.get(key);
  if (!chapters) {
    chapters = versesFromUsfm(fs.readFileSync(path.join(process.cwd(), "public", "data", version, `${b}.usfm`), "utf-8"));
    chapterCache.set(key, chapters);
  }
  return chapters[String(chapter)];
}
