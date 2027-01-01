import { prompt } from "@grok/agent-sdk";
import { defineTool } from "@grok/agent-sdk/tools";
import { z } from "zod";
import {
  extractMagnetMentions,
  extractPrices,
  extractScriptSrcs,
  extractTitle,
  stripTags,
  unwrapDocumentWrite,
} from "../lib/html.js";

const HEADERS = {
  "user-agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  accept: "text/html,application/xhtml+xml,application/javascript",
};

async function readPage(url: string): Promise<{
  ok: boolean;
  status: number;
  finalUrl: string;
  html: string;
  renderedFromScript: boolean;
}> {
  const response = await fetch(url, {
    headers: HEADERS,
    redirect: "follow",
  });
  let html = await response.text();
  let renderedFromScript = false;
  const text = stripTags(html);

  if (text.length < 400) {
    const scripts = extractScriptSrcs(html, response.url).filter((src) =>
      /body\.js|content|product/i.test(src),
    );
    for (const src of scripts.slice(0, 3)) {
      const scriptRes = await fetch(src, {
        headers: { ...HEADERS, referer: response.url },
      });
      if (!scriptRes.ok) continue;
      const script = unwrapDocumentWrite(await scriptRes.text());
      if (stripTags(script).length > text.length) {
        html = `${html}\n${script}`;
        renderedFromScript = true;
      }
    }
  }

  return {
    ok: response.ok,
    status: response.status,
    finalUrl: response.url,
    html,
    renderedFromScript,
  };
}

export default defineTool({
  description: prompt`
    Fetch one product or supplier page and extract title, prices,
    magnet mentions, and a text excerpt. Call this before ranking a deal.
  `,
  effect: "read",
  inputSchema: z.object({
    url: z.string().url(),
  }),
  async execute({ url }) {
    const page = await readPage(url);
    const text = stripTags(page.html).slice(0, 8000);

    return {
      url,
      finalUrl: page.finalUrl,
      ok: page.ok,
      status: page.status,
      renderedFromScript: page.renderedFromScript,
      title: extractTitle(page.html),
      prices: extractPrices(text),
      magnetMentions: extractMagnetMentions(text),
      excerpt: text.slice(0, 2200),
      thinPage: text.length < 400,
    };
  },
});
