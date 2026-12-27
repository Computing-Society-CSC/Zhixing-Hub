"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { UserRound, Flag, ArrowRight } from "lucide-react";
import { db, preview } from "../lib/db";
import { schoolEmail } from "../lib/projects";
import { useHub, previewIds } from "./provider";

export default function Auth({ login = false }: { login?: boolean }) {
  const [leader, role] = useState(false),
    [email, setEmail] = useState(""),
    [busy, setBusy] = useState(false),
    [msg, setMsg] = useState("");
  const { refresh, demo } = useHub();
  const router = useRouter();
  return (
    <section className="wrap auth">
      <div className="visual">
        <img src="/kayaking.webp" alt="Students kayaking at sunset" />
        <h2>
          Learning by doing.
          <br />
          Together.
        </h2>
      </div>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (!schoolEmail(email)) {
            setMsg("Enter your @uwcchina.org school email.");
            return;
          }
          if (!db) {
            setMsg(
              "School email registration is offline. No details were submitted.",
            );
            return;
          }
          setBusy(true);
          setMsg("");
          const password = String(
            new FormData(e.currentTarget).get("password"),
          );
          const credentials = { email: email.trim().toLowerCase(), password };
          try {
            const { data, error } = login
              ? await db.auth.signInWithPassword(credentials)
              : await db.auth.signUp({
                  ...credentials,
                  options: {
                    data: { role: leader ? "leader" : "student" },
                    emailRedirectTo: location.origin + "/account",
                  },
                });
            if (error) throw error;
            if (!data.session) {
              setMsg(
                "Check your school inbox for a confirmation link. If you already have an account, log in.",
              );
              return;
            }
            await refresh();
            router.replace("/account");
          } catch (err) {
            setMsg(
              err instanceof Error
                ? err.message
                : "Unable to connect. Try again.",
            );
          } finally {
            setBusy(false);
          }
        }}
      >
        <div className="eyebrow">ZHIXING HUB</div>
        <h1>{login ? "Welcome back" : "Create your account"}</h1>
        <p>
          {login
            ? "Log in with your school email."
            : "Choose how you’ll use Zhixing Hub."}
        </p>
        {(!login || preview) && (
          <div className="roles">
            {["Student", "Leader"].map((name, i) => (
              <button
                key={name}
                type="button"
                aria-pressed={leader === !!i}
                onClick={() => role(!!i)}
              >
                {i ? <Flag /> : <UserRound />}
                {name}
              </button>
            ))}
          </div>
        )}
        {leader && (
          <p>
            After school confirmation, choose 1–3 Zhixings from your approved
            assignments.
          </p>
        )}
        <label>
          School email
          <input
            type="email"
            autoComplete="email"
            required
            placeholder="you@uwcchina.org"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        {db && (
          <label>
            Password
            <input
              name="password"
              required
              type="password"
              minLength={login ? 1 : 10}
              autoComplete={login ? "current-password" : "new-password"}
              placeholder="At least 10 characters"
            />
          </label>
        )}
        {msg && <p role="status">{msg}</p>}
        <button className="primary" disabled={busy}>
          {busy ? "Please wait…" : login ? "Log in" : "Register"}
          <ArrowRight size={18} />
        </button>
        {!db && (
          <div className="preview">
            School email is not connected.{" "}
            {preview && (
              <>
                Try a sample account without submitting an email.
                <button
                  type="button"
                  onClick={() => {
                    demo({
                      email: "Sample " + (leader ? "Leader" : "Student"),
                      leader,
                      allowed: leader ? previewIds : [],
                      selected: [],
                    });
                    router.push("/account");
                  }}
                >
                  Preview as {leader ? "Leader" : "Student"} →
                </button>
              </>
            )}
          </div>
        )}
        <p>
          {login ? "New to Zhixing Hub?" : "Already have an account?"}{" "}
          <Link href={login ? "/register" : "/login"}>
            {login ? "Register" : "Log in"}
          </Link>
        </p>
      </form>
    </section>
  );
}
