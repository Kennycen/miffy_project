import { Fragment, type ReactNode } from 'react';

/** `**bold**` → <strong>. Everything else stays plain text (no HTML is ever injected). */
function inline(text: string): ReactNode[] {
  return text
    .split(/(\*\*[^*]+\*\*)/g)
    .map((part, i) =>
      part.startsWith('**') && part.endsWith('**') && part.length > 4 ? (
        <strong key={i}>{part.slice(2, -2)}</strong>
      ) : (
        <Fragment key={i}>{part}</Fragment>
      ),
    );
}

const BULLET = /^\s*(?:[-*•]|\d+[.)])\s+/;

/**
 * A tiny renderer for Mochi's answers: paragraphs, "- " / "1." lists, and **bold**.
 * Kept deliberately small (no markdown library) because the prompt asks for plain text.
 */
export function RichText({ text }: { text: string }) {
  const blocks: ReactNode[] = [];
  let list: string[] = [];
  let para: string[] = [];
  const flush = () => {
    if (para.length) blocks.push(<p key={blocks.length}>{inline(para.join(' '))}</p>);
    if (list.length)
      blocks.push(
        <ul key={blocks.length} className="flex flex-col gap-1">
          {list.map((item, i) => (
            <li key={i} className="flex gap-2">
              <span aria-hidden className="mt-[0.55em] block h-1.5 w-1.5 shrink-0 bg-accent-strong" />
              <span>{inline(item)}</span>
            </li>
          ))}
        </ul>,
      );
    para = [];
    list = [];
  };
  for (const line of text.split('\n')) {
    if (!line.trim()) flush();
    else if (BULLET.test(line)) {
      if (para.length) flush(); // a paragraph ends where a list starts
      list.push(line.replace(BULLET, ''));
    } else {
      if (list.length) flush();
      para.push(line.trim());
    }
  }
  flush();
  return <div className="flex flex-col gap-2">{blocks}</div>;
}
