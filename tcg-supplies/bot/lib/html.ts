export function decodeHtml(value: string): string {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#x2F;/gi, "/")
    .replace(/&nbsp;/gi, " ")
    .replace(/&eacute;/gi, "e")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) =>
      String.fromCharCode(Number.parseInt(hex, 16)),
    )
    .replace(/&#(\d+);/g, (_, dec: string) =>
      String.fromCharCode(Number.parseInt(dec, 10)),
    );
}

export function stripTags(html: string): string {
  return decodeHtml(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim(),
  );
}

export function extractTitle(html: string): string {
  const match = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return match ? stripTags(match[1]) : "";
}

export function extractPrices(text: string): string[] {
  const matches = text.match(
    /(?:US\s*)?\$\s?\d+(?:\.\d{2})?|(?:CAD|USD|EUR|GBP)\s?\d+(?:\.\d{2})?|\d+(?:\.\d{2})?\s?(?:CAD|USD)/gi,
  );
  return [...new Set(matches ?? [])].slice(0, 12);
}

export function extractMagnetMentions(text: string): string[] {
  const matches = text.match(
    /[^.]{0,80}(?:magnet(?:s|ic)?|N5[0-2])[^.]{0,80}/gi,
  );
  return [...new Set((matches ?? []).map((item) => item.trim()))].slice(0, 8);
}

export function unwrapDuckDuckGoUrl(href: string): string {
  try {
    const url = new URL(href, "https://duckduckgo.com");
    const redirected = url.searchParams.get("uddg");
    return redirected ? decodeURIComponent(redirected) : url.toString();
  } catch {
    return href;
  }
}

export function isAdUrl(url: string): boolean {
  return (
    url.includes("duckduckgo.com/y.js") ||
    url.includes("bing.com/aclick") ||
    url.includes("/aclk?")
  );
}

export function unescapeJsString(value: string): string {
  return value
    .replace(/\\u([0-9a-fA-F]{4})/g, (_, hex: string) =>
      String.fromCharCode(Number.parseInt(hex, 16)),
    )
    .replace(/\\n/g, "\n")
    .replace(/\\r/g, "")
    .replace(/\\t/g, "\t")
    .replace(/\\'/g, "'")
    .replace(/\\"/g, '"')
    .replace(/\\\\/g, "\\");
}

export function unwrapDocumentWrite(script: string): string {
  const match = script.match(/document\.write\((['"])([\s\S]*)\1\)\s*;?\s*$/);
  if (!match) return script;
  return unescapeJsString(match[2] ?? "");
}

export function extractScriptSrcs(html: string, pageUrl: string): string[] {
  const srcs: string[] = [];
  for (const match of html.matchAll(/<script[^>]+src=["']([^"']+)["']/gi)) {
    try {
      srcs.push(new URL(match[1] ?? "", pageUrl).toString());
    } catch {
      // Skip malformed script URLs.
    }
  }
  return srcs;
}
