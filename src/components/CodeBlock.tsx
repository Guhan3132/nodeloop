"use client";

import { Check, Copy } from "lucide-react";
import { highlight } from "sugar-high";
import { useMemo, useState } from "react";

const language = (file: string) => (file === "terminal" ? "bash" : file.endsWith(".css") ? "css" : file.endsWith(".ts") ? "ts" : "tsx");

export function CodeBlock({ code, file }: { code: string; file: string }) {
  const [copied, setCopied] = useState(false);
  // sugar-high escapes the source, and the code here is our own, so injecting its output is safe.
  const html = useMemo(() => (file === "terminal" ? null : highlight(code)), [code, file]);
  return (
    // Always dark, like VS Code Dark+, on every page. The colours live in globals.css under .code-dark.
    <div className="code-dark overflow-hidden rounded-xl border">
      <div className="code-dark-bar flex items-center justify-between border-b px-4 py-2 text-xs">
        <span className="flex min-w-0 items-center gap-2">
          <span className="truncate font-mono">{file}</span>
          <span className="code-dark-tag rounded px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide">{language(file)}</span>
        </span>
        <button
          type="button"
          onClick={() => {
            navigator.clipboard?.writeText(code);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          }}
          className="code-dark-button flex shrink-0 items-center gap-1 rounded px-2 py-1 focus-visible:outline-2 focus-visible:outline-offset-2 pointer-coarse:min-h-11 pointer-coarse:px-3"
        >
          {copied ? <Check size={12} aria-hidden /> : <Copy size={12} aria-hidden />} {copied ? "Copied" : "Copy"}
        </button>
        <span role="status" className="sr-only">
          {copied ? `Copied ${file}` : ""}
        </span>
      </div>
      <pre className="max-h-96 overflow-auto p-4 font-mono text-xs leading-relaxed">
        {html ? <code dangerouslySetInnerHTML={{ __html: html }} /> : <code>{code}</code>}
      </pre>
    </div>
  );
}
