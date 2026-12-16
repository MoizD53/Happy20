export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  rightNote: string;
  wrongNote: string;
}

export interface MemoryCardItem {
  id: string;
  emoji: string;
  title: string;
  caption: string;
}

export interface SecretClue {
  id: string;
  number: string;
  prompt: string;
  riddle: string;
  hint: string;
  acceptedAnswers: string[];
  placeholder: string;
  solvedMessage: string;
}

export interface PlayroomGameMeta {
  id: "quiz" | "memory" | "catch" | "secret";
  number: string;
  title: string;
  subtitle: string;
  badge: string;
}

export const PLAYROOM_GAMES: PlayroomGameMeta[] = [
  {
    id: "quiz",
    number: "01",
    title: "How Well Do You Know Us?",
    subtitle: "A playful trivia test of our favourite habits, moments, and truths.",
    badge: "Trivia",
  },
  {
    id: "memory",
    number: "02",
    title: "Memory Match",
    subtitle: "Flip velvet cards and pair the keepsake frames from our archive.",
    badge: "Pairs",
  },
  {
    id: "catch",
    number: "03",
    title: "Catch the Moments",
    subtitle: "Gather falling golden tokens before the midnight clock runs out.",
    badge: "Arcade",
  },
  {
    id: "secret",
    number: "04",
    title: "Unlock Our Secret",
    subtitle: "Solve three personal clues to unseal a hidden midnight note.",
    badge: "Mystery",
  },
];

/**
 * Game 1 — How Well Do You Know Us?
 * Edit these questions, options, and reactions to personalize the trivia.
 */
export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: "q-01",
    question: "What's Rudraa's ultimate comfort food?",
    options: ["Pizza 🍕", "Chocolate 🍫", "Biryani 🍛", "Ice cream 🍦"],
    correctIndex: 1,
    rightNote: "Chocolate always wins—pure comfort in every bite.",
    wrongNote: "Hint: think sweet, rich, and impossible to resist.",
  },
  {
    id: "q-02",
    question: "What does Rudraa enjoy doing most in her free time?",
    options: [
      "Listening to music 🎧",
      "Watching movies 🎬",
      "Shopping 🛍️",
      "Sleeping 😴",
    ],
    correctIndex: 3,
    rightNote: "Nothing beats a cozy, unhurried nap when she gets the chance.",
    wrongNote: "Think cozier—no screens, no crowds, just pure rest.",
  },
  {
    id: "q-03",
    question: "What makes Rudraa instantly happy?",
    options: [
      "Unexpected surprises 🎁",
      "Compliments 🥰",
      "Spending time with you ❤️",
      "Her favourite food 🍰",
    ],
    correctIndex: 3,
    rightNote: "Good food = instant smile, every single time.",
    wrongNote: "Hint: nothing beats her favourite dish!",
  },
  {
    id: "q-04",
    question: "What's Rudraa's ideal date?",
    options: [
      "Long drive 🚗",
      "Romantic dinner 🕯️",
      "Watching the sunset together 🌅",
      "Movie night 🎬",
    ],
    correctIndex: 2,
    rightNote: "Golden skies, quiet air, and watching the sun dip together.",
    wrongNote: "Look toward the horizon at golden hour.",
  },
  {
    id: "q-05",
    question: "Which habit describes Rudraa best?",
    options: [
      "Overthinking everything 🥺",
      "Laughing at little things 😂",
      "Taking lots of pictures 📸",
      "Being dramatic sometimes 🙈",
    ],
    correctIndex: 0,
    rightNote: "Her mind never really stops—and that's part of how deeply she cares.",
    wrongNote: "She notices and replays every little detail in her head.",
  },
  {
    id: "q-06",
    question: "What makes Rudraa feel most loved?",
    options: [
      "Quality time ❤️",
      "Small thoughtful gestures 🎁",
      "Words of affection 💌",
      "Surprise gifts 🌹",
    ],
    correctIndex: 0,
    rightNote: "Undivided presence and unhurried time—every single time.",
    wrongNote: "It's not something you wrap; it's the hours you share.",
  },
];

export const QUIZ_TIERS = [
  {
    minScore: 6,
    title: "Heart & Soul Match",
    message: "You know Rudraa better than anyone! ❤️",
  },
  {
    minScore: 4,
    title: "Close to Her Heart",
    message: "Looks like you've been paying attention to her little world.",
  },
  {
    minScore: 0,
    title: "Sweet Beginning",
    message: "A few more sunset dates and chocolate moments to learn! 💗",
  },
];

/**
 * Game 2 — Memory Match
 * Romantic love-themed emoji pairs.
 */
export const MEMORY_MATCH_CARDS: MemoryCardItem[] = [
  {
    id: "love-heart",
    emoji: "💖",
    title: "Pure Heart",
    caption: "Always yours",
  },
  {
    id: "love-rose",
    emoji: "🌹",
    title: "Midnight Rose",
    caption: "Soft & timeless",
  },
  {
    id: "love-teddy",
    emoji: "🧸",
    title: "Warm Cuddle",
    caption: "Safe & close",
  },
  {
    id: "love-letter",
    emoji: "💌",
    title: "Love Note",
    caption: "Words kept",
  },
  {
    id: "love-moon",
    emoji: "🌙",
    title: "Moonlit Wish",
    caption: "Past midnight",
  },
  {
    id: "love-chocolate",
    emoji: "🍫",
    title: "Sweet Moment",
    caption: "Little joys",
  },
];

/**
 * Game 3 — Catch the Moments
 */
export const CATCH_GAME_CONFIG = {
  durationSeconds: 30,
  tokenLabels: [
    { kind: "heart" as const, label: "Warm Moment", points: 10 },
    { kind: "spark" as const, label: "Golden Laugh", points: 20 },
    { kind: "crown" as const, label: "Core Memory", points: 30 },
  ],
  obstaclePenalty: 15,
};

/**
 * Game 4 — Unlock Our Secret
 * Edit clues, acceptedAnswers (case-insensitive), hints, and final secret message.
 */
export const SECRET_CLUES: SecretClue[] = [
  {
    id: "clue-01",
    number: "Clue I",
    prompt: "The Name Written on Tonight's Sky",
    riddle:
      "Every chapter of this archive—from the velvet box to the final letter—was crafted for one person. Whose name is on the cover?",
    hint: "It starts with 'R' and ends with 'aa'.",
    acceptedAnswers: ["rudraa", "rudra"],
    placeholder: "Type the name...",
    solvedMessage: "First seal broken. Always Rudraa.",
  },
  {
    id: "clue-02",
    number: "Clue II",
    prompt: "The Hour of Quiet Truths",
    riddle:
      "What is the one word for 12:00 AM—the hour this entire archive is named after?",
    hint: "It's in the title: 'The ________ Archive'.",
    acceptedAnswers: ["midnight", "12", "12am", "12:00"],
    placeholder: "One word...",
    solvedMessage: "Second seal broken. The midnight hour belongs to us.",
  },
  {
    id: "clue-03",
    number: "Clue III",
    prompt: "The Birthday Code",
    riddle:
      "Eight digits opened the gift box at the very start of this journey. Enter that date code one last time to open the vault.",
    hint: "17th December 2006 written without spaces (DDMMYYYY).",
    acceptedAnswers: ["17122006", "17/12/2006", "17-12-2006"],
    placeholder: "DDMMYYYY",
    solvedMessage: "Final seal broken. The vault is open.",
  },
];

export const SECRET_FINAL_REVEAL = {
  eyebrow: "Vault Unsealed · Just Between Us",
  heading: "No matter how many chapters pass...",
  message:
    "You are the rare kind of person who makes ordinary days feel worth archiving. Thank you for every laugh, every late-night talk, and every quiet moment we've shared. Keep shining, Rudraa—the best chapters are still ahead of us.",
  signature: "— Forever in your corner",
};
