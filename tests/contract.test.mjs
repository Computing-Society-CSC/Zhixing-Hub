import test from "node:test";
import assert from "node:assert/strict";
import {
  blocks,
  matchesBlocks,
  newestFirst,
  isLeaderPatch,
  isActivityInput,
  validateProject,
} from "../lib/data-contract.ts";
import { canPublish, publicMember } from "../lib/leader-access.ts";
import { example, incomplete } from "./contract-examples.ts";

test("Read models support unavailable data and off-grid, multi-block meetings", () => {
  for (const p of [example, incomplete])
    assert.deepEqual(validateProject(p), []);
  assert.equal(blocks.join(""), "ABCDEFGHIJKL");
  for (const block of blocks)
    assert.equal(
      matchesBlocks(example, [block]),
      ["A", "J", "K"].includes(block),
    );
  assert(matchesBlocks(example, ["B", "J"]));
  assert(matchesBlocks(incomplete, []));
  assert(!matchesBlocks(incomplete, ["L"]));
});

test("Reject duplicate and foreign references and impossible meeting windows", () => {
  for (const change of [
    { trackId: "missing" },
    { projectId: "other" },
    { start: "25:00" },
    { end: "16:00" },
    { blocks: ["Z"] },
  ]) {
    assert(
      validateProject({
        ...example,
        meetings: [{ ...example.meetings[0], ...change }],
      }).length,
    );
  }
  assert(
    validateProject({ ...example, media: [...example.media, ...example.media] })
      .length,
  );
  assert(
    validateProject({
      ...example,
      activities: [{ ...example.activities[0], images: [] }],
    }).length,
  );
});

test("Only direct publication fields are writable", () => {
  const allowed = {
    about: null,
    requirements: ["Bring a notebook"],
    interestTagIds: ["tag"],
    coverIds: ["a", "b"],
    posterIds: [],
  };
  assert(isLeaderPatch(allowed));
  for (const k of [
    "id",
    "projectId",
    "name",
    "location",
    "blocks",
    "meetings",
    "tracks",
    "cas",
    "categories",
    "members",
    "leaders",
    "supervisors",
    "grant",
    "activities",
    "status",
    "__proto__",
  ])
    assert(!isLeaderPatch({ ...allowed, [k]: [] }));
  for (const bad of [
    {},
    { about: " " },
    { coverIds: ["a", "a"] },
    { requirements: [1] },
    null,
  ])
    assert(!isLeaderPatch(bad));
});

test("Activities require a real calendar day, content and unique images", () => {
  const good = {
    date: "2024-02-29",
    title: "Demo",
    description: "Project showcase",
    imageIds: ["asset-1"],
  };
  assert(isActivityInput(good));
  for (const field of Object.keys(good)) {
    const missing = { ...good };
    delete missing[field];
    assert(!isActivityInput(missing));
  }
  for (const change of [
    { date: "2025-02-29" },
    { date: "2025-04-31" },
    { date: "Jan 1" },
    { title: " " },
    { description: "" },
    { imageIds: [] },
    { imageIds: [""] },
    { imageIds: ["a", "a"] },
    { projectId: "other" },
    { optionalLinks: ["javascript:alert(0)"] },
  ])
    assert(!isActivityInput({ ...good, ...change }));
  assert.deepEqual(
    newestFirst(example.activities).map((a) => a.id),
    ["second", "first"],
  );
  assert.equal(example.activities[0].id, "first");
});

test("Verified identity and exact project grant are both required", () => {
  const session = { authUserId: "u", verifiedEmail: "fixture@uwcchina.org" };
  const grant = {
    authUserId: "u",
    projectId: "example",
    preauthorizedEmail: "FIXTURE@uwcchina.org",
  };
  assert(canPublish(session, grant, "example"));
  assert(!canPublish(null, grant, "example"));
  assert(!canPublish(session, null, "example"));
  assert(!canPublish(session, grant, "other"));
  assert(!canPublish({ ...session, authUserId: "unknown" }, grant, "example"));
  assert(
    !canPublish(
      { ...session, verifiedEmail: "other@uwcchina.org" },
      grant,
      "example",
    ),
  );
  assert(
    !canPublish(
      { ...session, verifiedEmail: "a@example.org" },
      { ...grant, preauthorizedEmail: "a@example.org" },
      "example",
    ),
  );
});

test("Projection strips private fields and requires explicit per-member disclosure", () => {
  const member = {
    ...example.members[0],
    authUserId: "secret",
    person: { ...example.members[0].person, email: "secret" },
  };
  const contact = { personId: "p1", schoolEmail: "fixture@uwcchina.org" };
  const permission = { membershipId: "m1", authorized: true };
  assert.deepEqual(publicMember(member, contact, null), example.members[0]);
  assert.equal(
    publicMember(member, contact, permission).publicSchoolEmail,
    contact.schoolEmail,
  );
  for (const perm of [
    { ...permission, authorized: false },
    { ...permission, authorized: null },
    { ...permission, membershipId: "m2" },
  ])
    assert.equal(publicMember(member, contact, perm).publicSchoolEmail, null);
  assert.equal(
    publicMember(member, { ...contact, personId: "other" }, permission)
      .publicSchoolEmail,
    null,
  );
  const sup = publicMember(
    { ...member, role: "supervisor" },
    contact,
    permission,
  );
  assert(!("publicSchoolEmail" in sup));
  assert(!JSON.stringify(sup).includes("secret"));
});
