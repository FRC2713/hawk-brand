# Brand updates

These updates are separate from the original document text in BRAND.md.

## December 24, 2026: New source document

The guide now follows "Red Hawk Robotics 2713 - Brand Reference" (in progress, December 2026). It is a different file from the September 2026 "Brand Quick Reference" this repository used before, not a new revision of it. The September snapshot is retired and remains in git history.

- **Breaking token change:** the color key `light-teal` is now `clear-sky`, so `--hawk-light-teal` is now `--hawk-clear-sky` (#5FC7BA to #35B7EA). There is no alias. Apps that use the old name must be edited when they update.
- **Display text:** Barlow Condensed now starts at 36 pt (was 20 pt), for slides and print only, never in Docs.
- **SF Sports Night:** the source now limits it to hand-designed Canva pieces: "Never web, apps or Google files. Default: Barlow." The user confirmed this on December 24, 2026. This narrows the December 7 entry below, which allowed it for any collateral built outside Google Workspace.
- Charcoal SVGs are added for all five artwork files, as listed in the source's §8.

## December 7, 2026: Switch headings back to Barlow

The user requested switching headings and titles off SF Sports Night and back to Barlow, citing lower readability for default headings and the fact that SF Sports Night is not available in Google Docs.

Use Barlow for titles and headings in the brand site and Hawk apps: Bold for cover titles, Bold Italic uppercase for major section headings, and SemiBold for subsections and table headers. Use Barlow Condensed Bold Italic uppercase for large display statements. Open Sans remains the body face, and Roboto Mono remains for numeric figures.

This supersedes the December 6, 2026 SF Sports Night heading override below. SF Sports Night remains optional only for portfolios and design-forward collateral built outside Google Workspace, as noted in BRAND.md.

## December 6, 2026: SF Sports Night (superseded)

The user requested: "add SF Sports Night for major headings and titles". The brand site and tokens used it for titles and major headings until the December 7 decision above.

The font file came from the user's QRScout project. It stays in assets/fonts for that Canva use, but tokens.css no longer loads it. It retains its original copyright and author terms; it is not covered by the bundled Google Fonts licenses.

## Compilation notes

- The earlier #1C1C1C and #9A989A discrepancies are settled by the source, which now uses Charcoal #333333 for the status chiclet and Cool Grey 7 #A3A19E for the FIRST lockup divider.
- Unknown production specifications remain null. Pantone 298 C for Clear Sky remains unverified.
- The Clear Sky CMYK (77 · 22 · 0 · 8) equals a plain conversion of its HEX code, while §3 of the source says not to convert a value from the HEX code. The value is kept as the source gives it, and the question is in Open items.
- All five retrieved grey SVGs use #A3A19E, and all five charcoal SVGs use #333333. Original assets are preserved and hashed.
- The source's §8 also lists PNG versions of the logos and a cobrand-first-lockup file. Neither is included here. Third-party marks are linked rather than republished.
- The template list comes from §11 of the source. Internal template URLs are omitted from this public repository.
- The source removed its Owners & Open Items section. BRAND.md keeps it as §14, marked as a repository section, with a status column.
- The source sets section headings in all caps. BRAND.md keeps title case, and drops inline bold in tables and list text as before.
- The source's official-mark guidance is dated May 8, 2020. Consult the linked official guidelines for current terms.
- Web sizes, focus behavior, responsive tables, the styled callout rail and status chiclet examples, and agent instructions are implementation additions. They do not rewrite the source policy.
