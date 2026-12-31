import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import legacy from "@/public/generated/legacy/manifest.json";
import { StudyGroupGrid } from "@/components/study-group-grid";
import { getStudies } from "@/lib/studies";
import { ReaderPage } from "@/components/reader-page";

type Params = { topic: string };
const topics = (legacy.records as { kind?: string; slug?: string }[]).filter((record) => record.kind === "topics" && record.slug).map((record) => record.slug!);
export const dynamicParams = false;
export function generateStaticParams(): Params[] { return topics.map((topic) => ({ topic })); }
export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> { const { topic } = await params; const label = topic === "unknown" ? "Studies by book" : topic.replaceAll("-", " "); return { title: label, alternates: { canonical: topic === "unknown" ? "/study" : `/topics/${topic}` } }; }
export default async function TopicPage({ params }: { params: Promise<Params> }) {
  const { topic } = await params;
  const label = topic === "unknown" ? "Studies by book" : topic.replaceAll("-", " ");
  const studies = getStudies().filter((study) => study.topicSlug === topic && study.language === "English");
  return (
    <ReaderPage
      title={label}
      description={topic === "unknown" ? "These studies are arranged by the book of the Bible they come from." : "Published studies connected to this subject. Open a study, then check its references in the reader."}
      compactTitle={topic === "unknown"}
    >
      {topic === "unknown" ? <StudyGroupGrid /> : studies.length ? (
          <ul className="reader-study-list">
            {studies.map((study) => (
              <li key={study.slug}>
                <Link href={`/study/${study.slug}`}>
                  <span>{study.title}</span>
                  <ArrowRight aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
      ) : (
        <div className="reader-empty-state">
          <h2>No studies are assigned yet</h2>
          <p>Use guided study to begin with a passage instead.</p>
          <Link className="reader-button reader-button-secondary" href="/study">Open guided study</Link>
        </div>
      )}
    </ReaderPage>
  );
}
