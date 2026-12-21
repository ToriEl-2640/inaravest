"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyLinkButton({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(url);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch {
          window.prompt("Copy this link:", url);
        }
      }}
      className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-forest-800/20 bg-white px-4 text-sm font-semibold text-forest-800 hover:bg-forest-50"
    >
      {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
      {copied ? "Copied" : "Copy link"}
    </button>
  );
}

export function ShareButtons({ url, title }: { url: string; title: string }) {
  const text = encodeURIComponent(`${title} - help me build something that lasts: ${url}`);
  const u = encodeURIComponent(url);
  const cls =
    "inline-flex min-h-11 items-center rounded-xl border border-forest-800/20 bg-white px-4 text-sm font-semibold text-forest-800 hover:bg-forest-50";
  return (
    <div className="flex flex-wrap gap-2">
      <a className={cls} href={`https://wa.me/?text=${text}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
      <a className={cls} href={`https://www.facebook.com/sharer/sharer.php?u=${u}`} target="_blank" rel="noopener noreferrer">Facebook</a>
      <a className={cls} href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${u}`} target="_blank" rel="noopener noreferrer">X</a>
      <CopyLinkButton url={url} />
    </div>
  );
}
