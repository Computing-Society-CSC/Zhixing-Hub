import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import {
  matches,
  projects,
  schoolEmail,
  validSelection,
} from "../lib/projects.ts";

test("all profiles have a cover and a matching poster", () => {
  assert.equal(new Set(projects.map((p) => p.id)).size, projects.length);
  for (const p of projects) {
    assert.ok(existsSync("public/" + p.id + ".webp"));
    assert.ok(existsSync("public/posters/" + p.page + ".jpg"));
  }
});
test("combined filters and school onboarding", () => {
  const found = projects.filter((p) =>
    matches(p, "python", ["Technology", "Sports"], ["Service"], ["A"]),
  );
  assert.deepEqual(
    found.map((x) => x.id),
    ["computing"],
  );
  assert.ok(!matches(found[0], "python", [], ["Activity"], []));
  assert.ok(schoolEmail("Student@uwcchina.org"));
  assert.ok(!schoolEmail("student@uwcchina.org.example.com"));
  const allowed = ["a", "b", "c", "d"];
  assert.ok(validSelection(["a", "c", "d"], allowed));
  for (const bad of [[], ["e"], ["b", "b"], allowed])
    assert.ok(!validSelection(bad, allowed));
});

test("PostgreSQL enforces confirmation, one-time choice, and assignment boundaries", async () => {
  const db = new PGlite();
  const id = "00000000-0000-0000-0000-000000000001",
    other = "00000000-0000-0000-0000-000000000002";
  try {
    await db.exec(`create role anon; create role authenticated;
 create schema auth;
 create table auth.users(id uuid primary key,email text,email_confirmed_at timestamp);
 create function auth.uid() returns uuid language sql as $$ select current_setting('test.uid')::uuid $$;
 grant usage on schema auth to authenticated;`);
    await db.exec(readFileSync("supabase/setup.sql", "utf8"));
    await assert.rejects(
      db.exec(
        `insert into auth.users values ('${id}','bad@example.com',now())`,
      ),
      /school email/,
    );
    await db.exec(`insert into auth.users values ('${id}','lead@uwcchina.org',null), ('${other}','student@uwcchina.org',now());
 insert into leader_access(user_id,allowed) values ('${id}','{a,b,c,d}');
 set role authenticated;set test.uid='${id}';`);
    const choose = (s) => db.exec("select select_projects('{" + s + "}')");
    await assert.rejects(choose("a"), /unavailable/);
    await db.exec(
      `reset role;update auth.users set email_confirmed_at=now();set role authenticated;`,
    );
    for (const bad of ["", "z", "a,a", "a,b,c,d"])
      await assert.rejects(choose(bad), /Choose|unavailable/);
    await choose("a,b,c");
    await assert.rejects(choose("d"), /unavailable/);
    await assert.rejects(
      db.exec("update leader_access set selected='{d}'"),
      /permission denied/,
    );
    await db.exec(
      "insert into project_edits values ('a','test','lake'); update project_edits set location='gym' where id='a'",
    );
    await assert.rejects(
      db.exec("insert into project_edits values ('d','bad','no')"),
      /row-level security/,
    );
    await assert.rejects(
      db.exec("update project_edits set id='d'"),
      /row-level security/,
    );
    await db.exec(
      `set test.uid='${other}'; update project_edits set location='bad'`,
    );
    await assert.rejects(choose("a"), /unavailable/);
    await db.exec("reset role;set role anon");
    assert.equal(
      (await db.query("select location from project_edits")).rows[0].location,
      "gym",
    );
    await assert.rejects(
      db.exec("update project_edits set location='bad'"),
      /permission denied/,
    );
  } finally {
    await db.close();
  }
});
