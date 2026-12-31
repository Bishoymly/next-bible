"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { ThemeToggle } from "@/components/theme-toggle";
import { RecentReadingMenu } from "@/components/recent-reading";
import { readerText } from "@/lib/readerText";

export function UtilityHeader({ language }: { language?: string }) {
  const t = readerText(language);
  const arabic = language === "Arabic";
  const links = [
    [arabic ? "/avd" : "/bsb", t.books],
    [arabic ? "/search?v=avd" : "/search", t.search],
    [arabic ? "/study/book/arabic" : "/study", t.study],
    ["/gospel", t.gospel],
    ["/library", t.saved],
  ] as const;
  const pathname = usePathname();

  return (
    <header className="reader-site-topbar">
      <div className="reader-site-topbar-inner">
        <Link href="/" className="reader-wordmark" aria-label={t.bibleHome}>
          Bible
        </Link>
        <nav className="reader-site-nav" aria-label={t.mainNavigation}>
          {links.map(([href, label]) => {
            const current = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={current ? "page" : undefined}
              >
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="reader-site-actions">
          <RecentReadingMenu language={language} />
          <ThemeToggle language={language} />
        </div>
      </div>
    </header>
  );
}
