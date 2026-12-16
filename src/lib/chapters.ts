export type TransitionStyle = "curtain" | "aperture" | "horizon" | "celestial";

export interface ChapterMeta {
  number: string;
  slug: string;
  act: string;
  actTitle: string;
  title: string;
  subtitle: string;
  transitionStyle: TransitionStyle;
  implemented: boolean;
}

export const CHAPTERS: ChapterMeta[] = [
  {
    number: "01",
    slug: "the-secret",
    act: "ACT 01",
    actTitle: "THE UNLOCK",
    title: "The Secret",
    subtitle: "Something special has been waiting for you, Rudraa.",
    transitionStyle: "aperture",
    implemented: true,
  },
  {
    number: "02",
    slug: "a-universe-called-rudraa",
    act: "ACT 02",
    actTitle: "HER WORLD",
    title: "A Universe Called Rudraa",
    subtitle: "Where quiet gravity bends around your light.",
    transitionStyle: "celestial",
    implemented: true,
  },
  {
    number: "03",
    slug: "the-art-of-her",
    act: "ACT 02",
    actTitle: "HER WORLD",
    title: "The Art of Her",
    subtitle: "Every detail, framed in midnight and gold.",
    transitionStyle: "curtain",
    implemented: true,
  },
  {
    number: "04",
    slug: "little-things-about-you",
    act: "ACT 02",
    actTitle: "HER WORLD",
    title: "Little Things About You",
    subtitle: "The small habits that linger long after.",
    transitionStyle: "horizon",
    implemented: true,
  },
  {
    number: "05",
    slug: "the-chapters-we-created",
    act: "ACT 03",
    actTitle: "OUR STORY",
    title: "The Chapters We Created",
    subtitle: "A golden thread through time.",
    transitionStyle: "curtain",
    implemented: true,
  },
  {
    number: "06",
    slug: "if-our-story-were-a-movie",
    act: "ACT 03",
    actTitle: "OUR STORY",
    title: "If Our Story Were a Movie",
    subtitle: "Scenes shot in warm light and long glances.",
    transitionStyle: "aperture",
    implemented: true,
  },
  {
    number: "07",
    slug: "things-i-want-you-to-hear",
    act: "ACT 03",
    actTitle: "OUR STORY",
    title: "Things I Want You to Hear",
    subtitle: "Words meant to be heard, not just read.",
    transitionStyle: "horizon",
    implemented: true,
  },
  {
    number: "08",
    slug: "the-playroom",
    act: "ACT 04",
    actTitle: "THE DISCOVERY",
    title: "The Playroom",
    subtitle: "A little laughter, a little competition, and a lot of us.",
    transitionStyle: "aperture",
    implemented: true,
  },
  {
    number: "09",
    slug: "something-i-kept-for-you",
    act: "ACT 04",
    actTitle: "THE DISCOVERY",
    title: "Something I Kept for You",
    subtitle: "A keepsake held in reserve.",
    transitionStyle: "aperture",
    implemented: true,
  },
  {
    number: "10",
    slug: "one-last-letter",
    act: "ACT 05",
    actTitle: "THE FINALE",
    title: "One Last Letter",
    subtitle: "Written in stillness, before the credits roll.",
    transitionStyle: "curtain",
    implemented: true,
  },
  {
    number: "11",
    slug: "always-rudraa",
    act: "ACT 05",
    actTitle: "THE FINALE",
    title: "Always, Rudraa",
    subtitle: "The midnight archive closes, the light remains.",
    transitionStyle: "celestial",
    implemented: true,
  },
];
