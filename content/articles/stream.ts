import type { Note } from "@/types";

export const stream: Note = {
  slug: "surviving-a-dropped-stream",
  project: "openui-device-kit",
  topic: "Interaction",
  title: "The slider should remember your thumb",
  summary:
    "What should happen to an edit when the screen it lives on is still loading, and then stops.",
  sections: [
    {
      title: "Half a screen",
      body: `An AI model sends an interface a few characters at a time. The slider shows up before the button does, so you reach for it. You drag it to 70. Then the connection drops.

What happens next is easy to get wrong. Start the stream, move the slider, let it fail, then retry.`,
      visual: "stream",
    },
    {
      title: "A default is a suggestion",
      formula: ["value", "=", "your edit", "or else", "the default"],
      body: `The retry sends the whole document again, default value included. If the newest message wins, the slider jumps back to \`15\` and your decision disappears without a word.

So OpenUI Device Kit remembers one extra bit for each slider: whether you have *touched* it. An untouched slider takes whatever default arrives. A touched one keeps your value.`,
      code: {
        label: "sdk/src/panel.cpp",
        source: `if(!inserted&&!iter->second.touched)iter->second.value=initial;`,
      },
    },
    {
      title: "Know which screen you are remembering",
      body: `Keeping a value is only safe if it is still the same question. A retry is accepted only for the document that was interrupted. A fresh start forgets everything, because 70 on one screen means nothing on another.`,
    },
    {
      title: "Lock the button, not the slider",
      body: `You can move the slider at any time, since moving it changes nothing outside the screen. Apply is different. It stays locked until a complete document arrives, so you can't act on half an interface.

I've only tested this in the native renderer on my laptop and in simulation, not on a physical display. A real touchscreen will have opinions of its own.`,
    },
  ],
  references: [
    { label: "OpenUI Device Kit · Source", url: "https://github.com/atharva00721/openui-device-kit" },
  ],
};
