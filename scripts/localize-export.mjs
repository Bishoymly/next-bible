// The static export has one root layout, so every page is written with <html lang="en">.
// Hosts can add attributes of their own to <html>, so lang may not come first.
// Arabic pages need the right language in the HTML that browsers and search engines receive.
import fs from "node:fs";
import path from "node:path";

const out = path.join(process.cwd(), "out");
const studies = path.join(process.cwd(), "public", "generated", "legacy", "studies");
const files = [path.join(out, "ar.html"), path.join(out, "avd.html"), path.join(out, "study", "book", "arabic.html")];
for (const entry of fs.readdirSync(path.join(out, "avd"), { recursive: true })) if (entry.endsWith(".html")) files.push(path.join(out, "avd", entry));
for (const name of fs.readdirSync(studies)) {
  const { slug, title } = JSON.parse(fs.readFileSync(path.join(studies, name), "utf8"));
  if (/[\u0600-\u06ff]/.test(title)) files.push(path.join(out, "study", `${slug}.html`));
}
for (const file of files) {
  const html = fs.readFileSync(file, "utf8");
  const next = html.replace(/(<html\b[^>]*?\slang=")en"/, '$1ar"');
  if (next === html) throw new Error(`No <html lang="en"> found in ${path.relative(out, file)}`);
  fs.writeFileSync(file, next);
}
console.log(`Marked ${files.length} pages as Arabic`);
