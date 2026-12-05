"use client";

import { useMemo, useState } from "react";
import CoverLetterPanel from "@/components/CoverLetterPanel";
import Hero from "@/components/Hero";
import JdInput from "@/components/JdInput";
import MatchScore from "@/components/MatchScore";
import ResumePreview from "@/components/ResumePreview";
import ResumeUpload from "@/components/ResumeUpload";
import {
  customizeResumeStream,
  downloadResumePdf,
  generateCoverLetter,
} from "@/lib/api";
import type { CustomizedResume } from "@/lib/types";

const MIN_JD = 50;

export default function Home() {
  const [jd, setJd] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [jdError, setJdError] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [streamingText, setStreamingText] = useState("");
  const [resume, setResume] = useState<CustomizedResume | null>(null);
  const [originalText, setOriginalText] = useState("");

  const [downloading, setDownloading] = useState(false);
  const [coverLetter, setCoverLetter] = useState<string | null>(null);
  const [coverLoading, setCoverLoading] = useState(false);
  const [coverError, setCoverError] = useState<string | null>(null);

  const canSubmit = useMemo(() => {
    return jd.trim().length >= MIN_JD && !!file && !loading;
  }, [jd, file, loading]);

  async function onCustomize(e: React.FormEvent) {
    e.preventDefault();
    setJdError(null);
    setFileError(null);
    setFormError(null);
    setCoverLetter(null);
    setCoverError(null);

    if (jd.trim().length < MIN_JD) {
      setJdError(`Please paste at least ${MIN_JD} characters.`);
      return;
    }
    if (!file) {
      setFileError("Please upload a PDF or DOCX resume.");
      return;
    }

    setLoading(true);
    setResume(null);
    setStreamingText("");
    setOriginalText("");

    try {
      const result = await customizeResumeStream(jd, file, {
        onToken: (text) => setStreamingText((prev) => prev + text),
        onMeta: (meta) => setOriginalText(meta.original_text),
        onResult: (r) => {
          setResume(r.resume);
          setOriginalText(r.original_text);
        },
      });
      setResume(result.resume);
      setOriginalText(result.original_text);
      setStreamingText("");
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function onDownload() {
    if (!resume) return;
    setDownloading(true);
    setFormError(null);
    try {
      const blob = await downloadResumePdf(resume, "Customized Resume");
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "customized-resume.pdf";
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Download failed.");
    } finally {
      setDownloading(false);
    }
  }

  async function onCoverLetter() {
    if (!originalText || !jd.trim()) return;
    setCoverLoading(true);
    setCoverError(null);
    try {
      const letter = await generateCoverLetter(
        jd,
        originalText,
        resume?.summary
      );
      setCoverLetter(letter);
    } catch (err) {
      setCoverError(err instanceof Error ? err.message : "Failed to generate cover letter.");
    } finally {
      setCoverLoading(false);
    }
  }

  return (
    <main className="page">
      <Hero />

      <section id="workspace" className="workspace">
        <form className="input-panel" onSubmit={onCustomize}>
          <h2 className="section-title">Your inputs</h2>
          <p className="section-sub">
            One JD, one resume — we rewrite for fit without inventing experience.
          </p>

          <JdInput
            value={jd}
            onChange={setJd}
            error={jdError}
            disabled={loading}
          />
          <ResumeUpload
            file={file}
            onFile={setFile}
            error={fileError}
            disabled={loading}
          />

          {formError ? <p className="banner error">{formError}</p> : null}

          <button type="submit" className="btn primary" disabled={!canSubmit}>
            {loading ? "Customizing…" : "Customize resume"}
          </button>
        </form>

        <div className="output-panel">
          <div className="output-toolbar">
            <h2 className="section-title">Result</h2>
            <div className="toolbar-actions">
              {resume ? (
                <button
                  type="button"
                  className="btn primary"
                  onClick={onDownload}
                  disabled={downloading}
                >
                  {downloading ? "Preparing…" : "Download PDF"}
                </button>
              ) : null}
            </div>
          </div>

          {resume ? <MatchScore score={resume.match_score} /> : null}

          <ResumePreview
            resume={resume}
            streamingText={streamingText}
            isStreaming={loading}
          />

          {resume ? (
            <CoverLetterPanel
              coverLetter={coverLetter}
              loading={coverLoading}
              onGenerate={onCoverLetter}
              disabled={!originalText}
              error={coverError}
            />
          ) : null}
        </div>
      </section>

      <footer className="footer">
        <p>TailorResume · powered by Gemini</p>
      </footer>
    </main>
  );
}
