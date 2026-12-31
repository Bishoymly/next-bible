import type { Metadata } from "next";
import { Fragment } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, BookOpenText } from "lucide-react";
import { ReaderPage } from "@/components/reader-page";
import getBooks from "@/lib/getBooks";
import { referenceHref, splitReferences } from "@/lib/references";
import { ARABIC_STUDIES, findStudyByQuestion, GENERAL_QUESTIONS, getRelatedStudies, getStudies, getStudy, isStudyHeading } from "@/lib/studies";

type Params = { slug: string };
export const dynamicParams = false;
export function generateStaticParams(): Params[] { return getStudies().map(({ slug }) => ({ slug })); }

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const study = getStudy(slug);
  if (!study) return {};
  const { title, description } = study;
  const url = `/study/${slug}`;
  return { title, description, alternates: { canonical: url }, openGraph: { type: "article", title, description, url, locale: study.language === "Arabic" ? "ar" : "en_US" } };
}

function Prose({ text, version }: { text: string; version: string }) {
  return splitReferences(text).map((part, index) => part.reference
    ? <Link key={index} href={referenceHref(part.reference, part.version ?? version)}>{part.text}</Link>
    : <Fragment key={index}>{part.text}</Fragment>);
}

export default async function StudyArticle({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const study = getStudy(slug);
  if (!study) notFound();
  const arabic = study.language === "Arabic";
  const version = arabic ? "avd" : "bsb";
  const book = study.bookId ? getBooks(study.language).find((item) => item.b === study.bookId) : null;
  const passage = book && study.chapter ? { label: `${book.n} ${study.chapter}`, href: `/${version}/${book.slug}/${study.chapter}` } : null;
  const collection = arabic
    ? { label: "كل الدراسات العربية", href: `/study/book/${ARABIC_STUDIES}` }
    : book
      ? { label: `All ${book.n} studies`, href: `/study/book/${book.slug}` }
      : { label: "All general questions", href: `/study/book/${GENERAL_QUESTIONS}` };
  const related = getRelatedStudies(study);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: study.title,
    description: study.description,
    url: `https://bible.bishoy.io/study/${slug}`,
    inLanguage: arabic ? "ar" : "en",
    ...(study.updatedAt ? { dateModified: study.updatedAt } : {}),
  };

  return (
    <ReaderPage
      title={study.title}
      language={study.language}
      compactTitle
      actions={
        <>
          {passage ? (
            <Link className="reader-button reader-button-primary" href={passage.href}>
              <BookOpenText aria-hidden="true" />
              {arabic ? `اقرأ ${passage.label}` : `Read ${passage.label}`}
            </Link>
          ) : null}
          <Link className="reader-button reader-button-secondary" href={collection.href}>{collection.label}</Link>
        </>
      }
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <article className="reader-prose">
        {study.paragraphs.map((paragraph, index) => {
          if (isStudyHeading(paragraph)) return <h2 key={index}>{paragraph}</h2>;
          const answer = /[?؟]$/.test(paragraph) ? findStudyByQuestion(paragraph) : null;
          return (
            <p key={index}>
              {answer && answer.slug !== slug ? <Link href={`/study/${answer.slug}`}>{paragraph}</Link> : <Prose text={paragraph} version={version} />}
            </p>
          );
        })}
      </article>
      <section className="reader-page-section" aria-labelledby="related-studies-title">
        <div className="reader-page-section-heading">
          <h2 id="related-studies-title">{arabic ? "تابع القراءة" : "Read next"}</h2>
        </div>
        <ul className="reader-study-list">
          {related.map((item) => (
            <li key={item.slug}>
              <Link href={`/study/${item.slug}`}><span>{item.title}</span><ArrowRight aria-hidden="true" /></Link>
            </li>
          ))}
        </ul>
      </section>
    </ReaderPage>
  );
}
