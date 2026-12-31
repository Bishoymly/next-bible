export function cleanUsfmText(value: string): string;
export function versesFromUsfm(source: string): Record<string, { verse: number; text: string; headings?: string[] }[]>;
