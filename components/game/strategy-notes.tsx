import React from "react";

type StrategyNotesProps = {
  notes: string;
};

// Simple markdown parser - handles basic formatting
function parseMarkdown(text: string): React.ReactNode[] {
  const lines = text.split('\n');
  const elements: React.ReactNode[] = [];

  lines.forEach((line, lineIdx) => {
    if (!line.trim()) {
      elements.push(<br key={`br-${lineIdx}`} />);
      return;
    }

    // Headers
    if (line.startsWith('### ')) {
      elements.push(<strong key={lineIdx} className="block text-xs">{line.slice(4)}</strong>);
      return;
    }
    if (line.startsWith('## ')) {
      elements.push(<strong key={lineIdx} className="block text-sm">{line.slice(3)}</strong>);
      return;
    }
    if (line.startsWith('# ')) {
      elements.push(<strong key={lineIdx} className="block">{line.slice(2)}</strong>);
      return;
    }

    // List items
    if (line.match(/^[-*] /)) {
      elements.push(
        <div key={lineIdx} className="flex gap-1">
          <span>•</span>
          <span>{parseInline(line.slice(2))}</span>
        </div>
      );
      return;
    }

    // Numbered list
    const numMatch = line.match(/^(\d+)\. /);
    if (numMatch) {
      elements.push(
        <div key={lineIdx} className="flex gap-1">
          <span>{numMatch[1]}.</span>
          <span>{parseInline(line.slice(numMatch[0].length))}</span>
        </div>
      );
      return;
    }

    // Regular paragraph
    elements.push(<span key={lineIdx}>{parseInline(line)} </span>);
  });

  return elements;
}

// Parse inline markdown: **bold**, *italic*, `code`
function parseInline(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  let remaining = text;
  let key = 0;

  while (remaining) {
    // Bold **text**
    const boldMatch = remaining.match(/\*\*(.+?)\*\*/);
    if (boldMatch && boldMatch.index !== undefined) {
      if (boldMatch.index > 0) {
        parts.push(remaining.slice(0, boldMatch.index));
      }
      parts.push(<strong key={key++}>{boldMatch[1]}</strong>);
      remaining = remaining.slice(boldMatch.index + boldMatch[0].length);
      continue;
    }

    // Italic *text*
    const italicMatch = remaining.match(/\*(.+?)\*/);
    if (italicMatch && italicMatch.index !== undefined) {
      if (italicMatch.index > 0) {
        parts.push(remaining.slice(0, italicMatch.index));
      }
      parts.push(<em key={key++}>{italicMatch[1]}</em>);
      remaining = remaining.slice(italicMatch.index + italicMatch[0].length);
      continue;
    }

    // Code `text`
    const codeMatch = remaining.match(/`(.+?)`/);
    if (codeMatch && codeMatch.index !== undefined) {
      if (codeMatch.index > 0) {
        parts.push(remaining.slice(0, codeMatch.index));
      }
      parts.push(<code key={key++} className="bg-black/30 px-1 text-yellow-300">{codeMatch[1]}</code>);
      remaining = remaining.slice(codeMatch.index + codeMatch[0].length);
      continue;
    }

    // No more matches, add remaining text
    parts.push(remaining);
    break;
  }

  return parts;
}

export function StrategyNotes({ notes }: StrategyNotesProps) {
  if (!notes) return null;

  return (
    <div className="strategy-notes">
      <div className="strategy-notes__content">
        {parseMarkdown(notes)}
      </div>
    </div>
  );
}
