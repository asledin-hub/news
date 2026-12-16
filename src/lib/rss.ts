import { createHash } from "node:crypto";
import { XMLParser } from "fast-xml-parser";
import { decodeEntities, truncate } from "./utils";

type XmlRecord = Record<string, unknown>;

export type ParsedFeedItem = {
  title: string;
  summary: string;
  content: string;
  link: string;
  author: string | null;
  imageUrl: string | null;
  publishedAt: Date;
  hash: string;
};

export type ParsedFeed = {
  title: string | null;
  siteUrl: string | null;
  items: ParsedFeedItem[];
  skipped: number;
};

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  trimValues: true,
  cdataPropName: "#cdata",
  processEntities: true,
  parseTagValue: false,
});

function asArray(value: unknown): unknown[] {
  if (value === undefined || value === null) return [];
  return Array.isArray(value) ? value : [value];
}

function firstRecord(value: unknown): XmlRecord | null {
  const candidate = Array.isArray(value) ? value[0] : value;
  return candidate && typeof candidate === "object" ? (candidate as XmlRecord) : null;
}

function textOf(value: unknown): string {
  if (typeof value === "string") return value;
  if (typeof value === "number") return String(value);

  if (Array.isArray(value)) {
    return value.map(textOf).filter(Boolean).join(" ");
  }

  if (value && typeof value === "object") {
    const record = value as XmlRecord;
    const direct = record["#text"] ?? record["#cdata"] ?? record.__cdata;
    if (direct !== undefined) return textOf(direct);
    if (record["@_href"] !== undefined) return String(record["@_href"]);
    if (record["@_url"] !== undefined) return String(record["@_url"]);
  }

  return "";
}

function cleanText(value: string) {
  return decodeEntities(value).replace(/\s+/g, " ").trim();
}

function htmlToParagraphs(html: string) {
  const withBreaks = html
    .replace(/<\s*br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|h[1-6]|li|blockquote|section|article|figure)>/gi, "\n\n")
    .replace(/<li[^>]*>/gi, "• ")
    .replace(/<[^>]+>/g, " ")
    .replace(/[ \t]+/g, " ");

  return decodeEntities(withBreaks)
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function extractLink(item: XmlRecord): string {
  for (const candidate of asArray(item.link)) {
    if (typeof candidate === "string" && /^https?:\/\//i.test(candidate.trim())) {
      return candidate.trim();
    }

    if (candidate && typeof candidate === "object") {
      const record = candidate as XmlRecord;
      const href = record["@_href"];
      if (typeof href === "string" && /^https?:\/\//i.test(href.trim())) {
        return href.trim();
      }
      const text = textOf(record);
      if (/^https?:\/\//i.test(text.trim())) return text.trim();
    }
  }

  for (const fallback of [item.guid, item.id]) {
    const text = textOf(fallback).trim();
    if (/^https?:\/\//i.test(text)) return text;
  }

  return "";
}

function extractAuthor(item: XmlRecord): string | null {
  const candidates = [item.author, item["dc:creator"], item.creator];
  for (const candidate of candidates) {
    const record = firstRecord(candidate);
    const text = record ? textOf(record.name ?? record["#text"]) : textOf(candidate);
    const cleaned = cleanText(text);
    if (cleaned) return truncate(cleaned, 80);
  }
  return null;
}

function extractDate(item: XmlRecord): Date {
  const candidates = [
    item.pubDate,
    item.published,
    item.updated,
    item["dc:date"],
    item.date,
    item.created,
  ];

  for (const candidate of candidates) {
    const text = textOf(candidate).trim();
    if (!text) continue;
    const parsed = new Date(text);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }

  return new Date();
}

function extractImage(item: XmlRecord): string | null {
  for (const enclosure of asArray(item.enclosure)) {
    const record = firstRecord(enclosure);
    if (!record) continue;
    const url = record["@_url"];
    const type = String(record["@_type"] ?? "");
    if (typeof url === "string" && /^https?:\/\//i.test(url)) {
      if (type.startsWith("image/") || /\.(jpe?g|png|webp|gif|avif)(\?|$)/i.test(url)) {
        return url;
      }
    }
  }

  for (const key of ["media:content", "media:thumbnail", "itunes:image"]) {
    for (const media of asArray(item[key])) {
      const record = firstRecord(media);
      const url = record?.["@_url"] ?? record?.["@_href"];
      if (typeof url === "string" && /^https?:\/\//i.test(url)) return url;
    }
  }

  const html = textOf(item["content:encoded"]) || textOf(item.description) || textOf(item.summary);
  const match = html.match(/<img[^>]+src=["']([^"']+)["']/i);
  if (match && /^https?:\/\//i.test(match[1])) return match[1];

  return null;
}

function extractSiteUrl(node: XmlRecord | null): string | null {
  if (!node) return null;

  for (const candidate of asArray(node.link)) {
    if (typeof candidate === "string" && /^https?:\/\//i.test(candidate.trim())) {
      return candidate.trim();
    }
    const record = firstRecord(candidate);
    if (!record) continue;
    const href = record["@_href"];
    const rel = record["@_rel"];
    if (typeof href === "string" && (!rel || rel === "alternate")) return href;
  }

  return null;
}

function normalizeLink(link: string) {
  try {
    const url = new URL(link);
    url.hash = "";
    for (const key of [
      "utm_source",
      "utm_medium",
      "utm_campaign",
      "utm_term",
      "utm_content",
      "fbclid",
      "gclid",
      "mc_cid",
      "mc_eid",
    ]) {
      url.searchParams.delete(key);
    }
    return url.toString();
  } catch {
    return link;
  }
}

export function parseFeed(xml: string): ParsedFeed {
  const probe = xml.slice(0, 5000).toLowerCase();
  if (!probe.includes("<rss") && !probe.includes("<feed") && !probe.includes("<rdf")) {
    throw new Error("That URL did not return an RSS or Atom feed");
  }

  const document = parser.parse(xml) as XmlRecord;
  const rss = firstRecord(document.rss);
  const rdf = firstRecord(document["rdf:RDF"]);
  const atom = firstRecord(document.feed);

  const channel = firstRecord(rss?.channel) ?? firstRecord(rdf?.channel) ?? null;
  const rawItems = rss
    ? channel?.item
    : rdf
      ? rdf.item
      : atom
        ? atom.entry
        : undefined;

  const items = asArray(rawItems).filter((item): item is XmlRecord => {
    return Boolean(item) && typeof item === "object";
  });

  const feedTitle = cleanText(
    textOf(channel?.title) || textOf(atom?.title) || "",
  );
  const siteUrl = extractSiteUrl(channel ?? atom);
  const seen = new Set<string>();
  const parsed: ParsedFeedItem[] = [];
  let skipped = 0;

  for (const item of items) {
    const title = cleanText(textOf(item.title));
    const link = extractLink(item);

    if (!title || !link) {
      skipped += 1;
      continue;
    }

    const rawContent =
      textOf(item["content:encoded"]) ||
      textOf(item.content) ||
      textOf(item.description) ||
      textOf(item.summary) ||
      textOf(item["media:description"]);
    const rawSummary =
      textOf(item.description) || textOf(item.summary) || rawContent;

    const content = truncate(htmlToParagraphs(rawContent), 30_000);
    const summary =
      truncate(cleanText(htmlToParagraphs(rawSummary)) || cleanText(content), 600) ||
      "No preview available for this story.";

    const publishedAt = extractDate(item);
    const normalizedLink = normalizeLink(link);
    const hash = createHash("sha1")
      .update(normalizedLink || `${title}|${publishedAt.toISOString()}`)
      .digest("hex");

    if (seen.has(hash)) {
      skipped += 1;
      continue;
    }
    seen.add(hash);

    parsed.push({
      title: truncate(title, 320),
      summary,
      content: content || summary,
      link,
      author: extractAuthor(item),
      imageUrl: extractImage(item),
      publishedAt,
      hash,
    });
  }

  return {
    title: feedTitle || null,
    siteUrl,
    items: parsed.sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime()),
    skipped,
  };
}

export async function fetchFeed(url: string): Promise<ParsedFeed> {
  const response = await fetch(url, {
    cache: "no-store",
    redirect: "follow",
    signal: AbortSignal.timeout(20_000),
    headers: {
      accept: "application/rss+xml, application/atom+xml, application/xml, text/xml, */*",
      "user-agent": "NewsroomBot/1.0 (+aggregated RSS reader)",
    },
  });

  if (!response.ok) {
    throw new Error(`The feed responded with HTTP ${response.status}`);
  }

  const xml = await response.text();
  if (xml.trim().length < 40) {
    throw new Error("The feed response was empty");
  }

  const parsed = parseFeed(xml);
  if (parsed.items.length === 0) {
    throw new Error("No readable stories were found in this feed");
  }

  return parsed;
}
