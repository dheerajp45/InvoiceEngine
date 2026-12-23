# Fix kit

Nothing here has been applied to the site.

| File | Where it goes | Ready? |
|---|---|---|
| 01-organization-schema.jsonld + 02-software-schema.jsonld | Replace the homepage graph built by `getHomeJsonLd` in `lib/seo.ts`. Use both, and do not add them beside the current one. Keep the FAQ block. | Optional; no search result benefit is promised |
| 04-titles-and-descriptions.csv | Page metadata for two template pages | Yes |
| 05-copy-and-offsite.md | Pages and profiles named in the file | Yes |

There is no 03 file: robots.txt and llms.txt need no change.

## Checks after applying

- Run `npx tsc --noEmit` and `npx eslint .`
- Open the site at 320px and 360px wide: there should be no sideways scrolling.
- Paste the homepage into https://validator.schema.org/

## TO CONFIRM (left out because the facts are unknown)

- A public support or privacy email address
- Any social or directory profiles belonging to the product itself
- Founding date, legal name and address
- Genuine user reviews or ratings (none exist, so none are marked up)
- LinkedIn headline and project entry (LinkedIn blocks automated reading)
