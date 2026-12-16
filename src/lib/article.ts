import { decodeEntities, truncate } from "./utils";

const FETCH_TIMEOUT_MS = 12_000;
const MIN_CONTENT_LENGTH = 900;

function stripTags(html: string) {
  return decodeEntities(
    html
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/(p|div|h[1-6]|li|blockquote|section|article|tr)>/gi, "\n\n")
      .replace(/<li[^>]*>/gi, "• ")
      .replace(/<[^>]+>/g, " ")
      .replace(/[ \t]+\n/g, "\n")
      .replace(/\n[ \t]+/g, "\n")
      .replace(/[ \t]{2,}/g, " ")
      .replace(/\n{3,}/g, "\n\n")
      .trim(),
  );
}

function cleanDocument(html: string) {
  return html
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<(script|style|noscript|svg|canvas|iframe|form|nav|header|footer|aside|button|figure|picture|source)[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<(script|style|noscript|svg|canvas|iframe|form|nav|header|footer|aside|button|figure|picture|source)\b[^>]*\/>/gi, " ")
    .replace(/\s+/g, " ");
}

function pickBestBlock(html: string) {
  const patterns = [
    /<article\b[^>]*>([\s\S]*?)<\/article>/gi,
    /<main\b[^>]*>([\s\S]*?)<\/main>/gi,
    /<div\b[^>]*(?:class|id)=["'][^"']*(?:article|story|post|entry|content|body|rich-text|read|detail)[^"']*["'][^>]*>([\s\S]*?)<\/div>/gi,
    /<section\b[^>]*(?:class|id)=["'][^"']*(?:article|story|post|entry|content|body|rich-text|read|detail)[^"']*["'][^>]*>([\s\S]*?)<\/section>/gi,
  ];

  let best = "";
  let bestScore = 0;

  for (const pattern of patterns) {
    for (const match of html.matchAll(pattern)) {
      const block = match[1] ?? "";
      const text = stripTags(block);
      const paragraphs = text
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter((p) => p.length >= 60);
      const score = paragraphs.reduce((sum, p) => sum + p.length, 0);
      if (paragraphs.length >= 2 && score > bestScore) {
        bestScore = score;
        best = paragraphs.join("\n\n");
      }
    }
  }

  if (best) return best;

  const paragraphTexts: string[] = [];
  for (const match of html.matchAll(/<(p|h2|h3|li|blockquote)\b[^>]*>([\s\S]*?)<\/\1>/gi)) {
    const text = stripTags(match[2] ?? "").trim();
    if (!text) continue;
    if (text.length < 45 && !/^•/.test(text)) continue;
    if (/^(share|read more|related|advertisement|subscribe|sign up|cookie)/i.test(text)) continue;
    paragraphTexts.push(text);
  }

  // Deduplicate consecutive repeats common in scraped markup.
  const deduped: string[] = [];
  for (const p of paragraphTexts) {
    if (deduped[deduped.length - 1] !== p) deduped.push(p);
  }

  return deduped.join("\n\n");
}

function normalizeContent(text: string) {
  return truncate(
    text
      .replace(/\r/g, "")
      .replace(/[ \t]+\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim(),
    40_000,
  );
}

export function looksIncomplete(content: string | null | undefined, summary: string | null | undefined) {
  const text = (content ?? "").trim();
  if (!text) return true;
  if (text.length < MIN_CONTENT_LENGTH) return true;
  const summaryText = (summary ?? "").trim();
  if (summaryText && text.length <= summaryText.length + 120) return true;
  // Very few paragraphs usually means feed excerpt.
  const paragraphCount = text.split(/\n{2,}/).filter((p) => p.trim().length > 0).length;
  return paragraphCount < 3 && text.length < 1800;
}

export async function extractArticleContent(url: string): Promise<string | null> {
  let parsedUrl: URL;
  try {
    parsedUrl = new URL(url);
  } catch {
    return null;
  }
  if (!/^https?:$/.test(parsedUrl.protocol)) return null;

  const response = await fetch(parsedUrl.toString(), {
    cache: "no-store",
    redirect: "follow",
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    headers: {
      "user-agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
      accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      "accept-language": "en-US,en;q=0.9",
    },
  });

  if (!response.ok) return null;

  const contentType = response.headers.get("content-type") ?? "";
  if (contentType && !/text\/html|application\/xhtml\+xml|xml/i.test(contentType)) {
    return null;
  }

  const html = await response.text();
  if (html.length < 200) return null;

  const cleaned = cleanDocument(html);
  const content = normalizeContent(pickBestBlock(cleaned));

  if (content.length < 280) return null;
  return content;
}
