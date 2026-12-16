export interface EnvelopeMessage {
  id: string;
  label: string;
  occasionHint: string;
  message: string;
  voiceNoteSrc?: string;
  voiceNoteDuration?: string;
}

export const ENVELOPE_LETTERS: EnvelopeMessage[] = [
  {
    id: "env-01",
    label: "Open When You Need a Smile",
    occasionHint: "Note I",
    message:
      "Whenever a day feels heavy, remember how effortlessly you bring warmth and calm to everyone around you.",
    voiceNoteSrc: "/audio/voice-01.mp3",
    voiceNoteDuration: "0:32",
  },
  {
    id: "env-02",
    label: "Open Late at Night",
    occasionHint: "Note II",
    message:
      "In the quietest hours past midnight, know that you are always thought of with warmth and gratitude.",
    voiceNoteSrc: "/audio/voice-02.mp3",
    voiceNoteDuration: "0:45",
  },
  {
    id: "env-03",
    label: "Open When You Doubt Yourself",
    occasionHint: "Note III",
    message:
      "You carry more grace, strength, and light than you ever give yourself credit for.",
  },
  {
    id: "env-04",
    label: "Open on Your Birthday",
    occasionHint: "Note IV",
    message:
      "May this year unfold gently for you—full of peace, laughter, and everything you have been hoping for.",
  },
];
