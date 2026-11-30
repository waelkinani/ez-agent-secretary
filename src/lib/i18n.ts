import type { CustomLang } from "@/lib/types";
import { isRtlLang } from "@/lib/language";

export const LANGS: CustomLang[] = [
  { code: "en", name: "English", native: "English", rtl: false },
  { code: "ar", name: "Arabic", native: "العربية", rtl: true },
  { code: "es", name: "Spanish", native: "Español", rtl: false },
  { code: "fr", name: "French", native: "Français", rtl: false },
  { code: "de", name: "German", native: "Deutsch", rtl: false },
  { code: "pt", name: "Portuguese", native: "Português", rtl: false },
  { code: "it", name: "Italian", native: "Italiano", rtl: false },
  { code: "tr", name: "Turkish", native: "Türkçe", rtl: false },
  { code: "he", name: "Hebrew", native: "עברית", rtl: true },
  { code: "ur", name: "Urdu", native: "اردو", rtl: true },
  { code: "fa", name: "Persian", native: "فارسی", rtl: true },
  { code: "hi", name: "Hindi", native: "हिन्दी", rtl: false },
  { code: "zh", name: "Chinese (Simplified)", native: "简体中文", rtl: false },
  { code: "ja", name: "Japanese", native: "日本語", rtl: false },
  { code: "ko", name: "Korean", native: "한국어", rtl: false },
];

const I18N: Record<string, Record<string, string>> = {
  en: {
    example: "Example",
    team: "Team",
    agents: "Agents",
    rooms: "Rooms",
    approvals: "Approvals",
    chat: "Chat",
    settings: "Settings",
    language: "Language",
    send: "Send",
    back: "Back",
    approve: "Approve",
    deny: "Deny",
    linked: "Linked",
    addTask: "Add task",
    workingNow: "Working now",
    needsOK: "Needs OK",
    done: "Done",
    dailyReport: "Daily report",
    giveOrder: "Give an order. I will assign it.",
    reportsFor: "Reports for the whole team",
    allClear: "All clear",
    allClearBody: "Nothing is waiting for your OK. Safe work can finish on its own. (example)",
    needsYourOK: "Needs your OK",
    okRule: "Only for sending, posting, spending, or deleting. Example data until you connect a real account.",
    openAgent: "Open agent",
    captionNow: "Solid line is now. Dashed line is next. Tap the CEO to read reports.",
    captionOk: "Auto can finish on its own. Needs OK waits.",
    roomsSoon: "Rooms are coming next. They will let several agents discuss one topic and the CEO will write a meeting summary.",
    demoMode: "Demo mode. Sample inbox, reviews, and calendar. Nothing is sent for real.",
    noKey: "Add a free Gemini API key in .env.local to talk to the live Secretary. Until then, demo replies still run the safe tools.",
    passcodeTitle: "Enter your passcode",
    passcodeLead: "This copy of EZ Agent is locked to its owner.",
    unlock: "Unlock",
    business: "Business",
    prototype: "This is your local Secretary",
    protoBody: "Safe tools run on their own. Sending, posting, or adding a calendar event waits for your OK. Example data is marked as example.",
    typeIn: "Ask, add a task, or update",
    searchLanguages: "Search languages",
    addLanguage: "Add a language",
    rtlLabel: "Right to left layout",
    add: "Add",
    pendingOK: "Pending OK",
    inProgress: "In progress",
    inbox: "Inbox",
    calendar: "Calendar",
    reviews: "Reviews",
    signedIn: "Owner",
  },
  ar: {
    example: "مثال",
    team: "الفريق",
    agents: "الوكلاء",
    rooms: "الغرف",
    approvals: "الموافقات",
    chat: "الدردشة",
    settings: "الإعدادات",
    language: "اللغة",
    send: "إرسال",
    back: "رجوع",
    approve: "موافقة",
    deny: "رفض",
    linked: "مرتبط",
    addTask: "إضافة مهمة",
    workingNow: "العمل الحالي",
    needsOK: "يحتاج موافقة",
    done: "منجز",
    dailyReport: "التقرير اليومي",
    giveOrder: "أعطني أمرا. سأكلفه للوكيل المناسب.",
    reportsFor: "تقارير الفريق",
    allClear: "لا شيء بانتظارك",
    allClearBody: "لا يوجد ما ينتظر موافقتك. العمل الآمن يمكن أن يكتمل وحده. (مثال)",
    needsYourOK: "يحتاج موافقتك",
    okRule: "فقط للإرسال أو النشر أو الإنفاق أو الحذف. بيانات مثال إلى أن تربط حسابا حقيقيا.",
    openAgent: "افتح الوكيل",
    captionNow: "الخط المتصل هو العمل الحالي. الخط المتقطع هو التالي. اضغط على الـ CEO لقراءة التقارير.",
    captionOk: "العمل بعلامة Auto يكتمل وحده. ما يحتاج موافقة ينتظر.",
    roomsSoon: "الغرف قادمة لاحقا. سيجلس فيها عدة وكلاء للنقاش في موضوع واحد ويكتب الـ CEO ملخص الاجتماع.",
    demoMode: "وضع التجربة. صندوق بريد ومراجعات وتقويم نموذجية. لا يتم إرسال أي شيء فعليا.",
    noKey: "أضف مفتاح Gemini المجاني في ملف .env.local للدردشة مع السكرتير الحقيقي. إلى ذلك الحين، الردود التجريبية تشغّل الأدوات الآمنة.",
    passcodeTitle: "أدخل رمز المرور",
    passcodeLead: "هذه النسخة من EZ Agent مقفلة لمالكها.",
    unlock: "فتح",
    business: "العمل",
    prototype: "هذا سكرتيرك المحلي",
    protoBody: "الأدوات الآمنة تعمل وحدها. الإرسال أو النشر أو إضافة حدث إلى التقويم ينتظر موافقتك. بيانات المثال معلّمة كذلك.",
    typeIn: "اسأل، أو أضف مهمة، أو أرسل تحديثا",
    searchLanguages: "ابحث عن لغة",
    addLanguage: "أضف لغة",
    rtlLabel: "تخطيط من اليمين إلى اليسار",
    add: "إضافة",
    pendingOK: "بانتظار موافقتك",
    inProgress: "قيد العمل",
    inbox: "البريد",
    calendar: "التقويم",
    reviews: "المراجعات",
    signedIn: "المالك",
  },
};

export function allLangs(custom: CustomLang[] = []): CustomLang[] {
  const seen = new Set(LANGS.map((l) => l.code));
  return LANGS.concat(custom.filter((c) => !seen.has(c.code)));
}

export function langInfo(code: string, custom: CustomLang[] = []): CustomLang {
  return allLangs(custom).find((l) => l.code === code) || LANGS[0];
}

export function t(lang: string, key: string): string {
  const table = I18N[lang] || I18N.en;
  return table[key] || I18N.en[key] || key;
}

export function dirFor(lang: string): "rtl" | "ltr" {
  return isRtlLang(lang) ? "rtl" : "ltr";
}
