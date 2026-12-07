"use client";

import { useCallback, useRef, useState } from "react";
import { FileText, Upload } from "@/components/Icons";
import { formatFileSize } from "@/lib/api";

type Props = {
  file: File | null;
  onFile: (file: File | null) => void;
  error?: string | null;
  disabled?: boolean;
};

const ACCEPTED =
  ".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document";
const MAX_MB = 5;

export default function ResumeUpload({ file, onFile, error, disabled }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const validateAndSet = useCallback(
    (next: File | null) => {
      setLocalError(null);
      if (!next) {
        onFile(null);
        return;
      }
      const name = next.name.toLowerCase();
      if (!name.endsWith(".pdf") && !name.endsWith(".docx")) {
        setLocalError("Only PDF and DOCX files are supported.");
        onFile(null);
        return;
      }
      if (next.size > MAX_MB * 1024 * 1024) {
        setLocalError(`File is too large. Maximum size is ${MAX_MB}MB.`);
        onFile(null);
        return;
      }
      onFile(next);
    },
    [onFile]
  );

  const displayError = error || localError;

  return (
    <div className="field-group">
      <div className="field-label">
        <label>Current resume</label>
        <span>PDF or DOCX · MAX {MAX_MB} MB</span>
      </div>

      {file ? (
        <div className={`uploaded-file ${displayError ? "has-error" : ""}`}>
          <div className="file-icon">
            <FileText />
          </div>
          <div className="file-meta">
            <strong>{file.name}</strong>
            <span>
              {formatFileSize(file.size)} · Ready to customize
            </span>
          </div>
          <button
            type="button"
            aria-label="Remove uploaded resume"
            disabled={disabled}
            onClick={() => {
              validateAndSet(null);
              if (inputRef.current) inputRef.current.value = "";
            }}
          >
            ×
          </button>
          <div className="upload-progress" />
        </div>
      ) : (
        <button
          type="button"
          className={`upload-zone ${dragOver ? "dragging" : ""} ${displayError ? "has-error" : ""}`}
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            if (!disabled) setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            if (disabled) return;
            validateAndSet(e.dataTransfer.files?.[0] || null);
          }}
        >
          <span className="upload-icon">
            <Upload />
          </span>
          <strong>Drop your resume here</strong>
          <span>
            or <u>browse your files</u>
          </span>
        </button>
      )}

      <input
        ref={inputRef}
        className="visually-hidden"
        type="file"
        accept={ACCEPTED}
        disabled={disabled}
        onChange={(e) => validateAndSet(e.target.files?.[0] || null)}
      />

      {displayError ? <span className="hint error">{displayError}</span> : null}
    </div>
  );
}
