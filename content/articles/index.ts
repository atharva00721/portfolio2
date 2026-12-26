import { press } from "./press";
import { interrupt } from "./interrupt";
import { approve } from "./approve";
import { started } from "./started";
import { workspace } from "./workspace";
import { done } from "./done";
import { car } from "./car";
import { box } from "./box";
import { bot } from "./bot";
import { number } from "./number";
import { dispatch } from "./dispatch";

export const NOTES = [press, workspace, approve, interrupt, started, done, car, box, bot, number, dispatch].map((note) => {
  const text = [note.summary, ...note.sections.flatMap((section) => [section.body, section.quote ?? ""])];
  const words = text.join(" ").trim().split(/\s+/).length;
  return { ...note, words, minutes: Math.ceil(words / 200) };
});
