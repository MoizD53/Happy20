import type { Metadata } from "next";
import { Allura, Caveat, Cormorant_Garamond, Manrope } from "next/font/google";
import "./globals.css";
import { AudioProvider } from "@/context/AudioContext";
import { BirthdayPlayer } from "@/components/audio/BirthdayPlayer";
import { FilmGrain } from "@/components/atmosphere/FilmGrain";
import { CustomCursor } from "@/components/ui/CustomCursor";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-manrope",
  display: "swap",
});

const allura = Allura({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-allura",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-caveat",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Rudraa's Birthday",
  description:
    "A private midnight archive crafted for Rudraa. Twelve chapters of memory, light, and celebration.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${manrope.variable} ${allura.variable} ${caveat.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#09090D] text-[#F0E8DE] selection:bg-[#C9A878]/30 selection:text-[#F0E8DE]">
        <AudioProvider>
          <FilmGrain />
          <CustomCursor />
          {children}
          <BirthdayPlayer />
        </AudioProvider>
      </body>
    </html>
  );
}
