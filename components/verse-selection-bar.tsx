"use client";

import { useEffect, useState } from "react";
import { readerText } from "@/lib/readerText";
import { Check, Copy, MoreHorizontal, Share2, X } from "lucide-react";

type ShareStatus = "idle" | "copied" | "shared" | "error";

function getVerseUrl(verse: string) {
  const url = new URL(window.location.href);
  url.searchParams.set("verse", verse);
  url.hash = verse;
  return url.toString();
}

async function copyToClipboard(value: string) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(value);
    return;
  }

  const input = document.createElement("textarea");
  input.value = value;
  input.setAttribute("readonly", "");
  input.style.position = "fixed";
  input.style.opacity = "0";
  document.body.appendChild(input);
  input.select();
  const copied = document.execCommand("copy");
  input.remove();
  if (!copied) throw new Error("Clipboard unavailable");
}

export function VerseSelectionBar({
  language,
  reference,
  version,
  verse,
  verseText,
  onDetails,
  onClose,
}: {
  language?: string;
  reference: string;
  version: string;
  verse: string;
  verseText: string;
  onDetails: () => void;
  onClose: () => void;
}) {
  const t = readerText(language);
  const [status, setStatus] = useState<ShareStatus>("idle");

  useEffect(() => {
    if (status === "idle") return;
    const timeout = window.setTimeout(() => setStatus("idle"), 2200);
    return () => window.clearTimeout(timeout);
  }, [status]);

  async function copyLink() {
    try {
      await copyToClipboard(getVerseUrl(verse));
      setStatus("copied");
    } catch {
      setStatus("error");
    }
  }

  async function shareVerse() {
    const url = getVerseUrl(verse);
    const shareData = {
      title: reference,
      text: `${verseText}\n${reference} (${version.toUpperCase()})`,
      url,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        setStatus("shared");
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setStatus("error");
      }
      return;
    }

    await copyLink();
  }

  const announcement =
    status === "copied"
      ? t.linkCopied
      : status === "shared"
        ? t.verseShared
        : status === "error"
          ? t.shareError
          : "";

  return (
    <aside className="reader-verse-toolbar" role="toolbar" aria-label={reference}>
      <div className="reader-verse-toolbar-reference">
        <strong>{reference}</strong>
        <span>{version.toUpperCase()}</span>
      </div>
      <div className="reader-verse-toolbar-actions">
        <button type="button" className="reader-verse-toolbar-action" onClick={shareVerse} aria-label={`${t.share} ${reference}`} title={t.shareVerse}>
          <Share2 aria-hidden="true" />
          <span>{t.share}</span>
        </button>
        <button type="button" className="reader-verse-toolbar-action" onClick={copyLink} aria-label={`${t.copyLink} ${reference}`} title={t.copyLink}>
          {status === "copied" ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
          <span>{status === "copied" ? t.copied : t.copyLink}</span>
        </button>
        <button type="button" className="reader-verse-toolbar-action" onClick={onDetails} aria-label={`${t.details} ${reference}`} title={t.details}>
          <MoreHorizontal aria-hidden="true" />
          <span>{t.details}</span>
        </button>
        <button type="button" className="reader-verse-toolbar-close" onClick={onClose} aria-label={t.closeActions} title={t.closeActions}>
          <X aria-hidden="true" />
        </button>
      </div>
      <span className="sr-only" aria-live="polite">{announcement}</span>
    </aside>
  );
}
