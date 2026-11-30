export type HttpFetch = (input: string, init?: RequestInit) => Promise<Response>;

let current: HttpFetch = (input, init) => fetch(input, init);

export function setGoogleFetch(fn: HttpFetch): void {
  current = fn;
}

export function resetGoogleFetch(): void {
  current = (input, init) => fetch(input, init);
}

export function googleFetch(input: string, init?: RequestInit): Promise<Response> {
  return current(input, init);
}

export async function googleJson<T>(input: string, init?: RequestInit): Promise<T> {
  const res = await googleFetch(input, init);
  const text = await res.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { raw: text };
    }
  }
  if (!res.ok) {
    const message =
      data && typeof data === "object" && "error" in data
        ? JSON.stringify((data as { error: unknown }).error)
        : text || res.statusText;
    throw new Error(`Google API ${res.status}: ${message}`);
  }
  return data as T;
}
