# Compatibility audit | 2026-12-29

Baseline main 5e48305. All 107 active projects passed a local, in-memory projection into the proposed contract. The sample app still builds with its original 14 IDs. Run the optional audit against a local finalized snapshot with Node 24:

    node --experimental-strip-types scripts/check-contract.mjs /path/to/local/snapshot

The audit checks stable IDs, exact relationship sets, classification vocabulary, activity and schedule invariants, privacy-safe member projections and block-filter equivalence. It uses synthetic person IDs per assignment and withholds names and emails. These temporary IDs are not identity matches. The local dataset checker separately verifies the source workbook projection, media, email report and meeting times.

| Area | Result | Integration work |
|---|---|---|
| Identity | 107 unique project IDs, all 14 legacy keys present | Preserve aliases from the local crosswalk |
| Meetings | 121 rows, 9 tracks, 13 multi-session projects | Read day, start, end and venue from meetings |
| Blocks | 16 sessions differ from a single standard slot, including 3 without a block | Preserve explicit times. Two projects have no mapped block at all |
| Members | 232 affiliations, comprising 226 leaders, 5 supervisors and 1 coach | Join members by ID. Verify identity, disclosure and assignment independently |
| Email | 104 leader assignments have an address. 122 gaps grouped under 110 names | No publication consent inferred. Nine missing-name groups also appear with addresses elsewhere |
| Media | 104 covers across 102 projects, 105 posters across 103 projects | Render ordered lists and handle missing assets. Numeric page paths are insufficient |
| Classification | 107 CAS values, 14 projects with existing categories, 93 proposals, 2 with interest tags | Keep proposals out of public filters until accepted |
| Content | 33 projects with requirements, no dated activities | Empty lists supported. Do not convert weekly plans into event history |

## Open questions

- Track distribution for the two volleyball meetings is unknown. Session attendance requirements are unconfirmed. Keep the optional unqualified Monday time outside timed filters.
- Resolve the media programme room discrepancy, incomplete leader names and remaining missing contacts with the school. Five covers and four posters are missing.
- Legacy pages derive images from IDs and page numbers and times from slots. The new contract needs a read adapter before replacing those assumptions. The old preview editor still accepts location changes. See the [schema migration boundary](relational-schema.md) before connecting it.

The audit validates data compatibility only. It does not exercise production permissions, login or live writes.
