import React from "react";
import { CheckCircle2 } from "lucide-react";

function renderInlineFormatting(text: string): React.ReactNode[] {
  // Support **bold** and *italic* cleanly without raw HTML injection
  const tokens = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith("**") && token.endsWith("**") && token.length > 4) {
      return (
        <strong key={idx} className="font-bold text-brand-navy">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith("*") && token.endsWith("*") && token.length > 2) {
      return (
        <em key={idx} className="italic text-slate-800">
          {token.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={idx}>{token}</React.Fragment>;
  });
}

/**
 * Shared safe Markdown block renderer used identically by both the public article page
 * and the Admin Blogs CMS live preview modal.
 */
export default function BlogContentRenderer({ content }: { content: string }) {
  const lines = (content || "").split(/\r?\n/);
  const blocks: React.ReactNode[] = [];
  let listItems: string[] = [];

  const flushList = (keyPrefix: string) => {
    if (listItems.length === 0) return;
    blocks.push(
      <ul key={`${keyPrefix}-ul`} className="space-y-2.5 my-4 pl-1">
        {listItems.map((item, i) => (
          <li key={i} className="flex items-start gap-2.5 text-sm sm:text-base text-slate-700 leading-relaxed">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
            <span>{renderInlineFormatting(item)}</span>
          </li>
        ))}
      </ul>
    );
    listItems = [];
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(`empty-${idx}`);
      return;
    }

    if (line.startsWith("- ") || line.startsWith("• ") || line.startsWith("* ")) {
      listItems.push(line.slice(2).trim());
      return;
    }

    flushList(`blk-${idx}`);

    if (line.startsWith("### ")) {
      blocks.push(
        <h3 key={`h3-${idx}`} className="text-lg sm:text-xl font-bold text-brand-navy font-manrope pt-3 pb-1">
          {line.slice(4).trim()}
        </h3>
      );
    } else if (line.startsWith("## ")) {
      blocks.push(
        <h2 key={`h2-${idx}`} className="text-xl sm:text-2xl font-extrabold text-brand-navy font-manrope pt-4 pb-1 border-b border-brand-border/60">
          {line.slice(3).trim()}
        </h2>
      );
    } else if (line.startsWith("> ")) {
      blocks.push(
        <blockquote
          key={`qt-${idx}`}
          className="my-4 p-4 rounded-2xl bg-amber-50/70 border-l-4 border-brand-orange text-sm sm:text-base text-brand-navy font-medium italic"
        >
          {renderInlineFormatting(line.slice(2).trim())}
        </blockquote>
      );
    } else {
      blocks.push(
        <p key={`p-${idx}`} className="text-sm sm:text-base text-slate-700 leading-relaxed">
          {renderInlineFormatting(line)}
        </p>
      );
    }
  });

  flushList("end");

  return <div className="space-y-3">{blocks}</div>;
}
