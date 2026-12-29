import type { Project, Activity, Meeting } from "../lib/data-contract";

const session: Meeting = {
  id: "example-a",
  projectId: "example",
  trackId: "intro",
  groupId: "example-times",
  relation: "choice",
  attendance: null,
  level: "Beginner",
  day: "Monday",
  start: "16:30",
  end: "17:30",
  blocks: ["A"],
  location: "Studio",
};
function event(id: string, date: string): Activity {
  return {
    id,
    date,
    projectId: "example",
    title: "Open studio",
    description: "Teams presented their work.",
    images: [
      {
        id: id + "-photo",
        activityId: id,
        path: "events/" + id + ".webp",
        alt: null,
      },
    ],
  };
}
export const example: Project = {
  id: "example",
  name: "Example Workshop",
  about: "A student workshop.",
  cas: ["Creativity"],
  categories: [{ id: "technology", name: "Technology" }],
  interestTags: [{ id: "design", name: "Design" }],
  requirements: [],
  plan: [],
  note: null,
  tracks: [
    { id: "intro", projectId: "example", name: "Beginner" },
    { id: "advanced", projectId: "example", name: "Advanced" },
  ],
  meetings: [
    session,
    {
      ...session,
      id: "example-jk",
      day: "Thursday",
      blocks: ["J", "K"],
      start: "19:00",
      end: "21:00",
      trackId: "advanced",
      level: "Advanced",
      location: null,
    },
  ],
  members: [
    {
      id: "m1",
      projectId: "example",
      trackId: "intro",
      role: "leader",
      person: { id: "p1", name: "Sample Leader" },
      publicSchoolEmail: null,
    },
    {
      id: "m2",
      projectId: "example",
      trackId: null,
      role: "supervisor",
      person: { id: "p2", name: "Example Supervisor" },
    },
  ],
  media: [
    {
      id: "cover",
      projectId: "example",
      kind: "cover",
      path: "covers/example.webp",
      alt: null,
    },
    {
      id: "poster",
      projectId: "example",
      kind: "poster",
      path: "posters/example.jpg",
      alt: null,
    },
  ],
  activities: [event("first", "2026-04-10"), event("second", "2026-10-12")],
};
export const incomplete: Project = {
  id: "partial",
  name: "Example Team",
  about: null,
  cas: [],
  categories: [],
  interestTags: [],
  requirements: [],
  plan: [],
  note: null,
  tracks: [],
  members: [],
  media: [],
  activities: [],
  meetings: [
    {
      ...session,
      projectId: "partial",
      id: "off-grid",
      blocks: [],
      start: "16:40",
      end: "17:40",
      day: "Friday",
      location: null,
      trackId: null,
      groupId: null,
      relation: "unknown",
      level: null,
    },
  ],
};
