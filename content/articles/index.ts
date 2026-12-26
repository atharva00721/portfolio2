import { press } from "./press";
import { robot } from "./robot";
import { car } from "./car";
import { box } from "./box";
import { bot } from "./bot";
import { number } from "./number";
import { dispatch } from "./dispatch";

export const NOTES = [press, robot, car, box, bot, number, dispatch].map((note) => {
  const text = [note.summary, ...note.sections.flatMap((section) => [section.body, section.quote ?? ""])];
  const words = text.join(" ").trim().split(/\s+/).length;
  return { ...note, words, minutes: Math.ceil(words / 200) };
});
