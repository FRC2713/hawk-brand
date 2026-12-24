# hawk-brand

The shared brand reference for Red Hawk Robotics, Team 2713 in Melrose, Massachusetts.

**[Browse the brand guide](https://frc2713.github.io/hawk-brand/)** · [Read the full guide](BRAND.md) · [Start here, agents](agents/hawk-apps.md)

The static site explains the visual system and offers original logos, textures, fonts, color tokens, and accessible examples. BRAND.md is the team's single source of truth for the brand. It started from the team's Google Doc, Brand Reference (in progress, December 2026), retrieved December 24, 2026. Dated changes and compilation notes are recorded separately in brand/updates.md. Source wording, compilation decisions, unknowns, and asset provenance are retained in the repository. Google Drive and template links are included and open only for people those files are shared with.

## Use in a Hawk app

Point your agent to [agents/hawk-apps.md](agents/hawk-apps.md). Copy its suggested AGENTS.md pointer into the app. Consume exact values from [brand/tokens.json](brand/tokens.json) or [brand/tokens.css](brand/tokens.css), choose original assets from [assets/manifest.json](assets/manifest.json), and record the consumed commit SHA in the app. No changes to other repositories are required by this initial setup.

## Develop

Use Node 22 or later and Python 3 for the preview server.

```sh
npm ci
npm run build
npm run check
npm run dev
```

Open http://localhost:4321. The build emits a portable static `dist/` directory using relative URLs, so it works at the GitHub Pages project path. Content and navigation render at build time. JavaScript adds search and active navigation; all guide content and downloads remain available without it.

## Maintain

Preserve the document wording in BRAND.md. Record new approved changes in brand/updates.md, structured rules in brand/tokens.json, and presentation in site/. Run the build after token edits and commit the generated brand/tokens.css. The source snapshot is an archival reference rather than a second editing target. Update it and sources/provenance.json when importing a newer approved source. Record original asset hashes and source IDs in assets/manifest.json.

The Pages workflow builds and checks pull requests. Pushes to main and manual dispatches deploy the checked static artifact through GitHub Actions. Repository Pages must use the GitHub Actions source. The workflow uses the standard Pages environment and requires no custom secret.

## Ownership

Team marks and artwork remain the property of Red Hawk Robotics and their respective owners. This repository does not grant trademark rights. Third-party marks are linked rather than republished, except the image of our lockup with the FIRST logo, which the site shows for reference without a download. Google Fonts distributions include their SIL Open Font Licenses. SF Sports Night is kept for hand-designed Canva pieces only, never web or apps (the one exception is its own name in the site's typography table), and retains its original author terms, recorded in assets/fonts/sf-sports-night-NOTICE.txt and sf-sports-night-LICENSE.pdf. See BRAND.md for production limitations and unresolved source decisions.
