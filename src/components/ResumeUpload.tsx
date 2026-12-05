"use client";

import { useCallback, useRef, useState } from "react";
import { formatFileSize } from "@/lib/api";

type Props = {
  file: File | null;
  onFile: (file: File | null) => void;
  error?: string | null;
  disabled?: boolean;
};

const ACCEPTED = ".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document";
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

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (disabled) return;
    const dropped = e.dataTransfer.files?.[0] || null;
    validateAndSet(dropped);
  };

  const displayError = error || localError;

  return (
    <div className="field">
      <span className="field-label">Resume upload</span>
      <div
        className={`dropzone ${dragOver ? "over" : ""} ${file ? "has-file" : ""} ${displayError ? "has-error" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        onClick={() => !disabled && inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED}
          className="sr-only"
          disabled={disabled}
          onChange={(e) => validateAndSet(e.target.files?.[0] || null)}
        />
        {file ? (
          <div className="file-info animate-in">
            <p className="file-name">{file.name}</p>
            <p className="file-size">{formatFileSize(file.size)}</p>
            <button
              type="button"
              className="linkish"
              onClick={(e) => {
                e.stopPropagation();
                validateAndSet(null);
                if (inputRef.current) inputRef.current.value = "";
              }}
            >
              Remove
            </button>
          </div>
        ) : (
          <div className="drop-hint">
            <p>Drop PDF or DOCX here</p>
            <p className="muted">or click to browse · max {MAX_MB}MB</p>
          </div>
        )}
      </div>
      {displayError ? <span className="hint error">{displayError}</span> : null}
    </div>
  );
}
