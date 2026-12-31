import type { Metadata } from "next";

import { HomePageComponent } from "@/components/home-page";
import john from "@/public/generated/scripture/avd/john.json";

const title = "الكتاب المقدس";
const description = "اقرأ الكتاب المقدس بالعربية وابحث فيه، بترجمة فاندايك مع التشكيل ومقدمة لكل سفر.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/ar", languages: { en: "/", ar: "/ar" } },
  openGraph: { title, description, url: "/ar", locale: "ar" },
};

export default function ArabicHome() {
  const verse = john.chapters["3"].find((item) => item.verse === 16)!.text;
  return <HomePageComponent language="Arabic" gospelVerse={`${verse} (يوحنا 3:16)`} />;
}
