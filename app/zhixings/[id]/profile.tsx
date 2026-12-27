"use client";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  Maximize2,
  Users,
  ListChecks,
  History,
  ImageIcon,
  X,
  Share2,
} from "lucide-react";
import { useRef, useState, useEffect } from "react";
import { slots, type Project } from "../../../lib/projects";
import { useHub, Save } from "../../provider";
import { Tags } from "../../directory";

const activityDate = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "long",
  timeZone: "UTC",
});

function Timeline({ activities }: { activities: Project["activities"] }) {
  const entries = [...activities].sort((a, b) => b.date.localeCompare(a.date));
  return (
    <section className="timeline">
      <h2>
        <History size={22} />
        Activity timeline
      </h2>
      {!entries.length && <p>No activities have been posted yet.</p>}
      {entries.map((entry) => (
        <article key={entry.id}>
          <time dateTime={entry.date}>
            {activityDate.format(new Date(entry.date))}
          </time>
          <h3>{entry.title}</h3>
          <p>{entry.description}</p>
          <div className="activity-images">
            {entry.images.map((src, index) => (
              <img
                key={src}
                src={src}
                alt={entry.title + " — photo " + (index + 1)}
                loading="lazy"
              />
            ))}
          </div>
          {entry.optionalLinks?.map((url) => (
            <a key={url} href={url}>
              {url}
            </a>
          ))}
        </article>
      ))}
    </section>
  );
}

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
        <div className="profile-cover">
          <img className="feature" src={"/" + id + ".webp"} alt={p.name} />
          <div className="profile-summary">
            <div className="profile-categories">{p.categories.join(" · ")}</div>
            <h1>{p.name}</h1>
            <Tags p={p} />
            {p.interestTags.length > 0 && <p>{p.interestTags.join(" · ")}</p>}
            <section className="schedule">
              <h2>Meeting time &amp; location</h2>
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
            </section>
          </div>
        </div>
        <div className="profile-story">
          <section>
            <h2>Introduction</h2>
            <p>{p.about}</p>
            {p.plan.length > 0 && (
              <>
                <h3>What you’ll do</h3>
                <ul>
                  {p.plan.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </>
            )}
          </section>
          <section className="requirements">
            <h2>
              <ListChecks size={23} />
              Participation requirements
            </h2>
            {p.requirements.length ? (
              <ul>
                {p.requirements.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : (
              <p>Requirements have not been listed yet.</p>
            )}
          </section>
          <Timeline activities={p.activities} />
        </div>
        <aside>
          <section className="project-team">
            <h2>
              <Users size={21} /> Project team
            </h2>
            <h3>{p.leaderLabel}</h3>
            {p.leaders.length ? (
              p.leaders.map((leader) => (
                <div key={leader.schoolEmail ?? leader.name}>
                  {leader.name}
                  {leader.schoolEmail && (
                    <a href={"mailto:" + leader.schoolEmail}>
                      {leader.schoolEmail}
                    </a>
                  )}
                </div>
              ))
            ) : (
              <p>Leaders have not been listed yet.</p>
            )}
            <h3>Supervisors</h3>
            <p>
              {p.supervisors.map((person) => person.name).join(", ") ||
                "Supervisors have not been listed yet."}
            </p>
          </section>
          <section className="recruitment">
            <h2>
              <ImageIcon size={21} />
              Recruitment poster
            </h2>
            <button
              className="poster"
              aria-label="Enlarge recruitment poster"
              onClick={() => poster.current?.showModal()}
            >
              <img
                src={"/posters/" + p.page + ".jpg"}
                alt={p.name + " recruitment poster"}
              />
              <Maximize2 size={18} />
            </button>
            <h3>Interested in joining?</h3>
            <p>
              Use the school’s Zhixing sign-up form after the fair. Check with
              the project leaders for current availability.
            </p>
            {account?.selected.includes(id) && (
              <Link href="/account">Edit in My Zhixings →</Link>
            )}
          </section>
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
