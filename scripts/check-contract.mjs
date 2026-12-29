// Optional local audit. No dataset is required for application builds or tests.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { strict as assert } from "node:assert";
import {
  matchesBlocks,
  validateProject,
  blocks,
} from "../lib/data-contract.ts";
import { publicMember } from "../lib/leader-access.ts";
import {
  categories,
  strands,
  projects as samples,
  slots,
} from "../lib/projects.ts";

const folder = process.argv[2];
if (!folder) throw Error("Supply the local snapshot directory.");
function read(name) {
  return JSON.parse(readFileSync(join(folder, name + ".json"), "utf8"));
}
const projects = read("projects"),
  meetings = read("meetings"),
  contacts = read("contacts"),
  tracks = read("tracks");
const ids = new Set(projects.map((p) => p.id));
assert.equal(ids.size, projects.length);
assert(samples.every((p) => ids.has(p.id)));
for (const group of [meetings, contacts, tracks]) {
  assert(group.every((r) => ids.has(r.projectId)));
  assert.equal(new Set(group.map((r) => r.id)).size, group.length);
}
const stats = {
  projects: 0,
  meetings: 0,
  tracks: 0,
  members: 0,
  covers: 0,
  posters: 0,
  nonstandard: 0,
  unmapped: 0,
  missingCovers: 0,
  missingPosters: 0,
};
const terms = (names) =>
  names.map((name) => ({
    id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    name,
  }));
for (const p of projects) {
  const { id, name, about, cas, requirements, plan, note, activities } = p;
  const select = (rows, keys) => {
    const result = rows.filter((row) => row.projectId === id);
    assert.equal(result.length, keys.length);
    assert(result.every((row) => keys.includes(row.id)));
    return result;
  };
  const assets = (paths, kind) =>
    paths.map((path) => ({
      id: id + "-" + kind + "-" + path,
      kind,
      path,
      projectId: id,
      alt: null,
    }));
  // Use assignment-scoped identities until a trusted person mapping exists.
  const model = {
    id,
    name,
    about,
    cas,
    requirements,
    plan,
    note,
    activities,
    categories: terms(p.categories),
    interestTags: terms(p.interestTags),
    tracks: select(tracks, p.trackIds),
    meetings: select(meetings, p.meetingIds).map(
      ({
        id,
        projectId,
        trackId,
        groupId,
        relation,
        attendance,
        level,
        blocks,
        day,
        start,
        end,
        location,
      }) => ({
        id,
        projectId,
        trackId,
        groupId,
        relation,
        attendance,
        level,
        blocks,
        day,
        start,
        end,
        location,
      }),
    ),
    media: [...assets(p.covers, "cover"), ...assets(p.posters, "poster")],
    members: select(contacts, p.contactIds).map(
      ({ id, projectId, role, trackId }) =>
        publicMember(
          {
            id,
            projectId,
            role,
            trackId,
            person: { id: "person-" + id, name: null },
          },
          null,
          null,
        ),
    ),
  };
  assert(
    p.categories.every((category) => categories.includes(category)) &&
      cas.every((s) => strands.includes(s)),
  );
  assert.deepEqual(validateProject(model), []);
  assert(!JSON.stringify(model.members).includes("@"));
  for (const block of blocks)
    assert.equal(matchesBlocks(model, [block]), p.blocks.includes(block));
  for (const m of model.meetings) {
    if (!m.blocks.length) stats.unmapped++;
    if (!m.blocks.some((b) => slots[b] === m.day + " " + m.start + "–" + m.end))
      stats.nonstandard++;
  }
  stats.projects++;
  for (const k of ["meetings", "tracks", "members"])
    stats[k] += model[k].length;
  for (const k of ["covers", "posters"]) stats[k] += p[k].length;
  if (!p.covers.length) stats.missingCovers++;
  if (!p.posters.length) stats.missingPosters++;
}
console.log(stats);
