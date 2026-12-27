# Zhixing Hub | 2026–27 website plan

**Confirmed direction.** The kickoff defines the first release. Anyone can browse approved listings without signing in. Only assigned Leaders can edit each project. The project owner reports EL approval for photos, contacts and publishing edits.

## First release target

- **Explore and profiles** — searchable cards, combined filters, exact meeting times, shareable profiles, recruitment posters and activity timelines with photos.
- **Leader workspace** — sign in, open assigned projects, preview changes, replace media and publish updates.
- **Pilot** — test the complete workflow with 5–10 projects.
- **Later additions** — week view, Guide, shortlist, comparison and a dedicated review dashboard. The screen inventory includes these future pages.

## The student experience

Open straight into Explore. A student with Monday afternoon free can select Block A, choose Creativity, find Computing Society, see whether beginners can join and learn how to ask a question. Going back restores the filters and scroll position. A student who already knows the name can get there with one search.

The handbook asks students to choose only one activity per block. Make the block and actual hours as prominent as the project name. Keep the personality of the student posters, with the essential details in accessible text above them.

### Example card for internal design review

> **Computing Society**  
> Creativity · Service  
> Build websites and learn Python in beginner and advanced groups. No experience required.  
> **A · Monday 16:30–17:30**  
> View project →

Source: Book Master p. 30 and timetable A6:B6. The Thursday evening example in the kickoff is illustrative. The room agrees across the book and spreadsheet. Show rooms only to the audience EL approves.

## Screens and navigation

| Page | What people see and do | Important edge case |
|---|---|---|
| Explore / | Search names, aliases, descriptions and interests. Filter by CAS strand, interest, day or block. Switch between cards and week view. | Show the count, removable filters, Clear all and a useful reset when no results match. |
| Week /?view=week | Choose a day or scan blocks A–L with hours and matching projects. Open the same profile from either view. | On phones use a day picker and vertical list. Keep unscheduled projects in a separate group. |
| Project /zhixings/[slug] | Show cover, name, summary, all meetings, strands, requirements, typical activities, commitment, approved joining instructions and last verified date. Offer a share link. | A missing poster never hides the details. Archived links explain the listing is unavailable and lead back to Explore. |
| Project media | Open the full recruitment poster. Expand dated activities newest first and enlarge photos in a keyboard-accessible viewer. | Omit empty sections. Use normal page scrolling on phones. Return focus to the thumbnail on close. |
| Guide /guide | Explain blocks, CAS terminology, how to choose and where to sign up. Link to the current official handbook and sign-up channel once confirmed. | Keep dated instructions tied to the academic year. Provide a correction channel. |
| Leader sign-in /login | Use an approved school identity or invitations. Return to the requested editor after sign-in. | An authenticated user without assignments sees how to request access. |
| My Zhixings /leader | List assigned projects with status, pending changes, last verification and preview links. | Support co-Leaders and annual reassignment. |
| Editor /leader/[id] | Edit project details, sessions, cover, poster and activities. Preview the student view and save drafts or publish changes. | Preserve the current listing if a save or upload fails. Warn before discarding edits. |
| Review /review (later) | Manage initial approvals, archive listings and inspect version history. | Use manual initial approval during the pilot. Return corrections to assigned Leaders. |
| Shortlist /saved | After the pilot, compare up to three choices by time, strands, prerequisites and commitment. | Warn about shared blocks and overlapping hours. Clearly label device-only storage and offer Clear. |

Keep the header small with the Hub name, Explore and Leader sign-in. Replace sign-in with My Zhixings for assigned Leaders. Add Guide and Saved when available. Use English initially with original project names and searchable aliases, pending language choice.

## Visual direction

Use a campus club wall with a light paper background, dark ink text and one school-approved accent. Give student artwork most of the colour. Use a consistent landscape cover frame, contain logos, and reserve portrait posters for profiles. Provide a typographic fallback for projects without art. Avoid a large welcome banner so the first row of projects is visible immediately.

On desktop use three cards per row, with search above a compact filter bar. On mobile use one column, a full-width search field and a Filters button with an active count. Keep day and time visible without opening a card. Use text as well as colour for CAS labels, visible keyboard focus, descriptive image alternatives and large touch targets. Load small thumbnails first and fetch full images on demand.

## How scheduling should work

- Model meetings separately from projects. Store year, block, weekday, actual start and end, location, and whether sessions are required or alternatives. Let one project carry several CAS strands.
- Within a filter, match any selected value. Across filters, require every group to match. Day and block must match the same session. Show one card per project and flag additional required sessions. A match means the project meets then. It does not guarantee every session fits.
- Later, a “Fits my week” option can require every mandatory session and at least one slot per alternative group to fit. Exclude uncertain schedules from guaranteed matches. Check same-block rules and actual time overlaps separately.
- Keep filter choices in the URL and shared across cards and week view. Show “Schedule TBC” for unconfirmed times. Never infer a meeting solely from a poster date.

### Source decisions before importing

| Evidence | Action |
|---|---|
| The timetable has 123 nonblank project slots across 12 blocks, including repeated sessions. | Reconcile names and sessions before counting unique projects. Keep aliases for spelling differences. |
| Handbook pp. 4–5 gives A as 16:30–17:50 and L as 15:30–17:00. The sheet gives A as 16:30–17:30 and L as 15:30–17:30. Its tab reads “Timetable 23 24”. | Use the sheet for mockups only until EL confirms the year and block defaults. Record project-specific exceptions separately. |
| Block G has a longer off-campus window. Some sports have multiple sessions. | Ask Leaders which meetings are compulsory and verify custom end times. |
| The book mixes posters, personal details, QR codes and text. Some pages have little extractable text. | Create private draft records, review each image and destination, and publish only approved fields. Keep original files outside the web build. |

## Publishing and ownership

1. The lead sets up a private record with its source, academic year and assigned Leaders. Only assigned Leaders can change listing content.
2. A Leader verifies the listing and previews the cover and poster independently. Each new activity needs a title, date and at least one photo with a description. Allow removing individual photos before submission.
3. **Save draft** stores a private revision. The existing public page stays live. For a new listing, **Submit for approval** sends a preview to the designated reviewer. Only approved listings appear in public results.
4. **Proposed default for approved listings.** Assigned Leaders can preview and select **Publish changes** directly. Check times, public contacts, poster links and photo permissions in the preview. On success, show a live link. Record who published each revision and retain the prior version for rollback.
5. Provide a way to withdraw media promptly. Review listings each term, transfer ownership at handover and archive old offerings without breaking shared links.

Public visitors can read published content only. Keep private contacts, original source files, drafts and review notes out of public responses. Check current assignments on every write, including uploads, publication and deletion.

## Implementation and delivery

Build with Next.js and Supabase Postgres, Auth and Storage. Use TypeScript for shared data types. Test a Vercel preview on campus and off campus before committing to hosting.

Use stable project IDs and slugs, annual offerings, meetings, strands and interests, Leader assignments, activities, media and revisions. Provide published list and detail reads, assignment-scoped writes and restricted review actions. Enforce permissions on the server and database. Validate image type and size, remove location metadata, store draft uploads privately and retain prior files until the new version succeeds.

| Stage | Deliverable | Ready when |
|---|---|---|
| 1 · Prepare demo | Confirm language, block defaults, sample fields, reviewer and hosting constraints. Sketch Explore, profile and editor. | All contributors can describe the same student and Leader journeys. |
| 2 · Clickable demo | Three fictional examples covering multiple strands, multiple sessions and an unknown time. Mock the editor and media viewer. | A student finds a suitable project on a phone and can return to the filtered results. |
| 3 · Integrated pilot | Connect public reads, sign-in, assignments, media, initial approval and publishing. | A Leader replaces a cover and publishes an activity with photos. An anonymous visitor sees it below the poster. An unassigned Leader cannot change it. Failed uploads leave the old version intact. |
| 4 · Content and testing | Invite 5–10 approved projects. Verify every field, test keyboard and mobile use, archive a listing and restore a backup in staging. | Each listing has a named owner and review date. No draft or unapproved media is visible to visitors. |
| 5 · Decide rollout | Observe students and Leaders, fix blockers, repeat tasks and share findings with EL. | EL agrees ownership, termly checks and whether to expand. |

With four contributors, split public UI, Leader UI, data and reads, and auth and uploads. Pair each interface owner with the corresponding backend owner for reviews. If the proposal's lead and two developers are the actual team, build one journey at a time with the lead integrating and the developers rotating implementation and testing.

Track unaided student success, time to identify all meetings, missed conflicts and successful Leader corrections. Report counts with denominators and points of confusion. Hand over a field dictionary, setup instructions, backup and restore steps, moderation contacts and a successor list.

## What can wait

Prioritize shortlist and comparison after testing schedule discovery. Add dated recruitment windows and a full EL dashboard if owners can maintain them. Defer comments until there is a clear moderation and reporting process. Registration, attendance, CAS evidence and reflections stay in school systems.

## Inputs still needed

- Confirm team availability and target demo date.
- Name the initial listing reviewer and confirm whether subsequent changes go live directly or need review.
- Confirm authoritative block times and the current sign-up and handbook links.
- Choose the visual direction and language. School branding files and one cleared example of a cover, poster and activity photo will help with the first design.
