export interface MovieScene {
  id: string;
  type: "title" | "image" | "video" | "finale";
  headline: string;
  subline?: string;
  mediaSrc?: string;
  durationMs: number;
}

export const MOVIE_CONFIG = {
  filmTitle: "RUDRAA",
  tagline: "A Midnight Archive Production",
  closingTitle: "STILL OUR FAVOURITE STORY",
  closingSubline: "Directed by every moment we never planned.",
};

export const MOVIE_SCENES: MovieScene[] = [
  {
    id: "scene-01",
    type: "title",
    headline: "IF OUR STORY WERE A MOVIE",
    subline: "Shot in quiet light, late hours, and unspoken warmth.",
    durationMs: 4000,
  },
  {
    id: "scene-02",
    type: "image",
    headline: "ACT I — THE FIRST FRAME",
    subline: "Where a quiet glance became the opening scene.",
    mediaSrc: "/images/exhibition/plate-02.svg",
    durationMs: 4500,
  },
  {
    id: "scene-03",
    type: "image",
    headline: "ACT II — GOLDEN HOURS",
    subline: "Warm light, unhurried time, and effortless laughter.",
    mediaSrc: "/images/exhibition/plate-05.svg",
    durationMs: 4500,
  },
  {
    id: "scene-04",
    type: "image",
    headline: "ACT III — THE QUIET SCENES",
    subline: "The moments between words that meant everything.",
    mediaSrc: "/images/exhibition/plate-04.svg",
    durationMs: 4500,
  },
  {
    id: "scene-05",
    type: "finale",
    headline: MOVIE_CONFIG.closingTitle,
    subline: MOVIE_CONFIG.closingSubline,
    durationMs: 5000,
  },
];
