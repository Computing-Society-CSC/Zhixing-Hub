# Zhixing Hub data contract

The shared types in [data-contract.ts](../lib/data-contract.ts) describe public reads and narrow write inputs. [leader-access.ts](../lib/leader-access.ts) defines server-side access records, projection and DAL interfaces. These modules have no database dependency. The existing sample website still uses its legacy model. See [schema](relational-schema.md), [compatibility](compatibility.md) and [synthetic fixtures](../tests/contract-examples.ts).

## Read rules

- Anyone can list or open published projects. Saved IDs stay in local browser storage. A missing saved ID may be skipped without deleting the bookmark.
- IDs are permanent opaque strings. Keep the original 14 keys. Reference IDs explicitly during a rename, split or merger. Never derive identity from a current name, email, display order or spreadsheet row.
- Return null for unknown scalars and empty arrays for unavailable collections. A missing requirement is unknown. A missing track assignment does not imply that every participant attends. Show only available fields.
- A project can have multiple tracks, each with multiple meetings and assigned members. Null trackId means project-wide or unallocated. Preserve explicit level, optionality, group and relation. A choice groups alternatives. A series groups related meetings. Neither implies an attendance rule. Project-level legacy venue text is supplemental to meeting locations.
- Use local Asia/Shanghai weekday and 24-hour HH:MM times. Actual times control display. Filter using any matching A–L block on any meeting. A continuous meeting can have two blocks. Unmapped periods have an empty list and remain visible without a block filter. Never round a meeting to a block.
- Keep classification categories and CAS admin-controlled. Only accepted categories appear on profiles. Separate category proposals have no effect on search. Interest tags use a separate vocabulary.
- Return ordered arrays of covers and posters with relative asset paths. An absent cover or poster is valid. Prefer the first available item. Resolve storage paths on the server and authorize assets separately, including printed contact information.
- Public people have an ID and display name. A leader's email is null unless a school address is explicitly approved for this membership. A supervisor or coach has no public email field. Revoke disclosure on changes of address or appointment. Never send source rows, grant records, internal review notes or email candidates to public clients.
- Activities have a real YYYY-MM-DD calendar date, title, description and at least one associated image. Optional links use HTTP(S). Use newestFirst for descending event date with stable ID tie-breaking. Sort on read, independent of creation date. Weekly plans do not create activity history.

## Field permissions

| Field or action | Visitor | Assigned leader | Administrator |
|---|---|---|---|
| Published profiles and media | Read | Read | Read |
| Bookmarks | Local only | Local only | Local only |
| ID, name, official plan and note | Read | Read | Maintain |
| Meetings, locations, blocks, levels and tracks | Read | Read | Maintain |
| CAS, categories and proposals | Read published labels | Read published labels | Maintain |
| People, roles, grants and disclosure | Public projection | Public projection | Restricted maintenance |
| Introduction and participation requirements | Read | Publish | Maintain |
| Project interest tag selection | Read | Publish | Maintain vocabulary and selection |
| Covers and posters | Read | Publish and reorder | Maintain |
| Activities and activity images | Read | Create, edit and delete | Maintain |
| Raw contact and auth data | None | Own auth session only | Restricted server operations |

Unassigned leaders have visitor access. Assigned changes publish directly on success. Omitted patch keys preserve current values. Empty arrays clear collections. Null clears the introduction. The independent activity endpoints require complete content on create or replace.

## DAL and Server Actions

1. Implement ProjectReader and LeaderWriter in a server-only module. Public reads explicitly select public fields and call publicMember. Use validateProject on assembled typed reads. It checks invariants and does not parse arbitrary external input.
2. For sign-in, match a pre-authorized school email before issuing a Magic Link. Verify the session with the auth provider on every write. Resolve the current grant by verified user and target project on the server. A contact listing and a published address grant no access.
3. Treat every Server Action argument as untrusted. Parse the patch with isLeaderPatch or activity content with isActivityInput. Reject extra keys. Resolve IDs inside the authorized project, verify asset type and ownership, validate tag references and check canPublish. Never accept a client-supplied role, grant or session.
4. Recheck authorization at persistence time. Apply the mutation atomically, including replacement images. Return an error on a stale assignment, wrong parent or failed write. Refresh the directory and affected profile after success. No approval queue is involved.

Run npm test and npm run build with Node 24. The optional local snapshot audit is documented separately.
