"use client";

type Props = {
  coverLetter: string | null;
  loading: boolean;
  onGenerate: () => void;
  disabled?: boolean;
  error?: string | null;
};

export default function CoverLetterPanel({
  coverLetter,
  loading,
  onGenerate,
  disabled,
  error,
}: Props) {
  return (
    <section className="cover-panel paper animate-fade">
      <div className="cover-head">
        <div>
          <h3>Cover letter</h3>
          <p className="hint">Optional — drafted from the same JD and resume.</p>
        </div>
        <button
          type="button"
          className="btn secondary"
          onClick={onGenerate}
          disabled={disabled || loading}
        >
          {loading ? "Writing…" : coverLetter ? "Regenerate" : "Generate cover letter"}
        </button>
      </div>
      {error ? <p className="hint error">{error}</p> : null}
      {coverLetter ? (
        <pre className="cover-body">{coverLetter}</pre>
      ) : (
        <p className="empty">No cover letter yet.</p>
      )}
    </section>
  );
}
