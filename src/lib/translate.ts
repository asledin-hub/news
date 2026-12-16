import { createHash } from "node:crypto";

type TargetLocale = "en" | "ar" | "fr";

const cache = new Map<string, string>();
const MAX_CHUNK = 3500;

function cacheKey(text: string, target: TargetLocale) {
  return `${target}:${createHash("sha1").update(text).digest("hex")}`;
}

function splitText(text: string, max: number) {
  if (text.length <= max) return [text];
  const parts: string[] = [];
  let remaining = text;
  while (remaining.length > max) {
    // Prefer splitting on paragraph, then sentence, then space.
    let cut = remaining.lastIndexOf("\n\n", max);
    if (cut < max * 0.4) cut = remaining.lastIndexOf("\n", max);
    if (cut < max * 0.4) cut = remaining.lastIndexOf(". ", max);
    if (cut < max * 0.4) cut = remaining.lastIndexOf(" ", max);
    if (cut < max * 0.2) cut = max;
    else cut = cut + 1;
    parts.push(remaining.slice(0, cut));
    remaining = remaining.slice(cut);
  }
  if (remaining) parts.push(remaining);
  return parts;
}

async function translateChunk(text: string, target: TargetLocale): Promise<string> {
  const key = cacheKey(text, target);
  const cached = cache.get(key);
  if (cached !== undefined) return cached;

  const url =
    "https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=" +
    encodeURIComponent(target) +
    "&dt=t&q=" +
    encodeURIComponent(text);

  const res = await fetch(url, {
    headers: { "User-Agent": "Mozilla/5.0" },
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`translate ${res.status}`);

  const data = (await res.json()) as unknown;
  // Shape: [[["translated","original",...], ...], null, "en", ...]
  const segments = Array.isArray(data) && Array.isArray(data[0]) ? (data[0] as unknown[]) : [];
  let out = "";
  for (const seg of segments) {
    if (Array.isArray(seg) && typeof seg[0] === "string") out += seg[0];
  }
  const result = out || text;
  cache.set(key, result);
  return result;
}

export async function translateText(text: string, target: TargetLocale): Promise<string> {
  const value = text?.trim();
  if (!value || target === "en") return text;

  const key = cacheKey(value, target);
  const cached = cache.get(key);
  if (cached !== undefined) return cached;

  try {
    const chunks = splitText(value, MAX_CHUNK);
    const translated: string[] = [];
    for (const chunk of chunks) {
      translated.push(await translateChunk(chunk, target));
    }
    const result = translated.join("");
    cache.set(key, result);
    return result;
  } catch {
    // Fail open: show original content rather than breaking the page.
    return text;
  }
}

async function mapWithConcurrency<T, R>(
  items: T[],
  limit: number,
  fn: (item: T) => Promise<R>,
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let index = 0;
  async function worker() {
    while (index < items.length) {
      const current = index++;
      results[current] = await fn(items[current]);
    }
  }
  const workers = Array.from({ length: Math.min(limit, items.length) }, () => worker());
  await Promise.all(workers);
  return results;
}

export async function translateTexts(
  texts: string[],
  target: TargetLocale,
): Promise<string[]> {
  if (target === "en") return texts;
  return mapWithConcurrency(texts, 4, (t) => translateText(t, target));
}

export async function localizeArticles<
  T extends { title: string; summary: string },
>(articles: T[], locale: TargetLocale): Promise<T[]> {
  if (locale === "en" || articles.length === 0) return articles;
  const texts = articles.flatMap((a) => [a.title || "", a.summary || ""]);
  const translated = await translateTexts(texts, locale);
  return articles.map((article, i) => ({
    ...article,
    title: translated[i * 2] || article.title,
    summary: translated[i * 2 + 1] || article.summary,
  }));
}
