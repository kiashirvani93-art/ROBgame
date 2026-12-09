export type GameCategory = "Adventure" | "Racing" | "Simulator" | "Puzzle" | "Survival";

export type Game = {
  slug: string;
  title: string;
  description: string;
  category: GameCategory;
  creator: string;
  accent: "purple" | "blue" | "pink" | "cyan" | "orange";
  icon: string;
  featured?: boolean;
  status: "preview" | "coming-soon";
};

export const games: Game[] = [
  {
    slug: "steal-an-egg",
    title: "Steal an Egg",
    description: "Explore a 3D block-built arena, collect eggs, and face a giant guardian.",
    category: "Adventure",
    creator: "ROBgame Team",
    accent: "blue",
    icon: "🥚",
    featured: true,
    status: "preview",
  },
  {
    slug: "neon-obby",
    title: "Neon Obby",
    description: "Jump, dodge, and find your way through a glowing obstacle world.",
    category: "Adventure",
    creator: "ROBgame Team",
    accent: "purple",
    icon: "✦",
    featured: true,
    status: "preview",
  },
  {
    slug: "block-racers",
    title: "Block Racers",
    description: "A colorful block-built racing world made for friendly competition.",
    category: "Racing",
    creator: "ROBgame Team",
    accent: "blue",
    icon: "▰",
    featured: true,
    status: "preview",
  },
  {
    slug: "tiny-tycoon",
    title: "Tiny Tycoon",
    description: "Build a tiny world, grow your ideas, and shape a city of your own.",
    category: "Simulator",
    creator: "ROBgame Team",
    accent: "orange",
    icon: "▦",
    status: "coming-soon",
  },
  {
    slug: "crystal-caverns",
    title: "Crystal Caverns",
    description: "Explore mysterious caves filled with puzzles and glowing crystals.",
    category: "Puzzle",
    creator: "ROBgame Team",
    accent: "cyan",
    icon: "◇",
    status: "coming-soon",
  },
  {
    slug: "sky-survival",
    title: "Sky Survival",
    description: "Discover floating islands and see what you can build in the clouds.",
    category: "Survival",
    creator: "ROBgame Team",
    accent: "pink",
    icon: "⬡",
    status: "coming-soon",
  },
];

export const categories = ["All", "Adventure", "Racing", "Simulator", "Puzzle", "Survival"] as const;
