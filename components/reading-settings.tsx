"use client";

import { useEffect, useState } from "react";
import { AArrowDown, AArrowUp, ALargeSmall } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { direction, readerText } from "@/lib/readerText";

// The root layout applies the saved settings to <html> before the first paint. Keep the key and names in step with it.
const KEY = "bible-reader.text.v1";
const sizes = [0.85, 1, 1.15, 1.3, 1.5];

function readSettings() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(KEY) ?? "{}");
    return { scale: sizes.includes(saved?.scale) ? (saved.scale as number) : 1, verseLines: saved?.verseLines === true };
  } catch {
    return { scale: 1, verseLines: false };
  }
}

export function ReadingSettings({ language }: { language?: string }) {
  const t = readerText(language);
  const [settings, setSettings] = useState({ scale: 1, verseLines: false });
  const step = sizes.indexOf(settings.scale);

  useEffect(() => setSettings(readSettings()), []);

  function update(next: typeof settings) {
    setSettings(next);
    document.documentElement.style.setProperty("--reader-scale", String(next.scale));
    document.documentElement.toggleAttribute("data-verse-lines", next.verseLines);
    try {
      window.localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      // The choice still applies to this page when storage is unavailable.
    }
  }

  function resize(event: Event, change: number) {
    event.preventDefault(); // Keep the menu open so that the size can be tapped more than once.
    update({ ...settings, scale: sizes[Math.min(sizes.length - 1, Math.max(0, step + change))] });
  }

  return (
    <DropdownMenu dir={direction(language)} modal={false}>
      <DropdownMenuTrigger asChild>
        <button className="reader-recent-trigger" type="button" aria-label={t.textSettings} title={t.textSettings}>
          <ALargeSmall aria-hidden="true" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="reader-recent-menu reader-text-menu">
        <DropdownMenuLabel className="reader-recent-menu-label">{t.textSize} {Math.round(settings.scale * 100)}%</DropdownMenuLabel>
        <DropdownMenuItem disabled={step === sizes.length - 1} onSelect={(event) => resize(event, 1)}><AArrowUp aria-hidden="true" />{t.largerText}</DropdownMenuItem>
        <DropdownMenuItem disabled={step === 0} onSelect={(event) => resize(event, -1)}><AArrowDown aria-hidden="true" />{t.smallerText}</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuCheckboxItem checked={settings.verseLines} onSelect={(event) => event.preventDefault()} onCheckedChange={(verseLines) => update({ ...settings, verseLines })}>{t.verseLines}</DropdownMenuCheckboxItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
