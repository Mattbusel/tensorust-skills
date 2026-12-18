# Tensorust agent skills

Use an existing JSON export for free or collect fresh data through Apify. Live collection requires an Apify account and can incur per-result fees. Tensorust publishes the five Actors linked below and earns revenue from their use.

## Market research with Apify

Try a local check first. Paste JSON or start with a sample, adjust the threshold and download the results as CSV. [Salary ranges](https://mattbusel.github.io/salary-range-checker/) · [Shopify images](https://mattbusel.github.io/shopify-image-checker/) · [Reels engagement](https://mattbusel.github.io/reels-engagement-calculator/)

| Task | Input and result | Start in Apify |
|---|---|---|
| [Check product photos by SKU](https://github.com/Mattbusel/tensorust-skills/blob/main/skills/apify-catalog-image-preflight/SKILL.md) | Reconcile variant images, reject thumbnails and group identical files before import | [Shopify variants](https://apify.com/tensorust/shopify-products-scraper) · [Image ZIP](https://apify.com/tensorust/bulk-file-downloader) |
| [Benchmark Reels and archive approved clips](https://github.com/Mattbusel/tensorust-skills/blob/main/skills/apify-reels-creative-audit/SKILL.md) | Compare interactions per 1,000 plays and flag clips outside the requested aspect ratio | [Post metrics](https://apify.com/tensorust/instagram-posts-scraper) · [Creative archive](https://apify.com/tensorust/instagram-media-downloader) |
| [Audit salary bands](https://github.com/Mattbusel/tensorust-skills/blob/main/skills/apify-salary-band-audit/SKILL.md) | Separate postings that start at your floor from those that only reach it | [LinkedIn jobs](https://apify.com/tensorust/linkedin-jobs-scraper) |

Prefer n8n? [Download the five manual workflows](https://github.com/Mattbusel/n8n-nodes-tensorust#apify-workflows-for-n8n). The first run works offline. Each workflow has a disabled Apify step for live data and a separate result table you can filter.

Install just the skill you need. Substitute the desired skill name from the table links.

```sh
npx skills add Mattbusel/tensorust-skills --skill apify-catalog-image-preflight
```

Try “Check these catalog rows against an 800 px minimum short side. Return a replacement list by SKU and keep duplicate placements.” The skill starts with existing data and checks budget before a paid run.

## Public records and engineering

The [Tensorust Ontology MCP server](https://shop.tensorust.com/api/mcp) supports public-records lookups. Its free previews require no key.

| Skill | What it does |
|---|---|
| [counterparty-screen](https://github.com/Mattbusel/tensorust-skills/blob/main/skills/counterparty-screen/SKILL.md) | Who owns and controls a US company or home, and whether a vendor or purchase line hits DoD 1260H, Section 889, FCC Covered List, UFLPA or BIOSECURE |
| [bdc-mark-crosscheck](https://github.com/Mattbusel/tensorust-skills/blob/main/skills/bdc-mark-crosscheck/SKILL.md) | What every BDC lender marks a private first-lien loan at, from SEC filings, and where lenders disagree |
| [idr-offer](https://github.com/Mattbusel/tensorust-skills/blob/main/skills/idr-offer/SKILL.md) | No Surprises Act IDR offer bands and arbitrator loss rates from the CMS public use file |
| [llm-api-cost](https://github.com/Mattbusel/tensorust-skills/blob/main/skills/llm-api-cost/SKILL.md) | Dated, source-cited LLM API prices and the cost of a request |

## Install

Claude Code:

```
/plugin marketplace add Mattbusel/tensorust-skills
/plugin install tensorust@tensorust-skills
```

The repo also has an [Agent Plugins](https://agent-plugins.org) manifest (`plugin.json`) for GitHub Copilot. Any other MCP client can use the server in [mcp.json](https://github.com/Mattbusel/tensorust-skills/blob/main/mcp.json): `https://shop.tensorust.com/api/mcp` (streamable HTTP).

## Example

Ask the agent:

```
Screen Hikvision before we buy cameras for a federally funded lab.
```

The counterparty-screen skill calls the MCP tools (`lookup_organization`, `exposure_screen_purchases`) and reports the lists Hikvision is on (1260H, Section 889, FCC Covered List) and what that means for the purchase.

## Docs and license

- Skill files: [skills/](https://github.com/Mattbusel/tensorust-skills/tree/main/skills)
- Full records from the Ontology API require a Tensorust key: https://shop.tensorust.com/offers/enterprise-api
- MIT license: [LICENSE](https://github.com/Mattbusel/tensorust-skills/blob/main/LICENSE)
