# TIPClubhouse — Your Digital Golf Home
V0.6.0 — The Range Arena Integration — standalone GitHub Pages preview for The Irish Par. Clubhouse connects four pillars; it is not a fifth pillar.

Static HTML/CSS/ES modules. Serve locally with `python3 -m http.server 8765`. Run `npm test` for deterministic checks. Browser suite: `npm install && npx playwright install chromium && npm run test:browser`.

TIPCore 0.4.0 / Registry and schema 2.0.0 / Activity Status 1.2.0 / Design System 1.1.0. The existing CSS, identity and focus slice (0.1.4) remain unchanged. The shared menu renderer is byte-identical, vendored with the matching 2.0.0 validator and generated registry. The local registry projection uses test URLs at all times; master registry is unchanged. Public website link is intentional. No production deployment or separate production registry has been approved. Special Events and TGN are temporarily hidden from Clubhouse, with approved preview destinations retained in the registry for later reactivation.

The single-page launcher has no bottom navigation; normal safe-area spacing and the universal header are retained.

No authentication, telemetry, shared database, cross-device data integration, service worker or forced registration. Optional Activity Status 1.2.0 reads same-origin metadata for TIPDaily Springhaven, TIPWars, TIPDots and TIPPuzzle only. My TIP capability contract remains scaffolding only.

Deploy from main / root in Settings → Pages. No additional product changes required. See docs/acceptance.md.

## Activity Awareness (V0.2)
A separate Resume pill appears only for a currently advertised, valid unfinished TIPDots match. The normal product row still opens TIPDots home; the pill requests direct validated resumption. Existing saves are advertised on their next successful restoration. Missing, changed, corrupted or completed saves hide the pill; other products and My TIP remain unchanged. Same browser storage context only. The TIPCore Activity v1.0.0 module is pinned independently in vendor; no runtime network dependency.

## Activity Status 1.1.0
TIPCore 0.1.7 adds independent Resume pills for TIPDaily, TIPWars, and TIPDots. Product rows remain separate normal destinations (TIPWars uses its explicit home route). Resume uses validated same-origin metadata; the originating game verifies the saved activity and expiry before resuming. Browser storage changes and expiry hide stale pills; no identity or gameplay data is shared. Existing layout, other product links and My TIP foundation are unchanged.

## V0.3 — TIPPuzzle integration
TIPCore 0.3.0 (`ae7dce5bba0b1aac12b9ab16eb4e5755b048e647`), Registry 1.3.0 and Activity Status 1.2.0 are vendored separately; the unchanged Design System 1.1.0 header/focus slices remain pinned. At V0.3, eight launchers (4/1/3) with TIPPuzzle after TIPDots. Today's latest eligible unfinished daily puzzle is advertised by TIPPuzzle, not inferred from saves; direct resume uses the validated ID and source, with exclusive midnight ET expiry. No storage writes, no migration, no changes to any producer or production. The cross-product workflow checks out the pinned TIPPuzzle producer read-only, validates upstream bundle hashes and exercises Chromium and WebKit.

## V0.4 — The Four-Pillar Experience

Adopt [TIPCore 0.4.0](https://github.com/GavinOLearyGH/TIPCore/tree/9585a2d2288be939eb9cf908695692afd55deae7) and [the approved Clubhouse handoff](https://github.com/GavinOLearyGH/TIPCore/blob/9585a2d2288be939eb9cf908695692afd55deae7/docs/architecture/TIPClubhouse-four-pillar-handoff.md).

- TIPGolf · Play the Course: TIPLinks, TIPDaily Springhaven.
- TIPGames · Play the Game: TIPWars, TIPDots, TIPPuzzle.
- TIPStudio · Build the Bag: TIPStudio.
- TIPTraining · Build the Player: TIPCoach, TIP7, TIP9.

The nine rows and shared menu are rendered from the locally vendored registry. TIPLinks opens its verified independent 18-hole estate practice preview; it is not a Resume producer and has no production URL. TIPDaily Springhaven is a display-name alignment on existing technical ID `tipdaily`, with the same preview route and Resume target. This release adds only a course-themed decorative icon and updates public descriptions/labels; no changes to normal row/pill behavior, underlying activity bindings, saves, scoring, CSS, crest, focus rules or game navigation. Community shortcuts stay hidden; My TIP remains inactive.

Check `vendor/tipcore-0.4.0/PIN.json` for exact bundle and protected component hashes. Existing old vendor snapshots are retained for legacy tests and rollback. Only the new registry and matching renderer are active. This is a TIPClubhouse-only preview and does not authorize further product adoption, Springhaven, TIPmas, production or live website updates.

## V0.4.1 — The Home Screen Experience
A dismissible voluntary invitation sits below the welcome heading. Its only persisted preference is `tipclubhouse.install-dismissed.v1`. A native install prompt is used when a browser supplies one; otherwise a user-initiated, device-appropriate help dialog explains the manual route. The footer help remains available after dismissal. Standalone launches hide the invitation and redundant help. No service worker, offline promise, authentication, storage migration or Activity Awareness change. Actual Home Screen installation and cross-product storage continuity must be confirmed on a physical device; installed app and browser contexts may differ.

## V0.5A — Daily Touch Foundation
Locally vendored TIPCore 0.5.0 / Daily Touch 1.0.0 (`48ca31adf43dab821e95dca7d4bcdb4b513037df`), including the matching generated Registry 2.0.0. The existing header, registry routes and Activity Awareness pins remain active and unchanged. When the Home Screen invitation is dismissed or not needed, Daily Touch shows local read-only participation, seven ET days, current/longest streak and details. Empty, partial and unavailable histories are distinguished. No producer is deployed, no events are seeded, and Clubhouse never records activity. Refresh on pageshow, focus, visibility and ET midnight. This is a foundation preview, limited to the current browser or installed app storage partition. Physical iPhone/Android standalone continuity is unverified; no cross-device or cross-context sync claimed.

## V0.5.1 — The Daily Touch Experience
Compact two-row indicator: title and current streak, seven weekday labels (completed days green, today untouched outlined), no expandable dashboard or normal-state visible status copy. Full Daily Touch 1.0.0 history and calculation remain unchanged and read-only. Empty valid history displays zero; partial/unavailable history shows a neutral message without a fabricated count. Activity Awareness and the three pilot integrations remain unchanged. Browser and installed Home Screen storage are intentionally independent; Home Screen help explains the limitation. No identity or sync, no migration or backfill.

## V0.5.2 — Daily Touch Ecosystem Compatibility
Reader-first adoption of TIPCore 0.6.0 (`90742ca6af1aefd2ae278f22c191b10de22aaaf1`), Daily Touch 1.1.0 with Registry 2.0.0. The compact V0.5.1 card is unchanged. The new reader accepts 1.0.0 pilot events and 1.1.0 events for the five approved expansion products; existing 1.0.0 pilot producers remain unchanged. No migration, backfill, write, reset, rekey or identity/sync. Browser and installed app partitions remain intentionally separate. No service worker is registered or introduced; versioned module URLs provide cache transition on reload. The expansion producers require separately approved deployments, with Springhaven deferred. Retain the new reader if rolling back any future producer. Physical mobile sign-off remains a product-owner gate.

## V0.6.0 — The Range Arena Integration
Adopt [TIPCore 0.8.0](https://github.com/GavinOLearyGH/TIPCore/tree/17a830e6dd0a9a3bce247bb77b9e5fb48a65bc59) and its [reader-first adoption handoff](https://github.com/GavinOLearyGH/TIPCore/blob/17a830e6dd0a9a3bce247bb77b9e5fb48a65bc59/docs/architecture/tipwars-transition/TIPClubhouse-adoption.md). Registry 2.1.0 and Daily Touch 1.2.0 replace the active pins; Activity Status 1.2.0 and Design System 1.1.0 stay unchanged. The nine public launcher slots are retained. TIPWars now opens the Range Arena root without a query or a legacy Resume pill. Original campaign identity remains hidden; direct legacy links and the original product's saved data are untouched. Three other supported Resume products retain their exact routes. The unchanged compact read-only card accepts 1.0.0, 1.1.0 and 1.2.0 records together with historical campaign identity intact. No gameplay, event generation, ledger migration or new service worker. The prior reader remains vendored for historical compatibility and stale-cache tests only. Producer adoption is a separate release gate after verified deployment and physical Safari/Home Screen checks. No TIPTour launcher.
