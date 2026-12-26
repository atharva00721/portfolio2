// Just enough highlighting for the short snippets in these articles.
const TOKEN =
  /(\/\/[^\n]*|--[^\n]*|#[^\n]*)|('[^'\n]*'|"[^"\n]*"|\/\\s\+\/)|\b(type|function|const|return|if|for|in|string|def|and|or|not|CREATE|EXTENSION|IF|NOT|EXISTS|TEMP|TABLE|NULL|CHECK|DEFAULT|EXCLUDE|USING|WITH|WHERE|INSERT|INTO|VALUES)\b|\b(true|false|True|False|None|\d+)\b/g;
const STYLES = ["text-ink-muted italic", "text-emerald-700 dark:text-emerald-300", "text-sky-700 dark:text-sky-400", "text-amber-700 dark:text-amber-300"];

function highlight(source: string) {
  const out: React.ReactNode[] = [];
  let end = 0;
  for (const match of source.matchAll(TOKEN)) {
    const kind = match.slice(1).findIndex(Boolean);
    out.push(source.slice(end, match.index), <span key={match.index} className={STYLES[kind]}>{match[0]}</span>);
    end = match.index + match[0].length;
  }
  out.push(source.slice(end));
  return out;
}

export default function Code({ label, source }: { label: string; source: string }) {
  return (
    <figure className="my-7 rounded-2xl border p-1.5">
      <div className="overflow-hidden rounded-xl bg-[#f7f7f7] dark:bg-[#101010]">
        <figcaption className="border-b px-4 py-2.5 font-mono text-[11px] text-ink-muted">{label}</figcaption>
        <pre className="whitespace-pre-wrap break-words p-4 font-mono text-xs leading-6 text-ink">
          <code>{highlight(source)}</code>
        </pre>
      </div>
    </figure>
  );
}
