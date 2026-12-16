export interface ProfileDetail {
  id: string;
  category:
    | "Favourite Things"
    | "Habits & Quirks"
    | "Expressions"
    | "Personality"
    | "Things She Loves"
    | "Little Details";
  title: string;
  shortNote: string;
  description: string;
  choreography: "float" | "tilt" | "reveal" | "orbit";
}

export const PROFILE_DETAILS: ProfileDetail[] = [
  {
    id: "detail-01",
    category: "Favourite Things",
    title: "Her Favourite Comfort",
    shortNote: "A quiet ritual she never skips",
    description:
      "The small, unhurried comforts that turn an ordinary evening into her favourite part of the day.",
    choreography: "float",
  },
  {
    id: "detail-02",
    category: "Habits & Quirks",
    title: "A Little Habit",
    shortNote: "The small gesture only close eyes notice",
    description:
      "Those effortless little gestures that are so unmistakably hers, noticed long before a word is spoken.",
    choreography: "tilt",
  },
  {
    id: "detail-03",
    category: "Expressions",
    title: "That Unmistakable Look",
    shortNote: "Before she even says a word",
    description:
      "The way her eyes light up in the middle of a thought, and how a single smile changes the whole room.",
    choreography: "reveal",
  },
  {
    id: "detail-04",
    category: "Personality",
    title: "Quiet Strength",
    shortNote: "Softness paired with certainty",
    description:
      "A rare balance of gentleness and quiet grace that makes everyone around her feel understood.",
    choreography: "orbit",
  },
  {
    id: "detail-05",
    category: "Things She Loves",
    title: "What Makes Her Happy",
    shortNote: "The things that always bring her joy",
    description:
      "Late-night music, warm light, and the simple joys that always bring out her brightest laugh.",
    choreography: "float",
  },
  {
    id: "detail-06",
    category: "Little Details",
    title: "Worth Remembering",
    shortNote: "A detail time should never blur",
    description:
      "Every subtle detail that makes Rudraa who she is—quietly unforgettable.",
    choreography: "tilt",
  },
];
