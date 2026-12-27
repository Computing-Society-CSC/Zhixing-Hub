"use client";
import { createContext, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bookmark, Menu, X, UserRound, Heart } from "lucide-react";
import { db, preview } from "../lib/db";
import { projects, Project } from "../lib/projects";

export type Account = {
  email: string;
  leader: boolean;
  allowed: string[];
  selected: string[];
};
export type Edit = Pick<Project, "id" | "about" | "location">;
type State = {
  account: Account | null;
  ready: boolean;
  refresh: () => Promise<void>;
  demo: (a: Account | null) => void;
  items: Project[];
  update: (e: Edit) => Promise<void>;
  saved: string[];
  toggle: (id: string) => void;
};
const Context = createContext<State>(null!);
export const useHub = () => useContext(Context);
export const previewIds = ["computing", "orchestra", "climbing", "birds"];
export function Provider({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [menu, setMenu] = useState(false),
    [saved, setSaved] = useState<string[]>([]),
    [ready, setReady] = useState(false);
  const [account, setAccount] = useState<Account | null>(null),
    [edits, setEdits] = useState<Edit[]>([]);
  const [error, setError] = useState("");
  async function refresh() {
    if (!db) return;
    const {
      data: { user },
    } = await db.auth.getUser();
    if (
      !user?.email_confirmed_at ||
      !user.email?.toLowerCase().endsWith("@uwcchina.org")
    )
      setAccount(null);
    else {
      const { data, error } = await db
        .from("leader_access")
        .select("allowed,selected")
        .eq("user_id", user.id)
        .maybeSingle();
      if (error) setError("Could not load Leader permissions. Please reload.");
      setAccount({
        email: user.email,
        leader: !!data || user.user_metadata.role === "leader",
        allowed: data?.allowed ?? [],
        selected: data?.selected ?? [],
      });
    }
    setReady(true);
  }
  useEffect(() => {
    setSaved(JSON.parse(localStorage.getItem("saved") || "[]"));
    if (!db) {
      if (preview) {
        setAccount(JSON.parse(sessionStorage.getItem("account") || "null"));
        setEdits(JSON.parse(sessionStorage.getItem("edits") || "[]"));
      }
      setReady(true);
      return;
    }
    db.from("project_edits")
      .select("id,about,location")
      .then(({ data, error }) => {
        if (data) setEdits(data);
        if (error)
          setError(
            "Showing the original directory. Updates could not be loaded.",
          );
      });
    const { data } = db.auth.onAuthStateChange(() => {
      setTimeout(refresh, 0);
    });
    return () => data.subscription.unsubscribe();
  }, []);
  useEffect(() => setMenu(false), [path]);
  function demo(a: Account | null) {
    if (!preview) return;
    sessionStorage.setItem("account", JSON.stringify(a));
    setAccount(a);
  }
  function toggle(id: string) {
    const next = saved.includes(id)
      ? saved.filter((x) => x !== id)
      : [...saved, id];
    setSaved(next);
    localStorage.setItem("saved", JSON.stringify(next));
  }
  async function update(e: Edit) {
    if (!account?.selected.includes(e.id)) throw Error("Project not assigned.");
    if (db) {
      const { error } = await db
        .from("project_edits")
        .upsert(e)
        .select()
        .single();
      if (error)
        throw Error("Update failed. Check your permissions and try again.");
    } else if (!preview) throw Error("No database configured.");
    setEdits((prev) => {
      const next = [...prev.filter((x) => x.id !== e.id), e];
      if (preview) sessionStorage.setItem("edits", JSON.stringify(next));
      return next;
    });
  }
  const items = projects.map((p) => ({
    ...p,
    ...edits.find((e) => e.id === p.id),
  }));
  const home = path === "/";
  return (
    <Context.Provider
      value={{ account, ready, refresh, demo, items, update, saved, toggle }}
    >
      <header>
        <div className="wrap top">
          <Link className="brand" href="/" onClick={() => setMenu(false)}>
            <img src="/uwc.png" alt="UWC Changshu China" />
            <span>Zhixing Hub</span>
          </Link>
          <nav className={menu ? "open" : ""} onClick={() => setMenu(false)}>
            <Link className={home ? "current" : ""} href="/">
              Home
            </Link>
            <Link
              className={path.startsWith("/zhixings") ? "current" : ""}
              href="/#explore"
            >
              Explore
            </Link>
            <Link href="/#about">About</Link>
            <Link className={path === "/saved" ? "current" : ""} href="/saved">
              <Bookmark size={17} />
              Saved{saved.length ? " (" + saved.length + ")" : ""}
            </Link>
            {!account && (
              <Link className="mobile-login" href="/login">
                Log in
              </Link>
            )}
          </nav>
          <div className="actions">
            {account ? (
              <Link className="primary" href="/account">
                <UserRound size={17} />
                {account.leader ? "My Zhixings" : "Account"}
              </Link>
            ) : (
              <>
                <Link href="/login">Log in</Link>
                <Link className="primary" href="/register">
                  Register
                </Link>
              </>
            )}
            <button
              aria-label="Toggle navigation"
              aria-expanded={menu}
              className="menu"
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      {error && <p role="alert">{error}</p>}
      {preview && account && (
        <div className="notice">
          Local preview · Sample account · Changes stay in this tab
        </div>
      )}
      <main>{children}</main>
      <footer>
        <div className="wrap">
          <span>© 2026–27 Zhixing Hub · UWC Changshu China</span>
          <span>
            Built with <Heart size={15} color="teal" /> by{" "}
            <img src="/society.png" alt="Computing Society" />
          </span>
        </div>
      </footer>
    </Context.Provider>
  );
}
export function Save({ id }: { id: string }) {
  const { saved, toggle } = useHub();
  const active = saved.includes(id);
  return (
    <button
      className={"save " + (active ? "active" : "")}
      aria-label={active ? "Remove from saved" : "Save Zhixing"}
      aria-pressed={active}
      onClick={() => toggle(id)}
    >
      <Bookmark size={19} fill={active ? "currentColor" : "none"} />
    </button>
  );
}
