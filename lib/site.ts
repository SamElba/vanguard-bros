// Business Details, change ONLY here whenver a contact or business information changes

export const site = {
  name: "Vanguard Bros",
  tagline: "Lawn care done right, every visit.",
  description:
    "Reliable lawn mowing, yard cleanups and seasonal care from a local crew that shows up on time.",
  serviceArea: "Londn Ontario",
  phone: "(519) 868-7716",
  email: "testemail@gmail.com",
  logo: {
    mark: "/logo-mark.svg",
    fullImage: null as string | null,
    tagline: "Lawn care · Cleanups · Snow",
  },
};

export type Service = {
  title: string;
  description: string;
};

export const services: Service[] = [
  {
    title: "Lawn mowing",
    description: "Weekly or bi-weekly cuts with clean edges and clippings blown off your walkways.",
  },
  {
    title: "Spring & fall cleanups",
    description: "Leaves, branches and debris cleared out so your yard is ready for the season.",
  },
  {
    title: "Hedge & shrub trimming",
    description: "Neat, even shapes that keep your property looking sharp.",
  },
  {
    title: "Snow removal",
    description: "Driveways and walkways cleared after every snowfall, all winter long.",
  },
];
