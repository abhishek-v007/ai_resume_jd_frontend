"use client";

type Props = {
  value: string;
  onChange: (value: string) => void;
  error?: string | null;
  disabled?: boolean;
};

const MIN_LENGTH = 50;
const MAX_LENGTH = 5000;

export default function JdInput({ value, onChange, error, disabled }: Props) {
  const tooShort = value.trim().length > 0 && value.trim().length < MIN_LENGTH;

  return (
    <div className="field-group jd-group">
      <div className="field-label">
        <label htmlFor="jd">Job description</label>
        <span>
          {value.length.toLocaleString()} / {MAX_LENGTH.toLocaleString()}
        </span>
      </div>
      <textarea
        id="jd"
        maxLength={MAX_LENGTH}
        className={error || tooShort ? "has-error" : ""}
        placeholder="Paste the full job description here…"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
      />
      {(tooShort || error) && (
        <div className="field-meta">
          {tooShort ? (
            <span className="hint warn">Need at least {MIN_LENGTH} characters</span>
          ) : null}
          {error ? <span className="hint error">{error}</span> : null}
        </div>
      )}
    </div>
  );
}
