import type { ReactNode } from "react";

// A small, safe version of Markdown: ## headings, - lists, 1. lists, > quotes, **bold**, [links](https://...) and
// ![what it shows](/photos/12). Text is never treated as HTML, so nothing typed in the admin panel can run as code.
const safeLink = (href: string) => /^(https?:\/\/|\/(?!\/)|mailto:|tel:|#)/i.test(href);
function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g).map((part, i) => {
    if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={i}>{part.slice(2, -2)}</strong>;
    const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(part);
    if (link && safeLink(link[2])) return <a key={i} href={link[2]} {...(link[2].startsWith("http") && { rel: "noopener" })}>{link[1]}</a>;
    return link ? link[1] : part;
  });
}
export function RichText({ text }: { text: string }) {
  const blocks = text.split(/\n\s*\n|\n(?=#{2,3} )|(?<=^#{2,3} .*)\n/m).map((b) => b.trim()).filter(Boolean);
  return (
    <div className="rich">
      {blocks.map((b, i) => {
        const heading = /^(#{2,3}) (.+)$/.exec(b);
        if (heading) return heading[1].length === 2 ? <h2 key={i}>{inline(heading[2])}</h2> : <h3 key={i}>{inline(heading[2])}</h3>;
        const image = /^!\[([^\]]*)\]\((\/photos\/\d+)\)$/.exec(b);
        if (image) return <img key={i} src={image[2]} srcSet={`${image[2]}?size=small 640w, ${image[2]} 1600w`} sizes="(max-width: 760px) 100vw, 720px" alt={image[1]} loading="lazy" />;
        const rows = b.split("\n");
        if (rows.every((r) => /^[-*] /.test(r))) return <ul key={i}>{rows.map((r, j) => <li key={j}>{inline(r.slice(2))}</li>)}</ul>;
        if (rows.every((r) => /^\d+\. /.test(r))) return <ol key={i}>{rows.map((r, j) => <li key={j}>{inline(r.replace(/^\d+\. /, ""))}</li>)}</ol>;
        if (rows.every((r) => /^> ?/.test(r))) return <blockquote key={i}>{rows.map((r, j) => <p key={j}>{inline(r.replace(/^> ?/, ""))}</p>)}</blockquote>;
        return <p key={i}>{rows.flatMap((r, j) => (j ? [<br key={`b${j}`} />, ...inline(r)] : inline(r)))}</p>;
      })}
    </div>
  );
}
