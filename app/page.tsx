import type { Metadata } from "next";

import { HomePageComponent } from "@/components/home-page";

export const metadata: Metadata = { alternates: { canonical: "/", languages: { en: "/", ar: "/ar" } } };

export default function Home() {
  return <HomePageComponent language="English" />;
}
