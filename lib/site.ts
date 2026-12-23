// All the business details live here, in one place.
// Change something here and every page that uses it updates.

export const site = {
  name: "Vanguard Bros",
  tagline: "Lawn care done right, every visit.",
  description:
    "Reliable lawn mowing, yard cleanups and seasonal care from a local crew that shows up on time.",
  serviceArea: "London Ontario and nearby areas",
  phone: "(519) 868-7716",
  email: "vanguardbros@gmail.com",

  // The logo. To change it, swap the file in /public or point these somewhere else.
  logo: {
    mark: "/logo-mark.svg", // the symbol next to the name
    // Optional: a complete logo image (symbol + name together). When set, it
    // replaces the symbol + text version everywhere the <Logo /> is used.
    fullImage: null as string | null,
    tagline: "Lawn care · Cleanups · Snow",
  },

  // The big photo at the top of the homepage. Put a file in /public and point here.
  heroImage: "/hero.jpg",

  // The short promises right under the hero. Only list things that are true!
  highlights: [
    { icon: "people", title: "Local & owner-operated", text: "You deal with the people who do the work." },
    { icon: "clock", title: "Free quotes, fast", text: "Send photos and we usually reply the same day." },
    { icon: "tag", title: "Fair, upfront prices", text: "You know the price before we start. No surprises." },
  ],

  // "Meet the team". Replace with your own words. A photo of you both helps a lot:
  // put it in /public (e.g. /team.jpg) and set teamPhoto: "/team.jpg".
  about: {
    title: "Two local students who take pride in every yard",
    text: "We're two university students who started Vanguard Bros to do lawn care the way it should be done: on time, carefully, and at a fair price. When you call, you talk to us. When the job is done, we're not happy until you are.",
    teamPhoto: "/team.jpg" as string | null,
    members: [
      { name: "Osama", role: "Co-founder · Customer care & web", photo: "/osama.jpg" as string | null, bio: "Computer Science student at Western. I built this website, and I bring the same attention to detail to every lawn: clean lines, no missed spots." },
      { name: "Rasin", role: "Co-founder · Scheduling & operation", photo: "/rasin.jpg" as string | null, bio: "Data Science student who likes to plan things right. I keep our schedule tight, so we show up when we say we will." },
    ],
  },
};

// Icons available for services and highlights (see components/icons.tsx).
export type IconName = "mower" | "weed" | "leaf" | "hedge" | "snow" | "people" | "clock" | "tag";

export type Service = {
  title: string;
  description: string;
  icon: IconName;
  startingAt?: number; // optional "from $__" price. Leave out to hide it.
};

export const services: Service[] = [
  {
    title: "Lawn mowing",
    description: "Weekly or bi-weekly cuts with clean edges and clippings blown off your walkways.",
    icon: "mower",
  },
  {
    title: "Overgrown yard & weed cleanup",
    description: "Knee-high grass, thick weeds or a yard that got away from you? We cut it back, clear it out and haul it away.",
    icon: "weed",
  },
  {
    title: "Spring & fall cleanups",
    description: "Leaves, branches and debris cleared out so your yard is ready for the season.",
    icon: "leaf",
  },
  {
    title: "Hedge & shrub trimming",
    description: "Neat, even shapes that keep your property looking sharp.",
    icon: "hedge",
  },
  {
    title: "Snow removal",
    description: "Driveways and walkways cleared after every snowfall, all winter long.",
    icon: "snow",
  },
];
