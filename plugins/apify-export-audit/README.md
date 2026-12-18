# Audit an Apify export offline

Compare advertised salary bands, trace shared product images to every SKU or rank Reels by interactions per 1,000 plays. Everything runs locally with Node 20+ and the JSON exports you already have. No SDK, account or model call is required for the command line.

## Install only this plugin

```text
/plugin marketplace add Mattbusel/tensorust-skills
/plugin install apify-export-audit@tensorust-skills
```

In Codex, add the [repository marketplace](https://github.com/Mattbusel/tensorust-skills) and select **apify-export-audit**. Try “Check jobs.json against a $90,000 annual floor. Give me counts only and put uncertain pay periods in a separate group.”

## Run from this folder

```sh
node --test test/audit.test.mjs
node skills/check-apify-export/scripts/audit.mjs salary jobs.json --limit 90000 --summary
node skills/check-apify-export/scripts/audit.mjs catalog variants.json --files images.json --limit 800 --csv
node skills/check-apify-export/scripts/audit.mjs reels posts.json --limit 1000 --files clips.json
```

Each input is a JSON array. The command reads a maximum of 10 MB and 20,000 records per file. Results go to standard output. Use `--summary` to exclude row details and `--csv` to stream a table. Check the [required fields and exclusions](skills/check-apify-export/SKILL.md) before comparing totals.

| Try in your browser | Optional fresh data |
| --- | --- |
| [Salary floor checker](https://mattbusel.github.io/salary-range-checker/) | [LinkedIn Jobs](https://apify.com/tensorust/linkedin-jobs-scraper?utm_source=agent_plugin&utm_medium=readme&utm_campaign=salary_audit) |
| [SKU image checker](https://mattbusel.github.io/shopify-image-checker/) | [Shopify Products](https://apify.com/tensorust/shopify-products-scraper?utm_source=agent_plugin&utm_medium=readme&utm_campaign=catalog_audit) and [Bulk File Downloader](https://apify.com/tensorust/bulk-file-downloader?utm_source=agent_plugin&utm_medium=readme&utm_campaign=catalog_audit) |
| [Reels calculator](https://mattbusel.github.io/reels-engagement-calculator/) | [Instagram Posts](https://apify.com/tensorust/instagram-posts-scraper?utm_source=agent_plugin&utm_medium=readme&utm_campaign=reels_audit) and [Media Downloader](https://apify.com/tensorust/instagram-media-downloader?utm_source=agent_plugin&utm_medium=readme&utm_campaign=reels_audit) |

Tensorust earns from the optional paid Actors. Check pricing before running. [n8n workflows](https://github.com/Mattbusel/n8n-nodes-tensorust#apify-workflows-for-n8n) include offline examples and a disabled collection step.
