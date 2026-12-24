# Working in hawk-brand

Before changing brand content, read BRAND.md and sources/brand-reference.md. BRAND.md is the team's single source of truth for the brand. Change its wording only when the user asks. The Google Doc it started from is history, so don't overwrite BRAND.md from it. Record user-requested changes in brand/updates.md, with dates. Keep compilation decisions and app implementation advice separate. Preserve unresolved values and owner placeholders.

For Hawk app UI work, start with agents/hawk-apps.md. For exact colors, use brand/tokens.json. For artwork, use originals indexed in assets/manifest.json. Treat supplied logo geometry and fills as immutable.

BRAND.md holds the current rules. brand/updates.md records when and why they changed. brand/tokens.json owns structured values. scripts/build.mjs renders both into the static site and agent downloads. After a change, run npm run build and npm run check. Commit generated brand/tokens.css when tokens change. dist is a build artifact.

When bringing in files from Drive, record the source revision and retrieval date in sources/provenance.json, preserve a text-and-table snapshot, and update asset hashes. Google Drive and template links may be published. Use plain folder links and `/preview` file links, without account or sharing details. Previews have no File menu, so people start new files from the shared drive instead of copying a template into their own. Leave access to the file's own Google sharing settings. Resolve a discrepancy only with explicit source evidence; otherwise record it in the compilation notes in brand/updates.md.
