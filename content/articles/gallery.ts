import type { Note } from "@/types";

export const gallery: Note = {
  slug: "carousel-edges",
  project: "yaan",
  topic: "Frontend",
  title: "A carousel should know when to get out of the way",
  summary:
    "Why I used the scroll position to control the blur, the arrows and the last few pixels of Yaan’s screenshot gallery.",
  sections: [
    {
      title: "The first version broke the comparison",
      body: `The rider, dispatcher and driver each see part of the same trip. I wanted someone to compare the pickup on one screen with the next.

At first, opening a screenshot went to a separate page. To compare two you had to go back and find the gallery again. Now a strip lets you skim, and a viewer moves across groups. This is the gallery from the case study, with fewer demo screens.`,
      visual: "gallery",
    },
    {
      title: "A fade makes a promise",
      formula: ["fade", "=", "content past that edge"],
      body: `A faded right edge says there's more over here. Leave it on at the end of a row and it blurs the very screenshot you scrolled over to see.

A slide index breaks down when two and a half phones fit, or a trackpad stops between snap points. I only need two answers. Is there content past the left edge, and past the right?`,
      visual: "viewport",
      code: {
        label: "TypeScript · both edges from one measurement",
        source: `function edges(track: HTMLElement) {
  const { scrollLeft, scrollWidth, clientWidth } = track
  const remaining = scrollWidth - clientWidth - scrollLeft
  return { left: scrollLeft > 1, right: remaining > 1 }
}`,
      },
      quote: "A fade should only show where there is more.",
    },
    {
      title: "Why there is a one in that comparison",
      body: `Scroll positions can be fractional, so the last snap point can leave a sliver that a comparison against zero still counts. I allow a pixel.

The numbers also change without scrolling, when a phone rotates or a window resizes. A \`ResizeObserver\` on the track covers that. If a gallery loaded more images later, the track wouldn't change size, so I'd measure again when the list did.`,
    },
    {
      title: "Keep the effect off the content",
      body: `The blur is a stack of narrow layers, three pixels at its strongest, on a strip two rem wide. The first attempt was wider and drew too much attention.

It ignores pointer events, so a half-visible screenshot can still be tapped. In the full viewer I remove it altogether.`,
    },
    {
      title: "The last screenshot is my first test",
      body: `I go to the end of the row, widen the browser, then switch to the keyboard. The forward arrow should switch off at the end without losing keyboard focus. If everything fits, both arrows disappear.

The full viewer wraps around instead. The row has edges and the viewer is a loop.`,
    },
  ],
  references: [
    {
      label: "MDN · Fractional scroll positions",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollLeft",
    },
    { label: "MDN · ResizeObserver", url: "https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserver" },
  ],
};
