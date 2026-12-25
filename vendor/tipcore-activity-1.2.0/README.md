# Activity Status v1.0.0

Optional device-local activity awareness for the same browser storage origin. Each product owns and validates its own save, publishes a resumable summary only after successful validation/persistence, and clears its summary on completion, failed validation or a failed save. Products never write another product's game save. A consumer queries the versioned activity key and configured save key, using a noncryptographic fingerprint to reject stale summaries without parsing private game data. The label is plain text, not HTML or a URL. A product's resume route must independently restore and validate its save before resuming; never start a new session on a failed resume. This is not identity, authentication, cross-device synchronization or trust/competition verification.

Contract: `tipcore.activity.v1.<productId>`, JSON schemaVersion 1, productId, state "resumable", label and sourceFingerprint. Absence means no advertised activity. The producer calls publishActivity(storage,id,sourceKey,raw,label) or clearActivity(storage,id); the consumer calls readActivity(storage,id,sourceKey). Consumers refresh on initial load, pageshow, visibility change and relevant storage events. Storage failures fail closed. Keep existing saves unchanged. Legacy saves acquire status once the producer successfully restores them.

Pilot: TIPDots, save key `tipdots.match.v1`, route `?resume=1`. TIPClubhouse launches the normal registered destination separately from the resume action. Only valid unfinished Play 3, 6 or 9 matches advertise activity; completed matches, Play 1 and lab are not resumable activity.

## v1.1.0 — TIP Games
The schema and key remain v1. Optional sourceKey, resumeId (a fixed product-owned target, never a URL) and expiresAt (exclusive epoch milliseconds) extend v1.0 producers. The consumer uses readProductActivity(storage,id,now) and allowlisted sources only: Dots match, Wars Classic/current Weekly practice or confirmed official receipt, Daily current Play 3/9/18. It checks the source fingerprint, expiry and, for official Wars, the receipt's binding to its existing local identity. It does not parse gameplay or contact a server. A fingerprint is not a security boundary.
Each producer validates its own save and chooses the most recently active valid activity, falling back to another valid activity if needed. A direct link includes resume=1 and, where applicable, activity and source; producers must revalidate before opening and fail to a safe home screen without creating a new attempt. Normal launch remains distinct. Refresh on page show, visibility, storage events and expiry. Old Dots records continue working without migration. If storage is blocked, hide the pill.
TIPWars confirms official attempts through its existing read-only resume endpoint; offline or stale confirmation cannot authorize a move and direct resume always rechecks the server. TIPDaily preview applies only to eligible same-day, unfinished pinned-build rounds; expiry is midnight America/New_York. TIPWars Weekly expiry is its existing Sunday 18:00 America/New_York cutoff. No live production changes, shared database, identity changes, cross-device synchronization, or promised future activities.
Future My TIP can consume explicit user-authorized summaries; TIPDuel would require authoritative multiplayer state and TIP Training its own completion semantics. Do not use this local contract as either authentication or authoritative competition state.

## v1.2.0 — TIPPuzzle (TIPCore 0.3.0, 24 December 2026)

Add TIPPuzzle to the consumer allowlist without changing schemaVersion 1, generic publication, fingerprint, source bytes, status-key format or prior game allowlists. A deployed 1.1.0 producer can publish the exact same records; the 1.2.0 consumer recognizes them. Registry 1.3.0 authorizes the preview launcher only.

| Field | TIPPuzzle requirement |
|---|---|
| Product / metadata key | `tippuzzle` / `tipcore.activity.v1.tippuzzle` |
| State / schemaVersion | `resumable` / 1 |
| resumeId | `bb-daily-v1-YYYY-MM-DD-{easy,medium,hard,championship}`; exactly today's America/New_York civil date |
| Difficulty | Mon–Fri easy, medium, hard; Sat–Sun medium, hard, championship |
| sourceKey | exactly `tippuzzle.blueprint.daily.v1.` + resumeId |
| sourceFingerprint | existing generic fingerprint of current raw source bytes (noncryptographic change detector) |
| expiresAt | required integer epoch milliseconds, exactly next midnight America/New_York, exclusive; 23/25-hour days included |
| label | producer plain text; render as text, not HTML |
| Resume destination | registered preview base plus `?resume=1&activity=<resumeId>&source=<encoded sourceKey>` |

The producer alone validates the frozen definition, board state, nonempty unfinished save and recency. It selects the latest valid **successfully persisted** daily puzzle using its own recency sidecar, falls back to another valid board if needed, and clears stale status. Older saves without tracked recency fall back to scheduled order until used. TIPCore's read-only consumer never scans the inventory, parses gameplay, reads the recency sidecar, writes a save, invents a new summary or displays an unverified route. It validates the selected record/expiry/source fingerprint and fails closed on absent, mismatched, stale, malformed or denied storage. A new source fingerprint obtained by tampering with both source and metadata is not authenticity; the originating product must independently revalidate before resuming. Previous days remain in TIPPuzzle's own recreational archive; practice, tutorials, reset/blank/completed or future puzzles cannot advertise valid activity from the producer.

Do not add cross-origin workarounds or assume Pages data carries over to cPanel. Same-origin, same browser profile/device only. Clubhouse must use the registered preview URL, safe URLSearchParams, separate normal launcher and Resume pill, and refresh on storage/page/visibility/expiry and click. At expiry hide both URL and aria-label, not the normal launcher. No shared identity, authentication, cross-product writes or gameplay changes. See [formal handoff](../docs/architecture/TIPPuzzle-TIPClubhouse-handoff.md).
