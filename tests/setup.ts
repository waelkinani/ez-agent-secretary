process.env.VITEST = "1";
if (!process.env.ENCRYPTION_KEY) {
  process.env.ENCRYPTION_KEY = "a".repeat(64);
}
