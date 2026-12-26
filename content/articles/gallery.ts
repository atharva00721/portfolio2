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
      body: `The rider, dispatcher and driver all see different parts of the same trip. On this portfolio, I wanted someone to be able to inspect the pickup on one screen and compare it with the next.

Originally, opening a screenshot took the reader to a separate page. To compare two images you had to go back, find the gallery again and open the next one. Each individual image was technically accessible. The interesting part of the experience, moving between them, was awkward.

I ended up with two separate interactions. A horizontal strip lets you skim a group. Opening an image gives you a viewer that can move across groups. Try scrolling the strip below, then open a screenshot. This is the same gallery component I use on the case study, with a smaller selection of demo screens.`,
      visual: "gallery",
    },
    {
      title: "A fade makes a promise",
      body: `When the right side of a screenshot fades away I read it as “there’s more over here.” Leave that effect on at the end of a row and the interface starts lying. Worse, it’s hiding the part of the screenshot I just scrolled over to read.

A current-slide index seems like a convenient way to control this. It breaks down when the viewport fits two and a half phones, or when the user stops between snap points on a trackpad. I only need two answers. Is there content outside the left edge? Is there content outside the right edge?

For this left-to-right gallery, those answers fall straight out of the browser’s measurements. In the sketch below, the track is 960 pixels wide and the window is 400. At a scroll offset of 220 there are 340 pixels still to the right.`,
      visual: "viewport",
      code: {
        label: "TypeScript · both edges from one measurement",
        source: `function edges(track: HTMLElement) {
  const { scrollLeft, scrollWidth, clientWidth } = track
  const remaining = scrollWidth - clientWidth - scrollLeft
  return { left: scrollLeft > 1, right: remaining > 1 }
}`,
      },
    },
    {
      title: "Why there’s a one in that comparison",
      body: `The scroll position can be fractional. At the last snap point, a strict comparison against zero can leave a sliver of remaining distance. I allow a pixel of tolerance. That’s a deliberate choice for a visual cue, where a barely visible fraction of a screenshot is less useful than a clean edge.

Scrolling is only one way those numbers change. Rotate a phone, resize the browser or open a side panel and more images may fit without anyone touching the strip. A ResizeObserver on the track updates the edge state when its box changes. I also keep the previous React state if both answers are unchanged.

There’s an assumption built into that observer. The screenshots here have predictable widths. If a different gallery appended results after a network request, the contents could grow without the track changing size. I’d measure again when the list changed.`,
    },
    {
      title: "Keep the effect off the content",
      body: `The blur is a stack of narrow layers on top of the scrolling area. Each layer starts a little closer to the edge. I kept the strongest blur at three pixels and the whole strip at two rem. The first attempt was wider and drew too much attention to itself.

The overlay ignores pointer events. A partially visible screenshot is still a valid target, even if somebody taps exactly where the effect is strongest. In the expanded viewer I remove the effect altogether. At that point the reader has chosen a specific image and should get every pixel of it.`,
    },
    {
      title: "The last screenshot is my first test",
      body: `I go straight to the end of the row, widen the browser and then switch to the keyboard. The forward arrow should stop offering movement. If the whole row fits, both controls can disappear. Opening the last image and pressing the right arrow should still work in the full viewer, which wraps around to the beginning.

That difference is intentional. The row has physical edges. The viewer is a loop. Giving each one its own navigation rule made the result easier to explain and much easier to test.`,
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
