import { describe, expect, it } from "vitest";
import { detectReplyLanguage, hasArabic, isRtlLang, languageInstructions } from "@/lib/language";
import { dirFor, t } from "@/lib/i18n";

describe("language helpers", () => {
  it("detects Arabic script and RTL languages", () => {
    expect(hasArabic("ممكن ملخص اليوم؟")).toBe(true);
    expect(hasArabic("Please summarize today.")).toBe(false);
    expect(isRtlLang("ar")).toBe(true);
    expect(isRtlLang("he")).toBe(true);
    expect(isRtlLang("ur")).toBe(true);
    expect(isRtlLang("en")).toBe(false);
    expect(dirFor("ar")).toBe("rtl");
    expect(dirFor("en")).toBe("ltr");
  });

  it("matches reply language to the text the user typed", () => {
    expect(detectReplyLanguage("ممكن ملخص اليوم؟", "en")).toBe("ar");
    expect(detectReplyLanguage("Please summarize the inbox.", "en")).toBe("en");
    expect(languageInstructions("ar")).toMatch(/Reply in Arabic/);
    expect(t("ar", "team")).toBe("الفريق");
    expect(t("en", "team")).toBe("Team");
  });
});
