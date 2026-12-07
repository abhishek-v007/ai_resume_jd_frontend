"use client";

import { Download, Sparkle } from "@/components/Icons";

type Props = {
  coverLetter: string | null;
  loading: boolean;
  downloading?: boolean;
  onGenerate: () => void;
  onDownload: () => void;
  disabled?: boolean;
  error?: string | null;
};

export default function CoverLetterPanel({
  coverLetter,
  loading,
  downloading,
  onGenerate,
  onDownload,
  disabled,
  error,
}: Props) {
  return (
    <article className="paper cover-paper">
      <div className="paper-toolbar">
        <span className="eyebrow">COVER LETTER</span>
        <div className="toolbar-actions">
          <button
            type="button"
            className="regenerate"
            onClick={onGenerate}
            disabled={disabled || loading}
          >
            <Sparkle size={15} /> {loading ? "Writing…" : coverLetter ? "Regenerate" : "Generate"}
          </button>
          {coverLetter ? (
            <button
              type="button"
              className="download-button"
              onClick={onDownload}
              disabled={downloading}
            >
              <Download /> {downloading ? "Preparing…" : "Download PDF"}
            </button>
          ) : null}
        </div>
      </div>

      <div className={`letter-content ${loading ? "is-regenerating" : ""}`}>
        {error ? <p className="hint error">{error}</p> : null}
        {loading && !coverLetter ? (
          <p className="empty-copy">Writing cover letter…</p>
        ) : coverLetter ? (
          coverLetter.split(/\n\n+/).map((para, i) => (
            <p key={i}>{para}</p>
          ))
        ) : (
          <p className="empty-copy">
            Cover letter is optional. Click Generate when you want one.
          </p>
        )}
      </div>
    </article>
  );
}
