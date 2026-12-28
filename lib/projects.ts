export const categories = [
  "Varsities",
  "Sports",
  "Academics",
  "Arts & Culture",
  "Technology",
  "Community",
  "Environment",
];
export const strands = ["Creativity", "Activity", "Service"];
export const slots: Record<string, string> = {
  A: "Monday 16:30–17:30",
  B: "Monday 19:00–20:00",
  C: "Monday 20:10–21:10",
  D: "Tuesday 16:10–17:10",
  E: "Tuesday 19:00–20:00",
  F: "Tuesday 20:10–21:10",
  G: "Wednesday 14:30–15:30",
  H: "Wednesday 16:30–17:30",
  I: "Thursday 16:10–17:10",
  J: "Thursday 19:00–20:00",
  K: "Thursday 20:10–21:10",
  L: "Friday 15:30–17:30",
};
type ProjectLeader = { name: string; schoolEmail: string | null };
type ProjectSupervisor = { name: string };
type ProjectActivity = {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  description: string;
  images: [string, ...string[]];
  optionalLinks?: string[];
};
type ProjectDetails = {
  requirements: string[];
  leaders: ProjectLeader[];
  leaderLabel: "Leaders" | "Captains" | "Contacts";
  supervisors: ProjectSupervisor[];
  interestTags: string[];
  activities: ProjectActivity[];
};

function project(
  id: string,
  name: string,
  page: number,
  categories: string[],
  cas: string[],
  blocks: string,
  location: string,
  about: string,
  plan: string[],
  note = "",
  {
    requirements = [],
    leaders = [],
    leaderLabel = "Leaders",
    supervisors = [],
    interestTags = [],
    activities = [],
  }: Partial<ProjectDetails> = {},
) {
  return {
    id,
    name,
    page,
    categories,
    cas,
    blocks: blocks.split(""),
    location,
    about,
    plan,
    note,
    requirements,
    leaders,
    leaderLabel,
    supervisors,
    interestTags,
    activities,
  };
}
export const projects = [
  project(
    "basketball",
    "Boys’ Basketball Varsity",
    15,
    ["Varsities", "Sports"],
    ["Activity"],
    "CH",
    "Sports Hall",
    "Join a competitive team representing UWC Changshu China. Develop your footwork, shooting and defensive skills through regular practice and friendly games.",
    [
      "Team tryouts and fundamentals",
      "Dribbling, stamina and shooting drills",
      "Match preparation and tournament play",
    ],
    "Both sessions are listed in the timetable. Confirm practice times with the team before joining.",
    {
      requirements: ["Tryouts take place in the first week."],
      leaders: [
        { name: "Zihan (Oscar) Chen", schoolEmail: null },
        { name: "Lennard Wigo", schoolEmail: null },
      ],
    },
  ),
  project(
    "orchestra",
    "CSC Orchestra",
    74,
    ["Arts & Culture", "Community"],
    ["Creativity", "Service"],
    "B",
    "6323",
    "Play classical music with students across campus. The orchestra rehearses for Winterfest and the One World Concert and brings live music to audiences beyond school.",
    ["Ensemble rehearsal", "Campus performances", "Community concerts"],
    "",
    {
      leaders: [
        { name: "Carter Weng", schoolEmail: null },
        { name: "Renee Cheng", schoolEmail: null },
        { name: "Riley Symonette", schoolEmail: "rsymonette25@uwcchina.org" },
        { name: "Zoie Wang", schoolEmail: "zwang25@uwcchina.org" },
      ],
      supervisors: [{ name: "Douglas Sillett" }],
    },
  ),
  project(
    "climbing",
    "Rock Climbing",
    28,
    ["Sports"],
    ["Activity"],
    "DG",
    "Climbing Wall",
    "Find a route up the wall with support from other climbers. Practise balance, foot placement and communication as you take on more demanding climbs.",
    [
      "Meet your climbing partners",
      "Practise technique on the wall",
      "Work through challenging routes",
    ],
    "Choose D for beginners or G for intermediate climbers.",
    { requirements: ["All climbing equipment is provided."] },
  ),
  project(
    "computing",
    "Computing Society",
    30,
    ["Academics", "Technology", "Community"],
    ["Creativity", "Service"],
    "A",
    "2144",
    "Learn Python from scratch or join the advanced track to build a web application. Both groups turn ideas into working projects. Beginners are welcome.",
    [
      "Try coding and choose a track",
      "Learn Python or build a web interface and API",
      "Present your project on demo day",
    ],
    "",
    {
      // Recruitment poster, Book Master page 30.
      requirements: [
        "The beginner track requires no coding experience.",
        "The advanced track assumes familiarity with basic programming.",
      ],
      leaders: [
        { name: "Hongyu (Andy) Lu", schoolEmail: "hylu25@uwcchina.org" },
        { name: "Shouzhong (Leo) Bai", schoolEmail: "szbai25@uwcchina.org" },
      ],
      supervisors: [{ name: "David Olalekan Afolabi" }],
    },
  ),
  project(
    "kayaking",
    "Kayaking",
    59,
    ["Sports", "Environment"],
    ["Activity"],
    "DI",
    "Kuncheng Lake / Swimming Pool",
    "Explore the islands of Kuncheng Lake with a team of paddlers. Start with safety and balance, then build endurance on longer outings.",
    [
      "Water safety and balance",
      "Paddling practice around campus",
      "Island trips and team races",
    ],
    "",
    {
      requirements: [
        "Choose Block D for beginners or Block I for intermediate paddlers.",
      ],
      leaders: [
        { name: "Yinuo (Chloe) Tao", schoolEmail: null },
        { name: "Xuetong (Amy) Zhai", schoolEmail: null },
        { name: "Liming (Leo) Yang", schoolEmail: null },
        { name: "Alex Martinov Kirichev", schoolEmail: null },
      ],
    },
  ),
  project(
    "birds",
    "Bird Conservation",
    17,
    ["Environment", "Academics", "Community"],
    ["Service"],
    "H",
    "1126",
    "Observe local birds and share what you learn with the school community. Discover how different species use the habitats around campus.",
    [
      "Identify local species",
      "Observe behaviour in the field",
      "Share conservation ideas",
    ],
    "",
    {
      leaderLabel: "Contacts",
      leaders: [
        { name: "Jiuyi (Jojo) Zhang", schoolEmail: "jyzhang25@uwcchina.org" },
        { name: "Sihan (Max) Chen", schoolEmail: "shchen25@uwcchina.org" },
        { name: "Wen (Michael) Ye", schoolEmail: "wye24@uwcchina.org" },
      ],
    },
  ),
  project(
    "dance",
    "Chinese Performing Arts",
    25,
    ["Arts & Culture"],
    ["Creativity", "Activity"],
    "B",
    "Dance Studio",
    "Explore classical Chinese dance and ethnic folk dance. Connect the movements you learn in the studio with their cultural origins.",
    ["Explore dance traditions", "Practise choreography", "Perform together"],
    "",
    {
      leaders: [
        { name: "Jianing (Joy) Xie", schoolEmail: "jnxie24@uwcchina.org" },
        { name: "Xinrui (Verity) Zhou", schoolEmail: "xrzhou24@uwcchina.org" },
      ],
    },
  ),
  project(
    "studio",
    "CSC Studio",
    31,
    ["Technology", "Arts & Culture"],
    ["Creativity", "Service"],
    "J",
    "6323",
    "Record, produce and mix original music for campus musicians. Work across sound and visual design to put together a collection of student tracks.",
    [
      "Set up the studio",
      "Record and mix student music",
      "Design a physical release",
    ],
    "",
    {
      leaderLabel: "Contacts",
      leaders: [
        { name: "Harry", schoolEmail: null },
        { name: "Jack", schoolEmail: null },
        { name: "Michelle", schoolEmail: null },
      ],
    },
  ),
  project(
    "badminton",
    "Mixed Badminton Varsity",
    11,
    ["Varsities", "Sports"],
    ["Activity"],
    "F",
    "Sports Hall",
    "Build strength and court skills as part of a mixed competitive team. Alternate conditioning with practice games and match preparation.",
    ["Strength training", "Team practice", "Friendly matches"],
    "",
    {
      requirements: [
        "Students of all skill levels are welcome. Training groups are assigned by level.",
      ],
      leaders: [
        { name: "Haojia Hu", schoolEmail: "hjhu24@uwcchina.org" },
        { name: "Harry Cao", schoolEmail: "cxcao24@uwcchina.org" },
      ],
    },
  ),
  project(
    "sign",
    "Sign by Side",
    84,
    ["Community", "Academics"],
    ["Service"],
    "H",
    "1225",
    "Learn sign language together and explore Deaf culture. Practise communicating with classmates and introduce others to signing.",
    [
      "Group sign language practice",
      "Explore Deaf culture",
      "Share signing skills",
    ],
    "",
    {
      leaders: [
        { name: "Hening (Angel) Gao", schoolEmail: "hngao24@uwcchina.org" },
        {
          name: "Alesia-Maria (Alesia) Iancau",
          schoolEmail: "aiancau25@uwcchina.org",
        },
        { name: "Zihan (Harper) Wang", schoolEmail: "zhwang24@uwcchina.org" },
      ],
    },
  ),
  project(
    "gardening",
    "Gardening",
    48,
    ["Environment", "Community"],
    ["Service", "Activity"],
    "G",
    "Greenhouse",
    "Grow seasonal vegetables and flowers in the school garden. Care for the greenhouse and help run open gardening sessions.",
    [
      "Visit an eco-farm",
      "Plant and maintain seasonal crops",
      "Host a campus gardening day",
    ],
    "",
    {
      leaders: [
        { name: "Miao (Muiky) He", schoolEmail: null },
        { name: "Kei On (Angel) Wu", schoolEmail: null },
        { name: "Chi (Eva) Zhang", schoolEmail: null },
        { name: "Wen (Michael) Ye", schoolEmail: null },
      ],
    },
  ),
  project(
    "dragon",
    "Dragon & Lion Dance",
    34,
    ["Arts & Culture", "Sports"],
    ["Creativity", "Activity"],
    "JK",
    "Sports Hall",
    "Work together to bring the dragon and lion to life. Combine rhythm, movement and teamwork in a traditional performance.",
    [
      "Learn coordinated footwork",
      "Rehearse formations",
      "Perform for the community",
    ],
    "",
    { leaders: [{ name: "Yi (Emma) Zhou", schoolEmail: null }] },
  ),
  project(
    "swimming",
    "Swim Team Varsity",
    91,
    ["Varsities", "Sports"],
    ["Activity"],
    "A",
    "Swimming Pool",
    "Train in the campus pool with the varsity swim team. Improve your stroke technique, pacing and endurance.",
    ["Stroke practice", "Endurance sets", "Team race preparation"],
    "",
    {
      requirements: ["Time trials take place in the second week."],
      leaderLabel: "Captains",
      leaders: [
        { name: "Bella Wang", schoolEmail: "bwang24@uwcchina.org" },
        { name: "Ethan Ma", schoolEmail: "ycma25@uwcchina.org" },
        { name: "Matthew Chan", schoolEmail: "mchan25@uwcchina.org" },
      ],
    },
  ),
  project(
    "volleyball",
    "Volleyball JV",
    102,
    ["Varsities", "Sports"],
    ["Activity"],
    "A",
    "Sports Hall",
    "Join the junior varsity squad and practise reading the game with your teammates. Build a foundation in passing, setting and serving.",
    ["Ball control", "Team formations", "Practice matches"],
    "",
    {
      requirements: ["Players of all ages and genders are welcome."],
      leaderLabel: "Captains",
      leaders: [
        { name: "Iris Yu Liu", schoolEmail: "iliu25@uwcchina.org" },
        { name: "Mile (Miller) Zhang", schoolEmail: "mlzhang25@uwcchina.org" },
      ],
    },
  ),
];
export type Project = (typeof projects)[number];
export function matches(
  p: Project,
  q: string,
  cats: string[],
  cas: string[],
  blocks: string[],
) {
  const haystack = [
    p.name,
    p.about,
    p.location,
    ...p.categories,
    ...p.cas,
    ...p.plan,
  ]
    .join(" ")
    .toLowerCase();
  return (
    q
      .toLowerCase()
      .trim()
      .split(/\s+/)
      .every((w) => haystack.includes(w)) &&
    (!cats.length || cats.some((c) => p.categories.includes(c))) &&
    (!cas.length || cas.some((c) => p.cas.includes(c))) &&
    (!blocks.length || blocks.some((c) => p.blocks.includes(c)))
  );
}
export function schoolEmail(email: string) {
  return /^[^@\s]+@uwcchina\.org$/i.test(email.trim());
}
export function validSelection(ids: string[], permitted: string[]) {
  return (
    ids.length >= 1 &&
    ids.length <= 3 &&
    new Set(ids).size === ids.length &&
    ids.every((id) => permitted.includes(id))
  );
}
