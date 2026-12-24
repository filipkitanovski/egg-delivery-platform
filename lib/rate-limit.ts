const hits = new Map<string, number[]>();

/** Simple in-memory rate limiter (per server instance; дополнете со Redis при голем сообраќај). */
export function rateLimited(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const arr = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  arr.push(now);
  hits.set(key, arr);
  if (hits.size > 5000) hits.clear();
  return arr.length > limit;
}
