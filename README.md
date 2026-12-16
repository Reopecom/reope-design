# reope-design

The Reope Design System: shared UI tokens, platform themes, manual and agent skill for Reope tools (WPF add-ins, WebView2 panels, web admin, ToolMaker-generated tools).

- Spec: [docs/specs/2026-12-10-reope-design-system-design.md](docs/specs/2026-12-10-reope-design-system-design.md)
- Current plan: [docs/plans/2026-12-10-reope-design-foundations.md](docs/plans/2026-12-10-reope-design-foundations.md)
- Fonts: [fonts/README.md](fonts/README.md)
- Design System page "Reope UI" in Claude (private): brand book, cover and logo notes in [docs/artifact/](docs/artifact/), tokens from `dist/artifact/tokens.json`, fonts from `fonts/`. Change them here, then publish again. The page's `project/` paths: `README.md`, `tokens.json`, `fonts/*.woff2`, `components/Cover/preview.html`, `assets/Logos/README.md`.

```
npm install
npm test        # resolver, contrast and output checks
npm run build   # writes dist/: reope-tokens.css, tokens.ts, ReopeTokens.g.cs, artifact/tokens.json
```
