"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useHub } from "../provider";
import { db, preview } from "../../lib/db";
import { validSelection, Project } from "../../lib/projects";
import { Check, ArrowRight } from "lucide-react";
function Editor({ p }: { p: Project }) {
  const { update } = useHub();
  const [msg, setMsg] = useState("");
  return (
    <details className="panel">
      <summary>{p.name}</summary>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          const about = String(data.get("about")).trim(),
            location = String(data.get("location")).trim();
          if (!about || !location) {
            setMsg("Fill in both fields.");
            return;
          }
          try {
            await update({ id: p.id, about, location });
            setMsg(preview ? "Updated in this preview." : "Published.");
          } catch (err) {
            setMsg((err as Error).message);
          }
        }}
      >
        <label>
          Introduction
          <textarea
            name="about"
            required
            maxLength={1500}
            defaultValue={p.about}
          />
        </label>
        <label>
          Meeting location
          <input
            name="location"
            required
            maxLength={120}
            defaultValue={p.location}
          />
        </label>
        <p role="status">{msg}</p>
        <div className="bar">
          <button className="primary">
            {preview ? "Save preview" : "Publish changes"}
          </button>
          <Link href={"/zhixings/" + p.id}>View profile →</Link>
        </div>
      </form>
    </details>
  );
}
export default function Account() {
  const { account: a, items, demo, ready, refresh } = useHub();
  const [ids, select] = useState<string[]>([]),
    [msg, setMsg] = useState(""),
    [busy, set] = useState(false);
  const router = useRouter();
  if (!ready)
    return <section className="empty">Checking your account…</section>;
  if (!a)
    return (
      <section className="empty">
        <h2>Sign in to continue</h2>
        <Link href="/login">Log in →</Link>
      </section>
    );
  return (
    <section className="workspace wrap">
      <div className="bar">
        <b>{a.email}</b>
        <button
          onClick={async () => {
            if (db) await db.auth.signOut();
            else demo(null);
            router.replace("/");
          }}
        >
          Log out
        </button>
      </div>
      {!a.leader ? (
        <>
          <h1>Welcome to Zhixing Hub</h1>
          <Link className="primary" href="/#explore">
            Explore Zhixings <ArrowRight />
          </Link>{" "}
          <Link href="/saved">View saved</Link>
        </>
      ) : !a.allowed.length ? (
        <>
          <h1>Awaiting Leader confirmation</h1>
          <p>
            Once your assignments are confirmed by the school, refresh to choose
            your Zhixings. You can explore while you wait.
          </p>
          <button onClick={refresh}>Refresh status</button>
        </>
      ) : !a.selected.length ? (
        <>
          <h1>Which Zhixings do you lead?</h1>
          <p>
            Choose 1–3 approved projects. Only your selection will be editable.
            Changes to assignments require school approval.
          </p>
          {items
            .filter((p) => a.allowed.includes(p.id))
            .map((p) => (
              <button
                key={p.id}
                className="pick"
                aria-pressed={ids.includes(p.id)}
                disabled={busy || (!ids.includes(p.id) && ids.length >= 3)}
                onClick={() =>
                  select(
                    ids.includes(p.id)
                      ? ids.filter((i) => i !== p.id)
                      : [...ids, p.id],
                  )
                }
              >
                <img src={"/" + p.id + ".webp"} alt="" />
                {p.name}
                {ids.includes(p.id) && <Check />}
              </button>
            ))}
          <p role="status">{msg}</p>
          <button
            className="primary"
            disabled={busy || !validSelection(ids, a.allowed)}
            onClick={async () => {
              set(true);
              if (db) {
                const { error } = await db.rpc("select_projects", {
                  choices: ids,
                });
                if (error)
                  setMsg(
                    "Could not save assignments. Refresh your account and try again.",
                  );
                await refresh();
              } else demo({ ...a, selected: ids });
              set(false);
            }}
          >
            Continue ({ids.length}/3) <ArrowRight size={17} />
          </button>
        </>
      ) : (
        <>
          <h1>My Zhixings</h1>
          <p>Choose a project to edit its public profile.</p>
          {items
            .filter((p) => a.selected.includes(p.id))
            .map((p) => (
              <Editor key={p.id} p={p} />
            ))}
        </>
      )}
    </section>
  );
}
