"use client";

import { Sparkle } from "@/components/Icons";

type Props = {
  keywords: string[];
};

export default function KeywordsPanel({ keywords }: Props) {
  if (!keywords.length) return null;

  return (
    <aside className="keyword-strip">
      <div className="keyword-title">
        <Sparkle />
        <div>
          <span>SUGGESTED KEYWORDS</span>
          <p>
            Present in the JD but not clearly evidenced — review before adding.
            Not part of the tailored resume.
          </p>
        </div>
      </div>
      <div className="keywords">
        {keywords.map((k) => (
          <span key={k}>{k}</span>
        ))}
      </div>
    </aside>
  );
}
