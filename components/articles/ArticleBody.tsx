import Link from "next/link";
import type { Note } from "@/types";
import { AskAgain, AskOnce, ItsList, PatchIt, YourList } from "./SaidDone";
import { Compose, Replay, Rules, SwapSides } from "./Interrupt";
import { LateLine, Morning } from "./Approve";
import { AutoReply, SkipMachines } from "./OutOfOffice";
import { BindDiagram, CauseDiagram, CooldownDiagram, LoopDiagram, PauseDiagram, PipelineDiagram, RiskDiagram, ThresholdDiagram } from "./Diagrams";
import { ChannelAsk, Confide } from "./Workspace";
import { CafeGame, SlipDemo } from "./Cafe";
import { Cabinet, Shift } from "./Chatbot";
import { Schedule } from "./Schedule";
import { KinderBox, PhoneDemo, StubbornBox } from "./StubbornBox";
import { DriveHome, GlideDemo, GuessDemo, SilenceDemo } from "./LittleCar";
import { GuessThree, PressAgain, PressOnce, ThreeWaits, TicketDemo } from "./Press";
import Code from "./Code";
import { Architecture, ConnectorExplorer, Identity, MemoryExplorer, PermissionSimulator } from "@/components/guide/Explorers";
import { ApprovalFlow, Deployment, Execution, Orchestration, Trace } from "@/components/guide/Runtime";
import { Formula } from "./Demo";
import { ArrowUpRight } from "lucide-react";

const diagrams = {
  press: PressOnce,
  guess: GuessThree,
  waits: ThreeWaits,
  tickets: TicketDemo,
  again: PressAgain,
  drive: DriveHome,
  glide: GlideDemo,
  guessroad: GuessDemo,
  silence: SilenceDemo,
  schedule: Schedule,
  stubborn: StubbornBox,
  phone: PhoneDemo,
  kinder: KinderBox,
  shift: Shift,
  cabinet: Cabinet,
  cafe: CafeGame,
  slips: SlipDemo,
  askonce: AskOnce,
  yourlist: YourList,
  itslist: ItsList,
  askagain: AskAgain,
  patchit: PatchIt,
  compose: Compose,
  replay: Replay,
  swap: SwapSides,
  rules: Rules,
  morning: Morning,
  lateline: LateLine,
  ooo: AutoReply,
  skip: SkipMachines,
  pause: PauseDiagram,
  risk: RiskDiagram,
  bind: BindDiagram,
  pipeline: PipelineDiagram,
  threshold: ThresholdDiagram,
  loop: LoopDiagram,
  cause: CauseDiagram,
  cooldown: CooldownDiagram,
  confide: Confide,
  channel: ChannelAsk,
  arch: Architecture,
  who: Identity,
  scopes: MemoryExplorer,
  plugs: ConnectorExplorer,
  access: PermissionSimulator,
  lifecycle: Execution,
  helpers: Orchestration,
  approvals: ApprovalFlow,
  trace: Trace,
  scale: Deployment,
};

// Article bodies use `code` for chips, *word* for italic serif and [text](/path) for links.
function inline(text: string) {
  return text.split(/(`[^`]+`|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/).map((part, i) => {
    if (i % 2 === 0) return part;
    if (part.startsWith("[")) {
      const [text, href] = part.slice(1, -1).split("](");
      return (
        <Link key={i} href={href} {...(href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })} className="text-ink underline decoration-rule underline-offset-4 hover:decoration-ink">
          {text}
        </Link>
      );
    }
    const inner = part.slice(1, -1);
    return part.startsWith("`") ? (
      <code key={i} className="rounded-md border bg-muted px-1.5 py-0.5 font-mono text-[0.82em] text-ink">
        {inner}
      </code>
    ) : (
      <em key={i} className="font-serif text-[1.18em] leading-none text-ink">
        {inner}
      </em>
    );
  });
}

export default function ArticleBody({ note }: { note: Note }) {
  return (
    <div className="space-y-20">
      {note.sections.map((section, i) => {
        const Diagram = section.visual && diagrams[section.visual];
        return (
          <section key={section.title} id={`section-${i}`} className="scroll-mt-8">
            <h2 className="mb-4 flex items-center gap-3 text-[17px] font-semibold text-ink after:h-px after:min-w-6 after:flex-1 after:bg-rule">
              {section.title}
            </h2>
            <div className="space-y-4 text-base leading-[1.75] text-ink-soft">
              {section.body.split(/\n{2,}/).map((paragraph) => (
                <p key={paragraph}>{inline(paragraph)}</p>
              ))}
            </div>
            {section.quote && (
              <p className="my-7 border-l-2 border-sky-400 pl-4 font-serif text-2xl italic leading-snug text-ink">
                {section.quote}
              </p>
            )}
            {Diagram && <Diagram />}
            {section.formula && <Formula parts={section.formula} />}
            {section.code && <Code {...section.code} />}
          </section>
        );
      })}
      <aside className="border-t border-rule pt-7">
        <h2 className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">Further reading</h2>
        <ul className="mt-4 space-y-3">
          {note.references.map((ref) => (
            <li key={ref.url}>
              <a
                href={ref.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm text-ink-soft underline decoration-rule underline-offset-4 hover:decoration-ink"
              >
                {ref.label}
                <ArrowUpRight size={15} className="shrink-0" aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
