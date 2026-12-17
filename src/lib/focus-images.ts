import aiOrb from "@/assets/ai-orb.webp.asset.json";
import bgFocus from "@/assets/bg-focus.jpg.asset.json";
import bgToday from "@/assets/bg-today.jpg.asset.json";
import dayWon from "@/assets/day-won.webp.asset.json";
import dial from "@/assets/dial.webp.asset.json";
import emptyFocus from "@/assets/empty-focus.webp.asset.json";
import ns1 from "@/assets/ns-1.webp.asset.json";
import ns2 from "@/assets/ns-2.webp.asset.json";
import ns3 from "@/assets/ns-3.webp.asset.json";
import type { StarId } from "./focus-data";

/** Every picture the design uses, by the name it has in the design brief. */
export const IMAGES = {
  bgToday: bgToday.url,
  bgFocus: bgFocus.url,
  dial: dial.url,
  aiOrb: aiOrb.url,
  dayWon: dayWon.url,
  emptyFocus: emptyFocus.url,
  /** Stand-in until the real logo (icon.png) is supplied. */
  icon: dial.url,
} as const;

const STAR_IMAGES: Record<StarId, string> = { 1: ns1.url, 2: ns2.url, 3: ns3.url };

export function starImage(id: StarId): string {
  return STAR_IMAGES[id];
}
