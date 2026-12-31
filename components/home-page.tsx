import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";

import { ContinueReading, LastVersionInput, LastVersionLink } from "@/components/recent-reading";
import { UtilityHeader } from "@/components/utility-header";
import { direction, languageCode, readerText } from "@/lib/readerText";

type HomeLanguage = "English" | "Arabic";

const popularBooks = {
  English: [["Genesis", "genesis"], ["Psalms", "psalms"], ["Proverbs", "proverbs"], ["Isaiah", "isaiah"], ["Matthew", "matthew"], ["John", "john"], ["Romans", "romans"], ["Revelation", "revelation"]],
  Arabic: [["التكوين", "genesis"], ["المزامير", "psalms"], ["الأمثال", "proverbs"], ["إشعياء", "isaiah"], ["متى", "matthew"], ["يوحنا", "john"], ["رومية", "romans"], ["رؤيا يوحنا", "revelation"]],
};

const translations = {
  English: [
    { label: "King James Version", note: "Historic English", href: "/kjv" },
    { label: "Berean Standard Bible", note: "Modern English", href: "/bsb" },
    { label: "American Standard Version", note: "Formal English", href: "/asv" },
    { label: "الكتاب المقدس", note: "Arabic Van Dyck", href: "/ar" },
  ],
  Arabic: [
    { label: "ترجمة فاندايك", note: "العربية مع التشكيل", href: "/avd" },
    { label: "King James Version", note: "الإنجليزية الكلاسيكية", href: "/kjv" },
    { label: "Berean Standard Bible", note: "الإنجليزية الحديثة", href: "/bsb" },
    { label: "American Standard Version", note: "إنجليزية حرفية", href: "/asv" },
  ],
};

const copy = {
  English: {
    title: "The Bible, with room to read.",
    intro: "Read, search, and compare translations. No account needed.",
    searchPlaceholder: "Try “John 3:16” or “grace”",
    popular: "Popular books",
    translations: "Choose a translation",
    sources: "View text sources and licenses",
    gospel: "The Gospel",
    gospelText: "God made us for himself, but sin separates us from him. Jesus Christ lived without sin, died for sinners, and rose again. God freely forgives and gives new life to everyone who turns to Christ and trusts in him.",
    topics: "Topics",
  },
  Arabic: {
    title: "الكتاب المقدس بالعربية",
    intro: "اقرأ وابحث وقارن بين الترجمات، دون حساب.",
    searchPlaceholder: "جرّب «يوحنا 3:16» أو «المحبة»",
    popular: "ابدأ بأحد هذه الأسفار",
    translations: "اختر ترجمة",
    sources: "مصادر النصوص وتراخيصها",
    gospel: "الإنجيل",
    gospelText: "",
    topics: "",
  },
};

export function HomePageComponent({ language = "English", gospelVerse }: { language?: HomeLanguage; gospelVerse?: string }) {
  const arabic = language === "Arabic";
  const t = readerText(language);
  const text = copy[language];
  const version = arabic ? "avd" : "bsb";

  return (
    <div className="bible-reader-app home-reader-app" dir={direction(language)} lang={languageCode(language)}>
      <UtilityHeader language={language} />

      <main className="home-reader-main">
        <section className="home-reader-hero" aria-labelledby="home-title">
          <h1 id="home-title">{text.title}</h1>
          <p>
            {text.intro}{" "}
            <Link href={arabic ? "/" : "/ar"} lang={arabic ? "en" : "ar"}>{arabic ? "English" : "العربية"}</Link>
          </p>
        </section>

        <ContinueReading language={language} />

        <form className="home-reader-search" action="/search" method="get" role="search">
          <LastVersionInput language={language} />
          <Search aria-hidden="true" />
          <label className="sr-only" htmlFor="home-scripture-search">{t.searchScripture}</label>
          <input id="home-scripture-search" name="q" dir={arabic ? "rtl" : "auto"} type="search" placeholder={text.searchPlaceholder} />
          <button type="submit" aria-label={t.searchScripture}><ArrowRight aria-hidden="true" /></button>
        </form>

        <section className="home-reader-section" aria-labelledby="popular-title">
          <h2 id="popular-title">{text.popular}</h2>
          <div className="home-reader-books">
            {popularBooks[language].map(([name, slug]) => (
              <LastVersionLink key={slug} language={language} path={`/${slug}/1`}>{name}</LastVersionLink>
            ))}
          </div>
          <LastVersionLink language={language} path="" className="home-reader-all-books">
            {t.browseBooks}
            <ArrowRight aria-hidden="true" />
          </LastVersionLink>
        </section>

        <section className="home-reader-section" aria-labelledby="translations-title">
          <h2 id="translations-title">{text.translations}</h2>
          <div className="home-reader-translation-grid">
            {translations[language].map((translation) => (
              <Link key={translation.href} href={translation.href} className="home-reader-translation">
                <span>
                  <strong>{translation.label}</strong>
                  <small>{translation.note}</small>
                </span>
                <ArrowRight aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>

        <section className="home-reader-section home-reader-gospel" aria-labelledby="gospel-title">
          <h2 id="gospel-title">{text.gospel}</h2>
          <p>{gospelVerse ?? text.gospelText}</p>
          <div className="home-reader-gospel-actions">
            {arabic ? null : <Link href="/gospel">Read the Gospel guide<ArrowRight aria-hidden="true" /></Link>}
            <Link href={`/${version}/john/3`}>{arabic ? "اقرأ يوحنا 3" : "Read John 3"}</Link>
          </div>
        </section>
      </main>

      <footer className="home-reader-footer">
        <p>{t.footerNote}</p>
        <nav aria-label={t.footerNavigation}>
          <Link href="/translations">{text.sources}</Link>
          <Link href="/start">{t.startHere}</Link>
          {arabic ? null : <Link href="/topics">{text.topics}</Link>}
        </nav>
      </footer>
    </div>
  );
}
