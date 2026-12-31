/** Interface wording for the reader and its shared chrome. */
const English = {
  bibleHome: "Bible home", books: "Books", search: "Search", study: "Study", gospel: "Gospel", saved: "Saved",
  searchPlaceholder: "Go to a passage or search Scripture", searchScripture: "Search Scripture",
  bibleTools: "Bible tools", mainNavigation: "Main navigation", footerNavigation: "Footer navigation",
  read: "Read", compare: "Compare", notes: "Notes", bookmarks: "Bookmarks", settings: "Settings",
  chooseBookLabel: "Choose a book", bookOverview: "Book overview", chapters: "Chapters",
  chapterN: (n: number) => `Chapter ${n}`, chaptersOf: (book: string) => `${book} chapters`,
  listen: "Listen to this chapter", stopListening: "Stop reading this chapter", verseN: (n: number) => `Verse ${n}`,
  textSettings: "Text settings", textSize: "Text size", largerText: "Larger text", smallerText: "Smaller text", verseLines: "Each verse on its own line",
  previous: "Previous", next: "Next", adjacentChapters: "Adjacent chapters", continueReading: "Continue reading", chapterQuestions: "Questions about this chapter",
  verseDetails: "Footnotes, references, bookmark, note, and sharing.", closeVerseDetails: "Close verse details",
  compareTranslations: "Compare translations", translationComparison: "Translation comparison",
  chooseDifferent: "Choose a different translation to compare.", compareError: "Comparison could not load. Choose another translation or try again.", compareLoading: "Loading comparison translation...",
  studyPassage: "Study this passage", passageSections: "Passage sections", insight: "Insight", references: "Scripture references",
  openReference: (version: string) => `Open this cross-reference in ${version}.`,
  reflection: "Questions for reflection", alternateViews: "Alternate Christian views", alternateViewsNote: "Where Christians differ, these summaries are presented fairly.",
  explorePassage: "Explore this passage", explorePlaceholder: "Search Scripture", explorePrivacy: "Search runs locally in your browser. No question or reading history is sent to a server.",
  share: "Share", shareVerse: "Share verse", copyLink: "Copy link", copied: "Copied", details: "Details", closeActions: "Close verse actions",
  linkCopied: "Verse link copied", verseShared: "Verse shared", shareError: "Sharing is unavailable. Try copying the link again.",
  shareOn: (service: string) => `Share on ${service}`,
  bookmarkVerse: "Bookmark verse", removeBookmark: "Remove bookmark", privateNote: "Private note", notePlaceholder: "Saved only in this browser",
  openRecent: "Open recent chapters", recentChapters: "Recent chapters", recentEmpty: "Chapters you read will appear here.", browseBooks: "Browse all books",
  toggleTheme: "Toggle color theme",
  footerNote: "Bible reading and study, without an account.", textSources: "Text sources", startHere: "Start here", theGospel: "The gospel",
  booksAndChapters: "Books and chapters", chooseBook: "Choose a book.", chooseTestament: "Choose a testament", aboutTranslation: "About this translation", chooseBookHint: "Choose a book, then open its introduction or a chapter.",
  currentTranslation: "Current translation", published: (year: string | number) => `Published ${year}`,
  readChapterOne: "Read chapter 1", contextForReading: "Context for reading", majorMovements: "Major movements",
  movementsHint: (book: string) => `Follow the structure of ${book} from beginning to end.`,
  chooseChapter: "Choose a chapter", chooseChapterHint: "Open the biblical text with study and comparison tools close by.",
  adjacentBooks: "Adjacent books", previousBook: "Previous book", nextBook: "Next book",
};

const Arabic: typeof English = {
  bibleHome: "الصفحة الرئيسية", books: "الأسفار", search: "بحث", study: "دراسة", gospel: "الإنجيل", saved: "المحفوظات",
  searchPlaceholder: "اذهب إلى آية أو ابحث في الكتاب المقدس", searchScripture: "ابحث في الكتاب المقدس",
  bibleTools: "أدوات القراءة", mainNavigation: "التنقل الرئيسي", footerNavigation: "روابط أسفل الصفحة",
  read: "قراءة", compare: "مقارنة", notes: "ملاحظات", bookmarks: "العلامات", settings: "الإعدادات",
  chooseBookLabel: "اختر سفرًا", bookOverview: "مقدمة السفر", chapters: "الأصحاحات",
  chapterN: (n) => `الأصحاح ${n}`, chaptersOf: (book) => `أصحاحات ${book}`,
  listen: "استمع إلى هذا الأصحاح", stopListening: "أوقف القراءة الصوتية", verseN: (n) => `الآية ${n}`,
  textSettings: "إعدادات النص", textSize: "حجم النص", largerText: "تكبير النص", smallerText: "تصغير النص", verseLines: "كل آية في سطر",
  previous: "السابق", next: "التالي", adjacentChapters: "الأصحاحات المجاورة", continueReading: "تابع القراءة", chapterQuestions: "أسئلة عن هذا الأصحاح",
  verseDetails: "المراجع والعلامة والملاحظة والمشاركة.", closeVerseDetails: "أغلق تفاصيل الآية",
  compareTranslations: "مقارنة الترجمات", translationComparison: "مقارنة الترجمات",
  chooseDifferent: "اختر ترجمة أخرى للمقارنة.", compareError: "تعذر تحميل المقارنة. اختر ترجمة أخرى أو حاول مرة أخرى.", compareLoading: "جارٍ تحميل الترجمة...",
  studyPassage: "ادرس هذا المقطع", passageSections: "أقسام المقطع", insight: "تأمل", references: "شواهد كتابية",
  openReference: () => "افتح هذا الشاهد في الترجمة نفسها.",
  reflection: "أسئلة للتأمل", alternateViews: "آراء مسيحية أخرى", alternateViewsNote: "ملخص منصف لما يختلف فيه المسيحيون.",
  explorePassage: "ابحث أكثر", explorePlaceholder: "ابحث في الكتاب المقدس", explorePrivacy: "يعمل البحث داخل متصفحك، ولا يُرسل أي سؤال أو سجل قراءة إلى خادم.",
  share: "مشاركة", shareVerse: "شارك الآية", copyLink: "نسخ الرابط", copied: "تم النسخ", details: "تفاصيل", closeActions: "إغلاق",
  linkCopied: "تم نسخ رابط الآية", verseShared: "تمت مشاركة الآية", shareError: "المشاركة غير متاحة. حاول نسخ الرابط مرة أخرى.",
  shareOn: (service) => `شارك على ${service}`,
  bookmarkVerse: "ضع علامة على الآية", removeBookmark: "أزل العلامة", privateNote: "ملاحظة خاصة", notePlaceholder: "تُحفظ في هذا المتصفح فقط",
  openRecent: "افتح الأصحاحات الأخيرة", recentChapters: "آخر ما قرأت", recentEmpty: "ستظهر هنا الأصحاحات التي تقرؤها.", browseBooks: "تصفح كل الأسفار",
  toggleTheme: "تبديل المظهر الفاتح والداكن",
  footerNote: "اقرأ الكتاب المقدس وادرسه دون حساب.", textSources: "مصادر النصوص", startHere: "ابدأ هنا", theGospel: "الإنجيل",
  booksAndChapters: "الأسفار والأصحاحات", chooseBook: "اختر سفرًا.", chooseTestament: "اختر العهد", aboutTranslation: "عن هذه الترجمة", chooseBookHint: "اختر سفرًا، ثم افتح مقدمته أو أحد أصحاحاته.",
  currentTranslation: "الترجمة الحالية", published: (year) => `نُشرت عام ${year}`,
  readChapterOne: "اقرأ الأصحاح الأول", contextForReading: "خلفية السفر", majorMovements: "الأقسام الرئيسية",
  movementsHint: (book) => `تتبع بناء سفر ${book} من بدايته إلى نهايته.`,
  chooseChapter: "اختر أصحاحًا", chooseChapterHint: "افتح النص مع أدوات الدراسة والمقارنة.",
  adjacentBooks: "الأسفار المجاورة", previousBook: "السفر السابق", nextBook: "السفر التالي",
};

export type ReaderText = typeof English;
export function readerText(language?: string): ReaderText { return language === "Arabic" ? Arabic : English; }
export function direction(language?: string) { return language === "Arabic" ? "rtl" as const : "ltr" as const; }
export function languageCode(language?: string) { return language === "Arabic" ? "ar" : "en"; }

const arabicVersions: Record<string, { name: string; description: string }> = {
  avd: { name: "ترجمة فاندايك", description: "نُشرت ترجمة فاندايك عام 1865، وهي الترجمة العربية الأكثر انتشارًا في الشرق الأوسط." },
};
export function versionName(version: { id: string; name: string } | undefined, language?: string) {
  return (version && language === "Arabic" && arabicVersions[version.id]?.name) || version?.name || "";
}
export function versionDescription(version: { id: string; desc?: string } | undefined, language?: string) {
  return (version && language === "Arabic" && arabicVersions[version.id]?.description) || version?.desc;
}
