import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { ReaderPage } from "@/components/reader-page";
import { GENERAL_QUESTIONS, getStudyGroups } from "@/lib/studies";

type Params = { book: string };
export const dynamicParams = false;
export function generateStaticParams(): Params[] { return getStudyGroups().map(({ slug }) => ({ book: slug })); }

function copy(book: string) {
  const group = getStudyGroups().find((item) => item.slug === book);
  if (!group) return null;
  if (group.language === "Arabic") return { group, title: "دراسات في الكتاب المقدس بالعربية", description: "أسئلة وأجوبة من أسفار الكتاب المقدس، مع روابط إلى النص في ترجمة فاندايك." };
  if (group.slug === GENERAL_QUESTIONS) return { group, title: "Common questions about the Bible and faith", description: "Short studies on salvation, suffering, the resurrection, angels, prayer and other questions people ask." };
  return { group, title: `${group.name}: questions and studies`, description: `${group.studies.length === 1 ? "A study" : `${group.studies.length} studies`} on ${group.name}, in chapter order. Each one links to the verses it uses.` };
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { book } = await params;
  const page = copy(book);
  if (!page) return {};
  const { title, description } = page;
  const url = `/study/book/${book}`;
  return { title, description, alternates: { canonical: url }, openGraph: { title, description, url } };
}

export default async function StudyBookPage({ params }: { params: Promise<Params> }) {
  const { book } = await params;
  const page = copy(book);
  if (!page) notFound();
  const { group, title, description } = page;
  const arabic = group.language === "Arabic";
  return (
    <ReaderPage
      title={title}
      description={description}
      language={group.language}
      compactTitle
      actions={
        <>
          {group.bookId ? <Link className="reader-button reader-button-primary" href={`/bsb/${group.slug}`}>Read {group.name}</Link> : null}
          {arabic ? <Link className="reader-button reader-button-primary" href="/avd">اقرأ الكتاب المقدس</Link> : null}
          <Link className="reader-button reader-button-secondary" href="/study">{arabic ? "كل الدراسات" : "All studies"}</Link>
        </>
      }
    >
      <ul className="reader-study-list">
        {group.studies.map((study) => (
          <li key={study.slug}>
            <Link href={`/study/${study.slug}`}><span>{study.title}</span><ArrowRight aria-hidden="true" /></Link>
          </li>
        ))}
      </ul>
    </ReaderPage>
  );
}
