import { press } from "./press";
import { stream } from "./stream";
import { dispatch } from "./dispatch";
import { retrieval } from "./retrieval";
import { terminal } from "./terminal";
import { booking } from "./booking";
import { jobs } from "./jobs";
import { gallery } from "./gallery";

export const NOTES = [press, stream, dispatch, retrieval, terminal, booking, jobs, gallery].map((note) => {
  const text = [note.summary, ...note.sections.flatMap((section) => [section.body, section.quote ?? ""])];
  const words = text.join(" ").trim().split(/\s+/).length;
  return { ...note, words, minutes: Math.ceil(words / 200) };
});
