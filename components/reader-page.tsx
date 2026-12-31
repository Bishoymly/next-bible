import Link from "next/link";
import type { ReactNode } from "react";

import { UtilityHeader } from "@/components/utility-header";
import { direction, languageCode, readerText } from "@/lib/readerText";

export function ReaderPage({
  title,
  description,
  label,
  actions,
  children,
  wide = false,
  compactTitle = false,
  language,
}: {
  title: string;
  description?: string;
  label?: string;
  actions?: ReactNode;
  children: ReactNode;
  wide?: boolean;
  compactTitle?: boolean;
  language?: string;
}) {
  return (
    <div className="bible-reader-app reader-site-page" dir={direction(language)} lang={languageCode(language)}>
      <UtilityHeader language={language} />
      <main
        className={`reader-page-main ${wide ? "reader-page-main-wide" : ""} ${compactTitle ? "reader-page-compact-title" : ""}`}
      >
        <header className="reader-page-intro">
          {label ? <p className="reader-page-label">{label}</p> : null}
          <h1>{title}</h1>
          {description ? <p>{description}</p> : null}
          {actions ? <div className="reader-page-actions">{actions}</div> : null}
        </header>
        {children}
      </main>
      <ReaderPageFooter language={language} />
    </div>
  );
}

export function ReaderPageFooter({ language }: { language?: string }) {
  const t = readerText(language);
  return (
    <footer className="reader-page-footer">
      <p>{t.footerNote}</p>
      <nav aria-label={t.footerNavigation}>
        <Link href="/translations">{t.textSources}</Link>
        <Link href="/start">{t.startHere}</Link>
        <Link href="/gospel">{t.theGospel}</Link>
      </nav>
    </footer>
  );
}
