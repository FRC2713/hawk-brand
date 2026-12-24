# Brand instructions for Hawk apps

Read this before creating or changing a Hawk app's interface, brand assets, theme, charts, or user-facing copy.

1. Read [BRAND.md](../BRAND.md) and [brand/updates.md](../brand/updates.md). The guide uses the document wording; the updates record dated changes and compilation notes. Use [brand/tokens.json](../brand/tokens.json) for exact values and [assets/manifest.json](../assets/manifest.json) for original assets.
2. Inspect the app's existing design and component guidance. Apply this team's visual identity through existing components. App workflow rules remain local to that app. This repository does not impose Hawk Eye's interaction model on Hawk Shop or other products.
3. Copy the needed original assets and generated `brand/tokens.css` into the app, or consume a pinned checkout of this repository. Record the hawk-brand commit SHA in the app's branding documentation. Use local assets and self-host the supplied licensed font files. Resolve relative font paths if relocating CSS.
4. Map primitive colors to the app's semantic tokens. The accent color is Clear Sky, `--hawk-clear-sky`: use it for icons, tags, dividers and chart highlights, never as text on white or behind white text. It replaces Light Teal; `--hawk-light-teal` no longer exists, so update any use of it. Use Barlow for titles and headings (Bold for titles, Bold Italic uppercase for major headings, SemiBold for subsections and table headers), Barlow Condensed Bold Italic uppercase only for display text at 36 pt and up on slides and in print, Open Sans for body text, and Roboto Mono only for figures. Never use SF Sports Night in an app. Set numeric table cells right-aligned with tabular figures.
5. Use supplied red (preferred), black or charcoal marks on light fields, and white marks on red or dark fields. Measure visible artwork, preserve half-height clear space, and honor minimum sizes. Use flat panels when a supplied texture cannot fit without cropping or distortion.
6. Verify text contrast, focus, keyboard operation, narrow screens, and every supported theme. Give every status or chart color a textual or structural meaning. Keep task data and actions ahead of promotional styling in working screens.
7. Document any app-specific adaptation with its reason and approval status. Preserve unknown production values as unknown. Use the palette table when incidental examples disagree. Recheck current official rules if using third-party marks.

Completion means changed screens use the approved palette and typography, assets retain their original geometry, all supported themes pass applicable contrast checks, small screens have no accidental page overflow, and the branding record names the consumed revision plus any exceptions.

## Add a pointer in another repository

Put this in that repository's AGENTS.md or equivalent:

```markdown
Before changing UI, themes, brand assets, charts, or user-facing copy, read the
Hawk brand instructions at https://github.com/FRC2713/hawk-brand/blob/main/agents/hawk-apps.md.
Use the pinned hawk-brand revision recorded in this app's branding documentation
for implementation. Keep app workflow rules in this repository.
```

For an offline workflow, vendor this guide and BRAND.md alongside the exact tokens and assets at a recorded revision. This repository ships no package-registry release; do not invent an npm dependency named hawk-brand.
