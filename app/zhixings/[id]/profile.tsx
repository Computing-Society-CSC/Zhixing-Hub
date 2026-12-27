"use client";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  ArrowUpRight,
  X,
  Share2,
} from "lucide-react";
import { useRef, useState, useEffect } from "react";
import { slots } from "../../../lib/projects";
import { useHub, Save } from "../../provider";
import { Tags } from "../../directory";

export default function Profile({ id }: { id: string }) {
  const { items, account } = useHub();
  const p = items.find((p) => p.id === id)!;
  const poster = useRef<HTMLDialogElement>(null);
  const [label, set] = useState("Share");
  const [back, setBack] = useState("/#explore");
  useEffect(() => {
    const from = sessionStorage.getItem("fromCards");
    if (from && /^\/(saved)?(\?|#)/.test(from)) setBack(from);
    sessionStorage.removeItem("fromCards");
  }, []);
  return (
    <div className="wrap profile">
      <div className="bar">
        <Link href={back}>
          <ArrowLeft size={18} />
          {back.startsWith("/saved") ? "Saved Zhixings" : "Explore Zhixings"}
        </Link>
        <div className="tools">
          <button
            className="outline"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(location.href);
                set("Link copied");
              } catch {
                window.prompt("Copy this link", location.href);
              }
            }}
          >
            <Share2 size={16} />
            {label}
          </button>
          <Save id={id} />
        </div>
      </div>
      <div className="detail">
        <div>
          <img className="feature" src={"/" + id + ".webp"} alt={p.name} />
          <p className="eyebrow">{p.categories.join(" · ")}</p>
          <h1>{p.name}</h1>
          <Tags p={p} />
          <p>{p.about}</p>
          <h2>What you’ll do</h2>
          {p.plan.map((item, i) => (
            <div className="step" key={item}>
              <b>0{i + 1}</b>
              {item}
            </div>
          ))}
        </div>
        <aside className="panel">
          <h2>Meeting details</h2>
          {p.id === "dragon" ? (
            <p>
              <b>J + K</b> · Thursday 19:00–21:00
            </p>
          ) : (
            p.blocks.map((b) => (
              <div className="meeting" key={b}>
                <CalendarDays size={19} />
                Block {b} · {slots[b]}
              </div>
            ))
          )}
          <div className="meeting">
            <MapPin size={19} />
            {p.location}
          </div>
          {p.note && <p>{p.note}</p>}
          <hr />
          <h3>Interested in joining?</h3>
          <p>
            Use the school’s Zhixing sign-up form after the fair. Check with the
            project Leaders for current availability.
          </p>
          <button
            className="poster"
            onClick={() => poster.current?.showModal()}
          >
            <img src={"/posters/" + p.page + ".jpg"} alt="" />
            View recruitment poster <ArrowUpRight size={17} />
          </button>
          {account?.selected.includes(id) && (
            <Link href="/account">Edit in My Zhixings →</Link>
          )}
        </aside>
      </div>
      <dialog className="large" ref={poster}>
        <div className="bar">
          <b>{p.name}</b>
          <button
            aria-label="Close poster"
            onClick={() => poster.current?.close()}
          >
            <X />
          </button>
        </div>
        <a
          href={"/posters/" + p.page + ".jpg"}
          target="_blank"
          rel="noreferrer"
        >
          <img
            src={"/posters/" + p.page + ".jpg"}
            alt={p.name + " recruitment poster. Open full size."}
          />
        </a>
      </dialog>
    </div>
  );
}
