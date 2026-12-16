export interface FutureDream {
  id: string;
  category:
    | "Places to Visit"
    | "Experiences to Share"
    | "Dreams & Goals"
    | "Little Adventures"
    | "Future Celebrations";
  title: string;
  description: string;
}

export const FUTURE_DREAMS: FutureDream[] = [
  {
    id: "future-01",
    category: "Places to Visit",
    title: "Somewhere New Together",
    description:
      "Quiet coasts, unfamiliar streets at dusk, and new horizons waiting to be explored.",
  },
  {
    id: "future-02",
    category: "Experiences to Share",
    title: "An Unhurried Evening",
    description:
      "Late-night music, warm candlelight, and hours where nobody checks the clock.",
  },
  {
    id: "future-03",
    category: "Dreams & Goals",
    title: "Milestones Ahead",
    description:
      "Every dream you are quietly building toward—cheering for you through every step.",
  },
  {
    id: "future-04",
    category: "Little Adventures",
    title: "Spontaneous Detours",
    description:
      "Unplanned drives, midnight coffee runs, and the small adventures that become the best stories.",
  },
  {
    id: "future-05",
    category: "Future Celebrations",
    title: "Many More Birthdays",
    description:
      "Every year ahead, celebrated with even more warmth, laughter, and light.",
  },
];

export type TreasureSurpriseType =
  | "photograph"
  | "video"
  | "message"
  | "invitation";

export interface TreasureSurpriseConfig {
  type: TreasureSurpriseType;
  title: string;
  subtitle: string;
  message: string;
  closing?: string;
  mediaSrc?: string;
  actionLabel?: string;
}

export const TREASURE_SURPRISE: TreasureSurpriseConfig = {
  type: "invitation",
  title: "A Little Piece of My Heart",
  subtitle: "KEPT CLOSE, JUST FOR YOU",
  message:
    "Some moments are too precious to put into words, and some feelings are too beautiful to keep to myself. I saved this little surprise for you, hoping it would remind you just how much you mean to me.\n\nBecause if there's one thing I know, it's that you deserve to feel special — not just today, but every single day.",
  closing: "A little something, from my heart to yours.",
  actionLabel: "Save This Moment",
};
