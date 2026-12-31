"use client";

import { useState } from "react";
import { TooltipProvider } from "./ui/tooltip";
import { Button } from "./ui/button";
import { Check, Facebook, Link2, Linkedin } from "lucide-react";
import { TwitterLogoIcon } from "@radix-ui/react-icons";
import { readerText } from "@/lib/readerText";

export default function SocialShareButtons({ language, version, book, chapter, verse, verseText }: { language: string; version: string; book: string; chapter: string; verse: string; verseText: string }) {
  const t = readerText(language);
  const [linkCopied, setLinkCopied] = useState(false);

  const shareText = `${book} ${chapter}:${verse} (${version.toUpperCase()}) ${verseText}`;

  function getShareUrl() {
    const url = new URL(window.location.href);
    url.searchParams.set("verse", verse);
    url.hash = verse;
    return url.toString();
  }

  const handleCopyLink = async () => {
    await navigator.clipboard.writeText(getShareUrl());
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 2000);
  };

  function openShareWindow(url: string) {
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <TooltipProvider>
      <div className="flex mt-4 gap-2">
        <Button type="button" variant="outline" size="icon" aria-label={t.shareOn("Facebook")} title={t.shareOn("Facebook")} onClick={() => openShareWindow(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(getShareUrl())}`)}>
          <Facebook className="h-4 w-4" aria-hidden="true" />
        </Button>
        <Button type="button" variant="outline" size="icon" aria-label={t.shareOn("X")} title={t.shareOn("X")} onClick={() => openShareWindow(`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(getShareUrl())}`)}>
          <TwitterLogoIcon className="h-4 w-4" aria-hidden="true" />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label={t.shareOn("LinkedIn")}
          title={t.shareOn("LinkedIn")}
          onClick={() => openShareWindow(`https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent(getShareUrl())}&title=${encodeURIComponent(shareText)}`)}
        >
          <Linkedin className="h-4 w-4" aria-hidden="true" />
        </Button>
        <Button type="button" variant="outline" size="icon" onClick={handleCopyLink} aria-label={linkCopied ? t.linkCopied : t.copyLink} title={t.copyLink}>
          {linkCopied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Link2 className="h-4 w-4" aria-hidden="true" />}
        </Button>
        <span className="sr-only" aria-live="polite">{linkCopied ? t.linkCopied : ""}</span>
      </div>
    </TooltipProvider>
  );
}
