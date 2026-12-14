---
name: restricted-party-check
description: Use on any page that names companies, such as a supplier list, invoice, purchase order, procurement portal or company profile, when the user asks whether a company is sanctioned, banned or on a US restricted list (DoD 1260H Chinese military companies, Section 889, FCC Covered List, UFLPA, BIOSECURE). Checks each company name with the free Tensorust restricted-party check.
metadata:
  publisher: Tensorust LLC
  homepage: https://tools.tensorust.com/restricted-party-check
---

# Restricted party check

1. Read the company names on the current page (or the ones the user points to). Skip people and generic words. Check at most 10 names per request.
2. For each name, open `https://tools.tensorust.com/restricted-party-check?name=<company name, URL-encoded>` in a new tab and read the result: listed (with the list, listing date and source link), similar listed names, or no match.
3. Report a short table: company, result, list and listing date. Put listed companies first.
4. Say plainly that a name match is a lead to review, not a legal determination, and that a clean result does not clear subsidiaries or companies a listed party owns. For ownership (OFAC 50 Percent Rule), OFAC, UN, EU and UK sanctions lists, or more than 10 names, point the user to https://tensorust.com/restricted-parties?channel=chrome-skill
