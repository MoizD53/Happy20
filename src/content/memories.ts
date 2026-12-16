export interface MemoryMilestone {
  id: string;
  date: string;
  title: string;
  description: string;
  mediaType: "image" | "video";
  mediaSrc: string;
  voiceNoteSrc?: string;
  location?: string;
}

export const MEMORY_MILESTONES: MemoryMilestone[] = [
  {
    id: "mem-01",
    date: "Chapter I",
    title: "The Beginning of a Quiet Story",
    description:
      "Where everything started—an unhurried moment that turned into something lasting.",
    mediaType: "image",
    mediaSrc: "/images/chapters/chapter-01.jpg",
  },
  {
    id: "mem-02",
    date: "Chapter II",
    title: "A Day That Stayed",
    description:
      "One of those effortless days whose warmth lingered long after the evening ended.",
    mediaType: "image",
    mediaSrc: "/images/chapters/chapter-02.jpg",
  },
  {
    id: "mem-03",
    date: "Chapter III",
    title: "Laughter Past Midnight",
    description:
      "Late hours, easy conversations, and ordinary moments that felt extraordinary.",
    mediaType: "image",
    mediaSrc: "/images/chapters/chapter-03.jpg",
  },
  {
    id: "mem-04",
    date: "Chapter IV",
    title: "Still Writing This Together",
    description:
      "Every chapter leading right up to tonight's celebration.",
    mediaType: "image",
    mediaSrc: "/images/chapters/chapter-04.jpg",
  },
];
