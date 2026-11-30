const RTL_LANGS = new Set(["ar", "he", "ur", "fa", "ps", "ckb", "yi", "dv", "ku"]);

const ARABIC_RE = /[\u0600-\u06FF]/;

export function isRtlLang(code: string): boolean {
  const base = (code || "en").toLowerCase().split("-")[0];
  return RTL_LANGS.has(base);
}

export function hasArabic(text: string): boolean {
  return ARABIC_RE.test(text || "");
}

/** Detect a reply language from the latest user text. "auto" matches the typed language. */
export function detectReplyLanguage(text: string, appLang = "en"): "ar" | "en" | string {
  if (hasArabic(text)) return "ar";
  return appLang || "en";
}

export function languageInstructions(replyLang: string): string {
  if (replyLang === "ar") {
    return [
      "The user is writing in Arabic.",
      "Reply in Arabic.",
      "Keep brand words in English: CEO, Auto, Needs OK, Secretary.",
      "Keep example labels such as (example) or (مثال).",
    ].join(" ");
  }
  if (replyLang && replyLang !== "en") {
    return `Reply in the same language the user used (${replyLang}). Keep brand words in English: CEO, Auto, Needs OK, Secretary.`;
  }
  return "Reply in English unless the user writes in another language. If they write in Arabic, reply in Arabic.";
}
