"use client";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  Search,
  Layers,
  ChevronLeft,
  ChevronRight,
  MapPin,
  LayoutGrid,
  Trophy,
  Volleyball,
  GraduationCap,
  Palette,
  Cpu,
  HandHeart,
  Leaf,
  SlidersHorizontal,
  ChevronDown,
  CalendarDays,
  X,
  Check,
  ArrowUpRight,
} from "lucide-react";
import { useHub, Save } from "./provider";
import { categories, strands, slots, matches, Project } from "../lib/projects";

const slides = [
  ["lake", "Kuncheng Lake", "kayaking"],
  ["orchestra", "CSC Orchestra", "orchestra"],
  ["climbing", "Climbing Wall", "climbing"],
  ["dance", "Chinese Performing Arts", "dance"],
];
const icons = [
  LayoutGrid,
  Trophy,
  Volleyball,
  GraduationCap,
  Palette,
  Cpu,
  HandHeart,
  Leaf,
];
const toggle = (list: string[], v: string) =>
  list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
function Hero({
  query,
  onQuery,
}: {
  query: string;
  onQuery: (s: string) => void;
}) {
  const [i, slide] = useState(0);
  const [image, name, id] = slides[i];
  return (
    <section className="hero">
      <img
        key={image}
        className={"scene " + image}
        src={"/" + image + ".webp"}
        fetchPriority="high"
        alt={name}
      />
      <div className="wrap">
        <div className="intro">
          <div className="eyebrow">
            <span /> UWC CHANGSHU CHINA <b>·</b> 2026–27
          </div>
          <h1>
            Find your{" "}
            <em>
              Zhixing
              <svg viewBox="0 0 300 23" preserveAspectRatio="none" aria-hidden>
                <path
                  d="M2 19 Q108 -8 294 11 Q302 15 295 16 Q143 7 6 23Z"
                  fill="#ffb53d"
                />
              </svg>
            </em>
          </h1>
          <p>
            Zhixings are student-led activities at UWC Changshu China. Find a
            team, learn a skill or serve your community.
          </p>
        </div>
        <form
          className="search"
          onSubmit={(e) => {
            e.preventDefault();
            document.getElementById("explore")?.scrollIntoView();
          }}
        >
          <Search size={23} />
          <input
            type="search"
            aria-label="Search Zhixings"
            value={query}
            placeholder="Search Zhixings or interests"
            onChange={(e) => onQuery(e.target.value)}
          />
          <button className="primary">Search</button>
        </form>
        <div className="slider">
          <Link href={"/zhixings/" + id}>
            <MapPin size={16} />
            {name}
          </Link>
          <button
            aria-label="Previous photo"
            onClick={() => slide((i + slides.length - 1) % slides.length)}
          >
            <ChevronLeft />
          </button>
          <button
            aria-label="Next photo"
            onClick={() => slide((i + 1) % slides.length)}
          >
            <ChevronRight />
          </button>
        </div>
      </div>
    </section>
  );
}
export function Tags({ p }: { p: Project }) {
  return (
    <div className="tags">
      {p.cas.map((s) => (
        <span className={s} key={s}>
          {s}
        </span>
      ))}
    </div>
  );
}
function Card({ p }: { p: Project }) {
  return (
    <article className="card">
      <Link
        href={"/zhixings/" + p.id}
        onNavigate={() =>
          sessionStorage.setItem(
            "fromCards",
            location.pathname + location.search + "#explore",
          )
        }
      >
        <div className="cover">
          <img src={"/" + p.id + ".webp"} alt="" />
        </div>
        <h3>
          {p.name}
          <ArrowUpRight size={18} />
        </h3>
        <Tags p={p} />
        <div className="time">
          <CalendarDays size={16} />
          {p.blocks.map((b) => slots[b].slice(0, 3)).join(" · ")}{" "}
          {p.blocks.length === 1
            ? slots[p.blocks[0]].split(" ")[1]
            : " · " + p.blocks.join(" & ")}
        </div>
      </Link>
      <Save id={p.id} />
    </article>
  );
}
export default function Directory({
  savedOnly = false,
}: {
  savedOnly?: boolean;
}) {
  const { items, saved } = useHub();
  const [q, query] = useState(""),
    [cats, setCats] = useState<string[]>([]),
    [cas, setCas] = useState<string[]>([]),
    [blocks, setBlocks] = useState<string[]>([]);
  const [open, setOpen] = useState(false),
    [grouped, group] = useState(false);
  const pop = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (location.search) {
      const params = new URLSearchParams(location.search);
      query(params.get("q") || "");
      setCats(params.getAll("category"));
      setCas(params.getAll("cas"));
      setBlocks(params.getAll("block"));
    }
    const close = (e: Event) => {
      if (!pop.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", esc);
    };
  }, []);
  function change(text = q, cs = cats, ss = cas, bs = blocks) {
    query(text);
    setCats(cs);
    setCas(ss);
    setBlocks(bs);
    const url = new URL(location.href);
    url.search = "";
    if (text) url.searchParams.set("q", text);
    for (const [k, values] of Object.entries({
      category: cs,
      cas: ss,
      block: bs,
    }))
      for (const v of values) url.searchParams.append(k, v);
    window.history.replaceState(null, "", url);
  }
  const clear = () => {
    change("", [], [], []);
    group(false);
  };
  const results = items.filter(
    (p) =>
      (!savedOnly || saved.includes(p.id)) && matches(p, q, cats, cas, blocks),
  );
  const active = q || cats.length || cas.length || blocks.length;
  const strandOptions = strands.map((s) => (
    <button
      key={s}
      aria-pressed={cas.includes(s)}
      onClick={() => change(q, cats, toggle(cas, s))}
    >
      <i className={s} />
      {s}
      {cas.includes(s) && <Check size={16} />}
    </button>
  ));
  return (
    <>
      {!savedOnly && <Hero query={q} onQuery={(v) => change(v)} />}
      <section id="explore" className="wrap directory">
        <div className="bar">
          <h2>{savedOnly ? "Saved Zhixings" : "Explore Zhixings"}</h2>
          <div className="tools">
            <div ref={pop} className="drop">
              <button
                className="outline"
                aria-expanded={open}
                onClick={() => setOpen(!open)}
              >
                <Layers size={17} />
                {cas.length ? cas.join(" + ") : "CAS strand"}
                <ChevronDown size={16} />
              </button>
              {open && (
                <div className="options">
                  {strandOptions}
                  <button
                    onClick={() => {
                      change(q, cats, []);
                      setOpen(false);
                    }}
                  >
                    All strands
                  </button>
                </div>
              )}
            </div>
            <button
              className="outline"
              onClick={() => dialog.current?.showModal()}
            >
              <SlidersHorizontal size={17} />
              Filters{blocks.length ? " (" + blocks.length + ")" : ""}
            </button>
          </div>
        </div>
        <div className="categories">
          {["All", ...categories].map((c, i) => {
            const Icon = icons[i];
            return (
              <button
                key={c}
                aria-pressed={i === 0 ? !cats.length : cats.includes(c)}
                onClick={() => change(q, i === 0 ? [] : toggle(cats, c))}
              >
                <Icon />
                {c}
              </button>
            );
          })}
        </div>
        {savedOnly && <p>Bookmarks are saved on this device.</p>}
        {!!active && (
          <div className="filters">
            <strong>{results.length} results</strong>
            {q && (
              <button onClick={() => change("")}>
                “{q}” <X size={14} />
              </button>
            )}
            {blocks.map((b) => (
              <button
                key={b}
                onClick={() => change(q, cats, cas, toggle(blocks, b))}
              >
                Block {b}
                <X size={14} />
              </button>
            ))}
            <button onClick={clear}>Clear all</button>
          </div>
        )}
        {results.length ? (
          grouped ? (
            (cats.length ? cats : categories).map((c) => {
              const section = results.filter((p) => p.categories.includes(c));
              return section.length ? (
                <section key={c} className="group">
                  <h2>{c}</h2>
                  <div className="grid">
                    {section.map((p) => (
                      <Card key={p.id} p={p} />
                    ))}
                  </div>
                </section>
              ) : null;
            })
          ) : (
            <div
              className="grid"
              key={cats.join() + cas.join() + blocks.join()}
            >
              {results.map((p) => (
                <Card key={p.id} p={p} />
              ))}
            </div>
          )
        ) : (
          <div className="empty">
            {savedOnly && !saved.length ? (
              <>
                <h3>No saved Zhixings yet</h3>
                <Link href="/#explore">Explore the directory</Link>
              </>
            ) : (
              <>
                <h3>No matching Zhixings</h3>
                <button onClick={clear}>Clear search and filters</button>
              </>
            )}
          </div>
        )}
      </section>
      {!savedOnly && (
        <section id="about">
          <div className="wrap">
            <div className="eyebrow">知行 · LEARNING BY DOING</div>
            <h2>What is a Zhixing?</h2>
            <p>
              At UWC Changshu China, students lead weekly groups where
              classmates practise a craft, train together or take on a community
              project. A single Zhixing can span several strands of Creativity,
              Activity and Service (CAS).
            </p>
            <div className="guides">
              {strands.map((s, i) => {
                const Icon = [Palette, Volleyball, HandHeart][i];
                return (
                  <button
                    key={s}
                    onClick={() => {
                      change("", [], [s], []);
                      document.getElementById("explore")?.scrollIntoView();
                    }}
                  >
                    <Icon size={26} className={s} />
                    <b>
                      {s} <ArrowUpRight size={18} />
                    </b>
                    <span>
                      {
                        [
                          "Compose a track in CSC Studio or build a website with Computing Society.",
                          "Train with a varsity team or learn to paddle on Kuncheng Lake.",
                          "Share sign language skills or help protect local birds.",
                        ][i]
                      }
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}
      <dialog ref={dialog} aria-label="Filter Zhixings">
        <div className="bar">
          <h2>Filters</h2>
          <button
            aria-label="Close filters"
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
        </div>
        <label className="group-toggle">
          <input
            type="checkbox"
            checked={grouped}
            onChange={(e) => group(e.target.checked)}
          />
          Group results into category sections
        </label>
        <h3>Categories</h3>
        <div className="choices">
          {categories.map((c) => (
            <button
              key={c}
              aria-pressed={cats.includes(c)}
              onClick={() => change(q, toggle(cats, c))}
            >
              {c}
            </button>
          ))}
        </div>
        <h3>CAS strand</h3>
        <div className="choices">{strandOptions}</div>
        <h3>Meeting blocks</h3>
        <div className="choices blocks">
          {Object.entries(slots).map(([b, time]) => (
            <button
              key={b}
              aria-pressed={blocks.includes(b)}
              onClick={() => change(q, cats, cas, toggle(blocks, b))}
            >
              {b} · {time}
            </button>
          ))}
        </div>
        <div className="bar">
          <button onClick={clear}>Clear all</button>
          <button className="primary" onClick={() => dialog.current?.close()}>
            Show {results.length} results
          </button>
        </div>
      </dialog>
    </>
  );
}
