import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { GoogleAnalytics } from "@next/third-parties/google";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

// Runs before the first paint, so the page does not shift when reading history and text settings load.
const readerStateScript = `try{if(JSON.parse(localStorage.getItem("bible-reader.recent-locations.v1")||"[]").length)document.documentElement.setAttribute("data-returning","")}catch(e){}try{var s=JSON.parse(localStorage.getItem("bible-reader.text.v1")||"{}"),h=document.documentElement;if(s.scale>0)h.style.setProperty("--reader-scale",s.scale);if(s.verseLines===true)h.setAttribute("data-verse-lines","")}catch(e){}`;

export const metadata: Metadata = {
  title: {
    default: "Bible",
    template: "%s | Bible"
  },
  description: "Read and search Scripture across English and Arabic translations, with book introductions, study notes, and private bookmarks.",
  keywords: ["bible", "study", "scripture", "religious text", "bible translations"],
  authors: [{ name: "Bible" }],
  metadataBase: new URL('https://bible.bishoy.io'),
  alternates: { canonical: '/' },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://bible.bishoy.io",
    siteName: "Bible",
    title: "Bible",
    description: "Read and search Scripture across English and Arabic translations, with book introductions, study notes, and private bookmarks.",
  },
  twitter: {
    card: "summary",
    title: "Bible",
    description: "Read and search Scripture across English and Arabic translations, with book introductions, study notes, and private bookmarks.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.png", type: "image/png" },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth">
      <body className={sans.variable} suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: readerStateScript }} />
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
        <Analytics />
        <GoogleAnalytics gaId="G-YEJ5GJ8FSH" />
      </body>
    </html>
  );
}
