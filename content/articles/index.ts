import { stream } from "./stream";
import { dispatch } from "./dispatch";
import { retrieval } from "./retrieval";
import { terminal } from "./terminal";
import { booking } from "./booking";
import { jobs } from "./jobs";
import { gallery } from "./gallery";

export const NOTES = [stream, dispatch, retrieval, terminal, booking, jobs, gallery].map((note) => {
  const words = note.sections
    .map((section) => section.body)
    .join(" ")
    .trim()
    .split(/\s+/).length;
  return { ...note, minutes: Math.ceil(words / 200) };
});
