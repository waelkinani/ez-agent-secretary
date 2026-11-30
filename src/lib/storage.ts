import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { Redis } from "@upstash/redis";
import type { AppStore } from "@/lib/types";
import { emptyStore, normalizeStore } from "@/lib/demo-data";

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

export function hasRedis(): boolean {
  return hasRedisEnv();
}

async function readFileStore(): Promise<AppStore | null> {
  try {
    const raw = await readFile(FILE, "utf8");
    return normalizeStore(JSON.parse(raw));
  } catch {
    return null;
  }
}

async function writeFileStore(store: AppStore): Promise<void> {
  try {
    await mkdir(path.dirname(FILE), { recursive: true });
    await writeFile(FILE, JSON.stringify(store, null, 2), "utf8");
  } catch (err) {
    console.warn("Local file store is not writable; using in-memory storage for this process.", err);
  }
}

export async function loadStore(): Promise<AppStore> {
  if (process.env.VITEST && memory) return memory;
  const r = getRedis();
  if (r) {
    const data = await r.get<AppStore>(KEY);
    if (data && typeof data === "object") {
      memory = normalizeStore(data);
      return memory;
    }
    const fresh = emptyStore();
    await r.set(KEY, fresh);
    memory = fresh;
    return fresh;
  }

  if (memory) return memory;
  const fromFile = await readFileStore();
  if (fromFile) {
    memory = fromFile;
    return fromFile;
  }
  const fresh = emptyStore();
  memory = fresh;
  await writeFileStore(fresh);
  return fresh;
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

/** Public snapshot with token and secret fields removed. */
export function publicStore(store: AppStore): Omit<AppStore, "googleTokensEnc" | "appSecretsEnc"> {
  const { googleTokensEnc: _tokens, appSecretsEnc: _secrets, ...rest } = store;
  void _tokens;
  void _secrets;
  return rest;
}

/** Test helper: replace in-memory state without touching Redis. */
export function resetMemoryStore(store?: AppStore): AppStore {
  memory = store ?? emptyStore();
  redis = null;
  return memory;
}
