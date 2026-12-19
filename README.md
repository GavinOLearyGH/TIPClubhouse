# TIPClubhouse — Your Digital Golf Home
V0.1.2 — standalone GitHub Pages preview for The Irish Par. Clubhouse connects the three pillars; it is not a fourth pillar.

Static HTML/CSS/ES modules. Serve locally with `python3 -m http.server 8765`. Run `npm test` for deterministic checks. Browser suite: `npm install && npx playwright install chromium && npm run test:browser`.

TIPCore 0.1.3 with 0.1.4 focus management / Registry 1.1.0 / Design System 1.1.0: byte-identical snapshot from TIPStudio, including identity files. The local registry projection uses test URLs at all times; master registry is unchanged. Public website link is intentional. No production deployment or separate production registry has been approved. Special Events and TGN are temporarily hidden from Clubhouse, with approved preview destinations retained in the registry for later reactivation.

The single-page launcher has no bottom navigation; normal safe-area spacing and the universal header are retained.

No authentication, telemetry, shared storage, data integration, service worker or forced registration. Manifest and My TIP capability contract are scaffolding only.

Deploy from main / root in Settings → Pages. No additional product changes required. See docs/acceptance.md.
