import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getStudyGroups } from "@/lib/studies";

export function StudyGroupGrid() {
  return (
    <ul className="reader-topic-grid">
      {getStudyGroups().map((group) => (
        <li key={group.slug}>
          <Link href={`/study/book/${group.slug}`}>
            <span>
              <strong lang={group.language === "Arabic" ? "ar" : undefined}>{group.name}</strong>
              <small>{group.studies.length} {group.studies.length === 1 ? "study" : "studies"}</small>
            </span>
            <ArrowRight aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
