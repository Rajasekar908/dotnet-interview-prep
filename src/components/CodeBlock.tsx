"use client";

import React, { useState } from "react";
import { Check, Copy } from "lucide-react";

interface CodeBlockProps {
  code: string;
  highlightedLines?: number[];
  title?: string;
}

const CSHARP_KEYWORDS = new Set([
  "var",
  "public",
  "private",
  "class",
  "async",
  "await",
  "return",
  "new",
  "using",
  "out",
  "bool",
  "int",
  "string",
  "void",
  "true",
  "false",
  "null",
]);

function highlightCSharpLine(line: string): React.ReactNode[] {
  const commentIndex = line.indexOf("//");
  const codePart = commentIndex >= 0 ? line.slice(0, commentIndex) : line;
  const commentPart = commentIndex >= 0 ? line.slice(commentIndex) : "";

  const tokens = codePart.split(/(\s+|[(){}[\].,:;<>=\[\]]|"[^"]*")/g);

  const nodes: React.ReactNode[] = tokens.map((tok, idx) => {
    if (!tok) return null;
    if (tok.startsWith('"') && tok.endsWith('"')) {
      return (
        <span key={idx} className="text-emerald-400">
          {tok}
        </span>
      );
    }
    if (CSHARP_KEYWORDS.has(tok)) {
      return (
        <span key={idx} className="text-violet-400 font-medium">
          {tok}
        </span>
      );
    }
    if (/^[A-Z][A-Za-z0-9_]*$/.test(tok)) {
      return (
        <span key={idx} className="text-sky-300">
          {tok}
        </span>
      );
    }
    if (/^\d+$/.test(tok)) {
      return (
        <span key={idx} className="text-amber-300">
          {tok}
        </span>
      );
    }
    return <span key={idx}>{tok}</span>;
  });

  if (commentPart) {
    nodes.push(
      <span key="comment" className="text-slate-400 italic">
        {commentPart}
      </span>
    );
  }
  return nodes;
}

export function CodeBlock({
  code,
  highlightedLines = [],
  title = "Program.cs",
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const lines = code.split("\n");
  const highlightSet = new Set(highlightedLines);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950 text-slate-100 shadow-sm">
      <div className="flex items-center justify-between px-3.5 py-2 bg-slate-900/90 border-b border-slate-800 text-xs">
        <div className="flex items-center gap-2">
          <span className="inline-flex gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
          </span>
          <span className="font-mono text-slate-400 ml-1">{title}</span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
          aria-label="Copy C# code"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-400">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <div className="overflow-x-auto py-2.5 text-xs sm:text-[13px] leading-relaxed font-mono">
        {lines.map((line, i) => {
          const lineNumber = i + 1;
          const isHighlighted = highlightSet.has(lineNumber);
          return (
            <div
              key={lineNumber}
              className={`flex px-3.5 transition-colors duration-200 ${
                isHighlighted
                  ? "bg-violet-500/20 border-l-2 border-violet-400"
                  : "border-l-2 border-transparent hover:bg-slate-900/50"
              }`}
            >
              <span className="select-none w-7 shrink-0 text-right pr-3 text-slate-500">
                {lineNumber}
              </span>
              <pre className="whitespace-pre text-slate-100">
                {highlightCSharpLine(line)}
              </pre>
            </div>
          );
        })}
      </div>
    </div>
  );
}
