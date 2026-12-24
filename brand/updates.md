# Brand updates

These updates are separate from the original document text in BRAND.md.

## December 24, 2026: New source document

The guide now follows "Red Hawk Robotics 2713 - Brand Reference" (in progress, December 2026). It is a different file from the September 2026 "Brand Quick Reference" this repository used before, not a new revision of it. The September snapshot is retired and remains in git history.

- **Breaking token change:** the color key `light-teal` is now `clear-sky`, so `--hawk-light-teal` is now `--hawk-clear-sky` (#5FC7BA to #35B7EA). There is no alias, because no app uses these tokens yet.
- **Display text:** Barlow Condensed now starts at 36 pt (was 20 pt), for slides and print only, never in Docs.
- **SF Sports Night:** the source now limits it to hand-designed Canva pieces: "Never web, apps or Google files. Default: Barlow." The user confirmed this on December 24, 2026. This narrows the December 7 entry below, which allowed it for any collateral built outside Google Workspace. One exception, approved by the user the same day: the brand site's typography table shows the font's own name in it. The font's license is now included as `assets/fonts/sf-sports-night-LICENSE.pdf`.
- **Minimum sizes:** the user confirmed on December 24, 2026 that the general minimums stay at 0.25 in and 24 px cap height, and 1.9 in and 180 px wide for the stacked lockup. A same-day source edit had scaled them all down while resizing the template footer mark. The user asked for a footer-only exception instead: the 2713 mark in the template footer bar can be 0.15 in tall. The source document §9 was corrected to match the same day.
- Charcoal SVGs are added for all five artwork files, as listed in the source's §8.
- **Callout rails (§7):** a stray "44" at the end of the source text is removed, as the user asked on December 24, 2026.
- **z_OLD folder:** the folder of retired logo files was deleted from Drive, so the user asked on December 24, 2026 to drop the §8 sentence about it here. The source document still has it.

### Page layout, same day

These change how the site presents the guide. BRAND.md keeps the source's own tables.

- **Logos (§8):** one card per mark with its picture, description, file name and downloads. The source's separate file table is folded into the cards. The planned Wing R + 2713 mark has a status chiclet.
- **Fonts (§6):** the source's two font tables, by family and by role, are shown as one table organized by use. Univers is covered by the callout above it.
- **Restored from the source:** bullets and bold lead-ins, colored contrast samples (§4), textures beside their descriptions (§5), type samples (§6), pattern examples (§7), the clear space diagram (§9) and the colored bars on callouts.
- **Differences from the source:** the angled header example is redrawn with a true 10° cut and Barlow text, because the source picture is cut at about 3°. The figures sample uses Charcoal instead of #1C1C1C, which is not in the palette.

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
- The Clear Sky CMYK (77 · 22 · 0 · 8) equals a plain conversion of its HEX code, while §3 of the source says not to convert a value from the HEX code. The value is kept as the source gives it, and where it came from is still unconfirmed.
- All five retrieved grey SVGs use #A3A19E, and all five charcoal SVGs use #333333. Original assets are preserved and hashed.
- The source's §8 also lists PNG versions of the logos and a cobrand-first-lockup file. The PNG logos are not included here. The site shows the co-brand lockup as a reference image only, with no download, as the user asked on December 24, 2026. It is not a reusable asset and is not in the manifest. Other third-party marks are linked rather than republished.
- The template list comes from §11 of the source. Its template links are included, along with the Drive folder links from the rest of the source. They open only for people the files are shared with. Template links open as previews without a File menu, and §11 points people to the shared drive, so new files are less likely to end up in a personal Drive. The user asked on December 24, 2026 to drop the earlier rule against publishing them, and to make this guide the single source of truth for the brand.
- The source removed its Owners & Open Items section, and BRAND.md no longer has it either. The user asked on December 24, 2026 to remove the remaining items and the section.
- The source sets section headings in all caps. BRAND.md keeps title case, and drops inline bold in tables and list text as before.
- The source's official-mark guidance is dated May 8, 2020. Consult the linked official guidelines for current terms.
- Web sizes, focus behavior, responsive tables, the styled callout rail and status chiclet examples, and agent instructions are implementation additions. They do not rewrite the source policy.
