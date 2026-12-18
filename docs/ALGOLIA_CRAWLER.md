# Algolia crawler

Search uses the `titon` index, which is filled by the Algolia crawler. Its config lives in the
[Algolia dashboard](https://dashboard.algolia.com/crawler), and depends on the URLs and HTML of this
site, so update both together. Records are converted to search results in `web/src/lib/algolia.ts`.

Replace `actions` in the crawler's config with the following, and keep the other settings:

```js
actions: [
  {
    indexName: "titon",
    // Leaves out landing pages, changelogs, and blog tags
    pathsToMatch: [
      "https://titon.dev/*/docs",
      "https://titon.dev/*/docs/**",
      "https://titon.dev/*/api",
      "https://titon.dev/*/api/**",
      "https://titon.dev/blog/!(tags|rss.xml)",
    ],
    recordExtractor: ({ $, url, helpers }) => {
      const [product, section] = url.pathname.split("/").filter(Boolean);
      const isBlog = product === "blog";

      // Headings have a button to copy their link
      $("article button").remove();

      return helpers.docsearch({
        recordProps: {
          lvl0: {
            selectors: "",
            defaultValue: isBlog ? "Blog" : `${product} ${section}`,
          },
          lvl1: "article h1",
          lvl2: "article h2",
          lvl3: "article h3",
          lvl4: "article h4",
          lvl5: "article h5",
          lvl6: "article h6",
          content: "article p, article li, article td",
          // Docs first, then the API reference, then the blog
          pageRank: isBlog ? "0" : section === "api" ? "10" : "20",
        },
        indexHeadings: true,
        aggregateContent: true,
        recordVersion: "v3",
      });
    },
  },
],
```
