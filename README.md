# TIPClubhouse — Your Digital Golf Home
V0.3.0 — standalone GitHub Pages preview for The Irish Par. Clubhouse connects the three pillars; it is not a fourth pillar.

Static HTML/CSS/ES modules. Serve locally with `python3 -m http.server 8765`. Run `npm test` for deterministic checks. Browser suite: `npm install && npx playwright install chromium && npm run test:browser`.

TIPCore 0.1.3 with 0.1.4 focus management / Registry 1.1.0 / Design System 1.1.0: byte-identical snapshot from TIPStudio, including identity files. The local registry projection uses test URLs at all times; master registry is unchanged. Public website link is intentional. No production deployment or separate production registry has been approved. Special Events and TGN are temporarily hidden from Clubhouse, with approved preview destinations retained in the registry for later reactivation.

The single-page launcher has no bottom navigation; normal safe-area spacing and the universal header are retained.

No authentication, telemetry, shared database, cross-device data integration, service worker or forced registration. Optional Activity Status v1.0.0 uses same-origin browser storage for the TIPDots pilot only. Manifest and My TIP capability contract are scaffolding only.

Deploy from main / root in Settings → Pages. No additional product changes required. See docs/acceptance.md.

## Activity Awareness (V0.2)
A separate Resume pill appears only for a currently advertised, valid unfinished TIPDots match. The normal product row still opens TIPDots home; the pill requests direct validated resumption. Existing saves are advertised on their next successful restoration. Missing, changed, corrupted or completed saves hide the pill; other products and My TIP remain unchanged. Same browser storage context only. The TIPCore Activity v1.0.0 module is pinned independently in vendor; no runtime network dependency.

## Activity Status 1.1.0
TIPCore 0.1.7 adds independent Resume pills for TIPDaily, TIPWars, and TIPDots. Product rows remain separate normal destinations (TIPWars uses its explicit home route). Resume uses validated same-origin metadata; the originating game verifies the saved activity and expiry before resuming. Browser storage changes and expiry hide stale pills; no identity or gameplay data is shared. Existing layout, other product links and My TIP foundation are unchanged.

## V0.3 — TIPPuzzle integration
TIPCore 0.3.0 (`ae7dce5bba0b1aac12b9ab16eb4e5755b048e647`), Registry 1.3.0 and Activity Status 1.2.0 are vendored separately; the unchanged Design System 1.1.0 header/focus slices remain pinned. Eight launchers (4/1/3) with TIPPuzzle after TIPDots. Today's latest eligible unfinished daily puzzle is advertised by TIPPuzzle, not inferred from saves; direct resume uses the validated ID and source, with exclusive midnight ET expiry. No storage writes, no migration, no changes to any producer or production. The cross-product workflow checks out the pinned TIPPuzzle producer read-only, validates upstream bundle hashes and exercises Chromium and WebKit.
