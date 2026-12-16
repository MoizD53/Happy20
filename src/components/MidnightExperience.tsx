"use client";

import { useState } from "react";
import { LuxuryGiftEntrance } from "@/components/entrance/LuxuryGiftEntrance";
import { BirthdayCakeHero } from "@/components/cake/BirthdayCakeHero";
import { UniverseChapter } from "@/components/chapters/UniverseChapter";
import { ArtOfHerChapter } from "@/components/chapters/ArtOfHerChapter";
import { LittleThingsChapter } from "@/components/chapters/LittleThingsChapter";
import { ChaptersCreatedChapter } from "@/components/chapters/ChaptersCreatedChapter";
import { PlayroomChapter } from "@/components/chapters/PlayroomChapter";
import { SomethingKeptChapter } from "@/components/chapters/SomethingKeptChapter";
import { OneLastLetterChapter } from "@/components/chapters/OneLastLetterChapter";
import { FinalLetterChapter } from "@/components/chapters/FinalLetterChapter";

interface MidnightExperienceProps {
  initialUnlocked?: boolean;
}

export function MidnightExperience({
  initialUnlocked = false,
}: MidnightExperienceProps) {
  const [unlocked, setUnlocked] = useState(initialUnlocked);

  return (
    <main className="bg-midnight-atmosphere relative min-h-screen w-full overflow-x-clip">
      {!unlocked && (
        <LuxuryGiftEntrance onUnlocked={() => setUnlocked(true)} />
      )}

      {unlocked && (
        <>
          <BirthdayCakeHero />
          <UniverseChapter />
          <ArtOfHerChapter />
          <LittleThingsChapter />
          <ChaptersCreatedChapter />
          <PlayroomChapter />
          <SomethingKeptChapter />
          <OneLastLetterChapter />
          <FinalLetterChapter />
        </>
      )}
    </main>
  );
}
