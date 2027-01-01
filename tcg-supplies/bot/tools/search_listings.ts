import { prompt } from "@grok/agent-sdk";
import { defineTool } from "@grok/agent-sdk/tools";
import { z } from "zod";
import { isAdUrl, stripTags, unwrapDuckDuckGoUrl } from "../lib/html.js";

const DEFAULT_QUERY =
  "acrylic Pokemon ETB case magnetic lid 6 magnets wholesale";

type SearchHit = {
  title: string;
  url: string;
  snippet: string;
};

export default defineTool({
  description: prompt`
    Search the web for acrylic Pokemon ETB case listings.
    Use this before ranking deals. Then fetch each candidate URL.
  `,
  effect: "read",
  inputSchema: z.object({
    query: z.string().min(3).optional(),
    limit: z.number().int().min(1).max(10).optional(),
  }),
  async execute({ query, limit }) {
    const q = query?.trim() || DEFAULT_QUERY;
    const max = limit ?? 8;
    const response = await fetch(
      `https://html.duckduckgo.com/html/?q=${encodeURIComponent(q)}`,
      {
        headers: {
          "user-agent":
            "Mozilla/5.0 (compatible; TCG-Supplies-Deal-Scout/1.0)",
          accept: "text/html",
        },
      },
    );

    if (!response.ok) {
      return {
        query: q,
        ok: false,
        error: `Search failed with HTTP ${response.status}`,
        results: [] as SearchHit[],
      };
    }

    const html = await response.text();
    const results: SearchHit[] = [];
    const blocks = html.split(/<div class="result /i).slice(1);

    for (const block of blocks) {
      const link = block.match(
        /<a[^>]*class="[^"]*result__a[^"]*"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i,
      );
      if (!link) continue;
      const url = unwrapDuckDuckGoUrl(link[1] ?? "");
      if (!url.startsWith("http") || isAdUrl(url)) continue;
      const snippet = block.match(
        /class="[^"]*result__snippet[^"]*"[^>]*>([\s\S]*?)<\/a>/i,
      );
      results.push({
        title: stripTags(link[2] ?? ""),
        url,
        snippet: stripTags(snippet?.[1] ?? ""),
      });
      if (results.length >= max) break;
    }

    return {
      query: q,
      ok: true,
      resultCount: results.length,
      results,
    };
  },
});
