import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { Redis } from "@upstash/redis";
import type { AppStore } from "@/lib/types";
import { seedStore } from "@/lib/demo-data";

const KEY = "ez-agent-secretary:store";
const FILE = path.join(process.cwd(), ".data", "store.json");

let memory: AppStore | null = null;
let redis: Redis | null | undefined;

function hasRedisEnv(): boolean {
  return Boolean(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN);
}

function getRedis(): Redis | null {
  if (redis !== undefined) return redis;
  if (!hasRedisEnv()) {
    redis = null;
    return null;
  }
  redis = new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL!,
    token: process.env.UPSTASH_REDIS_REST_TOKEN!,
  });
  return redis;
}

export function storageKind(): "redis" | "file" | "memory" {
  if (hasRedisEnv()) return "redis";
  return "file";
}

async function readFileStore(): Promise<AppStore | null> {
  try {
    const raw = await readFile(FILE, "utf8");
    return JSON.parse(raw) as AppStore;
  } catch {
    return null;
  }
}

async function writeFileStore(store: AppStore): Promise<void> {
  try {
    await mkdir(path.dirname(FILE), { recursive: true });
    await writeFile(FILE, JSON.stringify(store, null, 2), "utf8");
  } catch (err) {
    // On a read-only host (some serverless filesystems) keep memory only.
    console.warn("Local file store is not writable; using in-memory storage for this process.", err);
  }
}

export async function loadStore(): Promise<AppStore> {
  if (process.env.VITEST && memory) return memory;
  const r = getRedis();
  if (r) {
    const data = await r.get<AppStore>(KEY);
    if (data && typeof data === "object") {
      memory = data;
      return data;
    }
    const seeded = seedStore();
    await r.set(KEY, seeded);
    memory = seeded;
    return seeded;
  }

  if (memory) return memory;
  const fromFile = await readFileStore();
  if (fromFile) {
    memory = fromFile;
    return fromFile;
  }
  const seeded = seedStore();
  memory = seeded;
  await writeFileStore(seeded);
  return seeded;
}

export async function saveStore(store: AppStore): Promise<void> {
  memory = store;
  if (process.env.VITEST) return;
  const r = getRedis();
  if (r) {
    await r.set(KEY, store);
    return;
  }
  await writeFileStore(store);
}

export async function updateStore(fn: (store: AppStore) => void | Promise<void>): Promise<AppStore> {
  const store = await loadStore();
  await fn(store);
  await saveStore(store);
  return store;
}

/** Test helper: replace in-memory state without touching Redis. */
export function resetMemoryStore(store?: AppStore): AppStore {
  memory = store ?? seedStore();
  redis = null;
  return memory;
}
