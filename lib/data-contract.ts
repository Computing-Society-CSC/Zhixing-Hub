// Public DTOs. Private lookup and authorization records live in leader-access.ts.
export type Id = string;
export const blocks = [
  "A",
  "B",
  "C",
  "D",
  "E",
  "F",
  "G",
  "H",
  "I",
  "J",
  "K",
  "L",
] as const;
export type Block = (typeof blocks)[number];
export type Weekday =
  | "Monday"
  | "Tuesday"
  | "Wednesday"
  | "Thursday"
  | "Friday"
  | "Saturday"
  | "Sunday";
export type Category = {
  id: Id;
  name:
    | "Varsities"
    | "Sports"
    | "Academics"
    | "Arts & Culture"
    | "Technology"
    | "Community"
    | "Environment";
};
export type InterestTag = { id: Id; name: string };
export type Person = { id: Id; name: string | null };
export type Track = { id: Id; projectId: Id; name: string };
export type ProjectMember = {
  id: Id;
  projectId: Id;
  trackId: Id | null;
  person: Person;
} & (
  | { role: "leader"; publicSchoolEmail: string | null }
  | { role: "supervisor" | "coach"; publicSchoolEmail?: never }
);
export type Meeting = {
  id: Id;
  projectId: Id;
  trackId: Id | null;
  groupId: Id | null;
  relation: "single" | "choice" | "series" | "extra" | "unknown";
  attendance: "required" | "optional" | null;
  level: string | null;
  blocks: Block[];
  day: Weekday | null;
  start: string | null;
  end: string | null;
  location: string | null;
};
export type Media = {
  id: Id;
  projectId: Id;
  kind: "cover" | "poster";
  path: string;
  alt: string | null;
};
export type ActivityImage = {
  id: Id;
  activityId: Id;
  path: string;
  alt: string | null;
};
type ActivityContent = {
  date: string;
  title: string;
  description: string;
  optionalLinks?: string[];
};
export type Activity = ActivityContent & {
  id: Id;
  projectId: Id;
  images: [ActivityImage, ...ActivityImage[]];
};
export type Project = {
  id: Id;
  name: string;
  about: string | null;
  cas: ("Activity" | "Creativity" | "Service")[];
  categories: Category[];
  interestTags: InterestTag[];
  requirements: string[];
  plan: string[];
  note: string | null;
  tracks: Track[];
  meetings: Meeting[];
  members: ProjectMember[];
  media: Media[];
  activities: Activity[];
};

// Inputs reference assets already scoped to this project by the server.
export type ActivityInput = ActivityContent & { imageIds: [Id, ...Id[]] };
export type LeaderPatch = {
  about?: string | null;
  requirements?: string[];
  interestTagIds?: Id[];
  coverIds?: Id[];
  posterIds?: Id[];
};

export function matchesBlocks(project: Project, selected: readonly Block[]) {
  return (
    selected.length === 0 ||
    project.meetings.some((m) => m.blocks.some((b) => selected.includes(b)))
  );
}
export function newestFirst(items: readonly Activity[]) {
  return [...items].sort(
    (a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id),
  );
}

function nonblank(v: unknown): v is string {
  return typeof v === "string" && v.trim().length > 0;
}
function strings(v: unknown): v is string[] {
  return Array.isArray(v) && v.every(nonblank);
}
function object(v: unknown): v is Record<string, unknown> {
  return (
    typeof v === "object" &&
    v !== null &&
    Object.getPrototypeOf(v) === Object.prototype
  );
}
function content(v: Record<string, unknown>) {
  if (
    !nonblank(v.date) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(v.date) ||
    !nonblank(v.title) ||
    !nonblank(v.description)
  )
    return false;
  const date = new Date(v.date);
  if (
    !Number.isFinite(date.valueOf()) ||
    date.toISOString().slice(0, 10) !== v.date
  )
    return false;
  const links = v.optionalLinks;
  return (
    links === undefined ||
    (strings(links) &&
      links.every((link) => /^https?:\/\//i.test(link) && URL.canParse(link)))
  );
}
export function isActivityInput(v: unknown): v is ActivityInput {
  return (
    object(v) &&
    Object.keys(v).every((k) =>
      ["date", "title", "description", "optionalLinks", "imageIds"].includes(k),
    ) &&
    content(v) &&
    strings(v.imageIds) &&
    v.imageIds.length > 0 &&
    new Set(v.imageIds).size === v.imageIds.length
  );
}
export function isLeaderPatch(v: unknown): v is LeaderPatch {
  if (!object(v) || !Object.keys(v).length) return false;
  return Object.entries(v).every(([key, value]) => {
    if (key === "about") return value === null || nonblank(value);
    if (key === "requirements") return strings(value);
    return (
      ["interestTagIds", "coverIds", "posterIds"].includes(key) &&
      strings(value) &&
      new Set(value).size === value.length
    );
  });
}

// Validate a typed, assembled read model before handing it to a client.
export function validateProject(p: Project) {
  const errors: string[] = [];
  const trackIds = new Set(p.tracks.map((t) => t.id));
  if (!nonblank(p.id) || !nonblank(p.name)) errors.push("identity");
  for (const terms of [p.categories, p.interestTags, p.tracks]) {
    if (
      terms.some((t) => !nonblank(t.id) || !nonblank(t.name)) ||
      new Set(terms.map((t) => t.id)).size !== terms.length
    )
      errors.push("invalid terms");
  }
  for (const group of [
    p.tracks,
    p.meetings,
    p.members,
    p.media,
    p.activities,
  ]) {
    if (new Set(group.map((x) => x.id)).size !== group.length)
      errors.push("duplicate ID");
    for (const x of group) {
      if (!nonblank(x.id) || x.projectId !== p.id)
        errors.push("project reference");
      if ("trackId" in x && x.trackId !== null && !trackIds.has(x.trackId))
        errors.push("track reference");
    }
  }
  for (const m of p.meetings) {
    if (
      (m.day !== null &&
        ![
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
          "Sunday",
        ].includes(m.day)) ||
      !["single", "choice", "series", "extra", "unknown"].includes(
        m.relation,
      ) ||
      ![null, "required", "optional"].includes(m.attendance)
    )
      errors.push("meeting");
    if (
      m.blocks.some((b) => !blocks.includes(b)) ||
      new Set(m.blocks).size !== m.blocks.length
    )
      errors.push("block");
    const clock = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
    if (
      [m.start, m.end].some((t) => t !== null && !clock.test(t)) ||
      (m.start !== null && m.end !== null && m.start >= m.end)
    )
      errors.push("time");
  }
  for (const member of p.members) {
    if (
      !nonblank(member.person.id) ||
      !["leader", "supervisor", "coach"].includes(member.role)
    )
      errors.push("member");
    if (
      member.role === "leader" &&
      member.publicSchoolEmail !== null &&
      !/^[^@\s]+@uwcchina\.org$/i.test(member.publicSchoolEmail)
    )
      errors.push("leader email");
    if (
      Object.keys(member.person).some((k) => k !== "name" && k !== "id") ||
      Object.keys(member).some(
        (k) =>
          ![
            "id",
            "projectId",
            "trackId",
            "person",
            "role",
            "publicSchoolEmail",
          ].includes(k),
      ) ||
      (member.role !== "leader" && "publicSchoolEmail" in member)
    )
      errors.push("private field");
  }
  for (const media of p.media) if (!nonblank(media.path)) errors.push("media");
  for (const a of p.activities) {
    if (
      !content(a) ||
      !a.images.length ||
      new Set(a.images.map((x) => x.id)).size !== a.images.length ||
      a.images.some(
        (x) => x.activityId !== a.id || !nonblank(x.id) || !nonblank(x.path),
      )
    )
      errors.push("activity");
  }
  return errors;
}
