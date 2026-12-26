import type { Note } from "@/types";

export const car: Note = {
  slug: "little-car",
  topic: "Maps",
  title: "That little car is making it up",
  summary: "You know the one. It glides towards you on the map while you wait. Drive it yourself and see how much of that is true.",
  sections: [
    {
      title: "You’re driving",
      body: `Someone at home is watching this cab on their phone. Take it to them. Any route you like, and the long way round is fine.`,
      visual: "drive",
    },
    {
      title: "All they got was dots",
      body: `You drove every metre of that. Their phone was told about a handful of them.

A driver’s phone sends its position, waits a while, and sends another. In between, the driver is the only person alive who knows where the cab is. The company doesn’t. The map certainly doesn’t.

The dots aren’t perfect either. Under an open sky, a phone usually knows where it is to within about *five metres*. Near buildings it gets worse, and cities are mostly buildings.`,
    },
    {
      title: "So the map fills in the rest",
      body: `A car that hops across the screen looks broken. So the app slides it from one dot to the next, and suddenly it looks alive.

This is your own drive again, drawn both ways. Turn on the real cab and see which one keeps up.`,
      visual: "glide",
      quote: "The smooth part is the part nobody measured.",
    },
    {
      title: "Why your cab drives through houses",
      body: `To slide towards a dot, you need to have it already. So the little car runs one dot *behind* the real one. That’s how your driver can be at the gate while the map still has them round the corner.

And a straight line between two dots knows nothing about corners. You turned. The line didn’t. If you’ve watched your cab glide calmly through a block of flats, that’s probably all it was: two honest dots and a ruler.`,
    },
    {
      title: "Or you could guess",
      body: `The other way is to stop waiting for the next dot. The cab was going east at this speed, so draw it a little further east.

Sailors worked like this long before racing games borrowed it. It’s called \`dead reckoning\`. It’s lovely on a straight road, and wrong at the exact moment somebody turns.

It helps to remember that cabs use roads. Pull each guess to the nearest one and the houses are safe, even if the guess is still wrong. Now make the dots rarer and see how long each idea survives.`,
      visual: "guessroad",
      formula: ["guess", "=", "last dot", "+", "speed × time since"],
    },
    {
      title: "Then it goes quiet",
      body: `A tunnel. A dead battery. The dots stop, and the app has to draw something.

The easy thing is to keep the car rolling. It looks wonderful, and nobody has any idea if it’s true. I’d let the car fade and draw a circle around the last place we were sure of. The longer the silence, the further the cab could have gone, so the circle grows.

Your phone already thinks this way. Every position it gives an app comes with a second number: how many metres *wrong* it might be.`,
      visual: "silence",
      formula: ["circle", "=", "speed", "×", "silence"],
    },
    {
      title: "A kind sort of lie",
      body: `I like the little car. The hopping version is closer to what we really know, and much worse at telling you your cab is coming. Somebody made up the boring bits so you could stop staring at the screen.

Here’s where I’d draw the line. Make up the movement between two things you know. When you’ve stopped knowing, *say so*.

And next time your cab sails through a building, don’t worry. It turned a corner. The map just hasn’t heard yet.`,
    },
  ],
  references: [
    { label: "GPS.gov · How accurate is GPS?", url: "https://www.gps.gov/gps-accuracy" },
    {
      label: "Gabriel Gambetta · Entity interpolation and dead reckoning in games",
      url: "https://www.gabrielgambetta.com/entity-interpolation.html",
    },
    {
      label: "MDN · The accuracy of a position",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/GeolocationCoordinates/accuracy",
    },
  ],
};
