# EZ Agent Secretary

Open-source Secretary agent by EZTeck. Phone-first Next.js 16 app with AI SDK 7 and Gemini 3.5 Flash-Lite.

- Keep typography plain: no emojis, no em or en dashes.
- Safe tools run Auto. sendEmail, postReviewReply, and addCalendarEvent must use toolApproval user-approval and must never execute without an OK in the UI.
- Do not commit secrets or personal accounts. Keys live in .env.local or Vercel env vars.
- Demo data stays obviously marked as example.
- Prefer the current AI SDK 7 docs in node_modules/ai/docs over memory. Tests use MockLanguageModelV4 from ai/test (the current mock in SDK 7).
