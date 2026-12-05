"use client";

type Props = {
  value: string;
  onChange: (value: string) => void;
  error?: string | null;
  disabled?: boolean;
};

const MIN_LENGTH = 50;

export default function JdInput({ value, onChange, error, disabled }: Props) {
  const tooShort = value.trim().length > 0 && value.trim().length < MIN_LENGTH;

  return (
    <div className="field">
      <label htmlFor="jd" className="field-label">
        Job description
      </label>
      <textarea
        id="jd"
        className={`textarea ${error || tooShort ? "has-error" : ""}`}
        placeholder="Paste the full job description here…"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        rows={10}
      />
      <div className="field-meta">
        <span className={tooShort ? "hint warn" : "hint"}>
          {value.trim().length} characters
          {tooShort ? ` · need at least ${MIN_LENGTH}` : ""}
        </span>
        {error ? <span className="hint error">{error}</span> : null}
      </div>
    </div>
  );
}
