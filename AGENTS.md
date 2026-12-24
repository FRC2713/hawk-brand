# Working in hawk-brand

Before changing brand content, read BRAND.md and sources/brand-reference.md. Preserve the source wording in BRAND.md. Record user-requested changes in brand/updates.md, with dates. Keep compilation decisions and app implementation advice separate. Preserve unresolved values and owner placeholders.

For Hawk app UI work, start with agents/hawk-apps.md. For exact colors, use brand/tokens.json. For artwork, use originals indexed in assets/manifest.json. Treat supplied logo geometry and fills as immutable.

BRAND.md preserves source wording. brand/updates.md records current overrides. brand/tokens.json owns structured values. scripts/build.mjs renders both into the static site and agent downloads. After a change, run npm run build and npm run check. Commit generated brand/tokens.css when tokens change. dist is a build artifact.

When updating from Drive, record the source revision and retrieval date in sources/provenance.json, preserve a text-and-table snapshot, and update asset hashes. Keep internal Drive and template links out of all published files. Resolve a discrepancy only with explicit source evidence; otherwise record it in the compilation notes in brand/updates.md.
