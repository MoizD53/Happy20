export interface LetterPage {
  pageNumber: number;
  heading?: string;
  paragraphs: string[];
}

export const LETTER_CONFIG = {
  headerLabel: "Personal Letter",
  salutation: "My Dearest Rudraa,",
  closingSignOff: "Always yours,",
  signatureName: "With all my heart",
  finalLinePrimary: "Every word, a little piece of me.",
  finalLineSecondary: "Forever has a beautiful sound when it's with you.",
};

export const LETTER_PAGES: LetterPage[] = [
  {
    pageNumber: 1,
    heading: "My Dearest Rudraa,",
    paragraphs: [
      "Today I did not want to send an ordinary birthday wish. I wanted to leave you something quiet and lasting — a page you can return to whenever the world feels loud.",
      "There is a rare kind of warmth in the way you move through life. Even in the smallest, unguarded moments, you bring a stillness and grace that is impossible to forget.",
    ],
  },
  {
    pageNumber: 2,
    paragraphs: [
      "It is in the little things — the effortless kindness, the way you listen, and the calm you bring without even trying.",
      "You have a way of making ordinary hours feel gentler, brighter, and worth remembering.",
    ],
  },
  {
    pageNumber: 3,
    paragraphs: [
      "Every chapter we have shared holds a quiet light of its own, and every memory stays tucked safely here.",
      "Thank you for being so genuinely, unmistakably yourself.",
    ],
  },
  {
    pageNumber: 4,
    paragraphs: [
      "May this new year bring you gentle mornings, fearless dreams, laughter that lingers past midnight, and every happiness your heart has been quietly hoping for.",
    ],
  },
  {
    pageNumber: 5,
    paragraphs: [
      "No matter how many chapters pass or how far time carries us, this little midnight archive will always belong to you.",
      "Happy Birthday, Rudraa. May you always feel how deeply you are celebrated.",
    ],
  },
];
