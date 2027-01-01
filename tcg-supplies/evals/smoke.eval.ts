import { defineEval, includes } from "@grok/agent-sdk/evals";

export default defineEval({
  tags: ["smoke"],
  description:
    "A deal scan searches listings, fetches a candidate, and reports magnet requirements.",
  async test(t) {
    await t.send(
      "Find the best current deals on acrylic Pokemon ETB cases with magnetic lids and at least 6 magnets.",
      {
        stubs: {
          search_listings: {
            output: {
              query: "acrylic Pokemon ETB case magnetic lid 6 magnets wholesale",
              ok: true,
              resultCount: 2,
              results: [
                {
                  title: "Acrylic Magnetic Case for ETB",
                  url: "https://example.com/etb-six-magnet",
                  snippet: "Magnetic lid with 6 magnets, 5 mm acrylic, $6.65",
                },
                {
                  title: "Clear ETB sleeve",
                  url: "https://example.com/etb-sleeve",
                  snippet: "Soft plastic sleeve, no magnets",
                },
              ],
            },
          },
          fetch_listing: {
            output: {
              url: "https://example.com/etb-six-magnet",
              finalUrl: "https://example.com/etb-six-magnet",
              ok: true,
              status: 200,
              title: "Acrylic Magnetic Case for ETB",
              prices: ["$6.65"],
              magnetMentions: ["Magnetic lid, 6 magnets"],
              excerpt:
                "Acrylic ETB case. Magnetic lid, 6 magnets. Inside 19 x 9 x 16.8 cm. 5 mm acrylic. MOQ 18.",
            },
          },
        },
      },
    );

    t.succeeded();
    t.calledTool("search_listings");
    t.calledTool("fetch_listing");
    t.check(t.reply, includes(/6 magnet/i));
    t.check(t.reply, includes(/\$6\.65|6\.65/));
  },
});
