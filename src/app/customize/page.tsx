"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import CoverLetterPanel from "@/components/CoverLetterPanel";
import { ArrowUpRight } from "@/components/Icons";
import JdInput from "@/components/JdInput";
import KeywordsPanel from "@/components/KeywordsPanel";
import MatchScore from "@/components/MatchScore";
import ResumePreview from "@/components/ResumePreview";
import ResumeUpload from "@/components/ResumeUpload";
import {
  customizeResume,
  downloadCoverLetterPdf,
  downloadResumePdf,
  generateCoverLetter,
  triggerBlobDownload,
} from "@/lib/api";
import type { CustomizedResume } from "@/lib/types";

const MIN_JD = 50;

const SAMPLE_JD = `We’re looking for a Senior Product Designer to lead end-to-end product design for our B2B platform. You’ll partner with product and engineering, turn complex workflows into intuitive experiences, and evolve our design system. The ideal candidate has strong systems thinking, prototyping, user research, and cross-functional leadership skills.`;

export default function CustomizePage() {
  const [jd, setJd] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [jdError, setJdError] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [resume, setResume] = useState<CustomizedResume | null>(null);
  const [originalText, setOriginalText] = useState("");

  const [downloading, setDownloading] = useState(false);
  const [coverDownloading, setCoverDownloading] = useState(false);
  const [coverLetter, setCoverLetter] = useState<string | null>(null);
  const [coverLoading, setCoverLoading] = useState(false);
  const [coverError, setCoverError] = useState<string | null>(null);

  // Sync lock — React setState is async, so double-clicks can fire 2+ Gemini calls
  // before `loading` flips true (easy to hit free-tier rate limits).
  const customizeInFlight = useRef(false);
  const coverInFlight = useRef(false);

  const canSubmit = useMemo(() => {
    return jd.trim().length >= MIN_JD && !!file && !loading;
  }, [jd, file, loading]);

  const candidateName = resume?.contact?.name || "Candidate";

  async function loadCoverLetter(
    jdText: string,
    resumeText: string,
    summary?: string
  ) {
    if (coverInFlight.current) return;
    coverInFlight.current = true;
    setCoverLoading(true);
    setCoverError(null);
    try {
      const letter = await generateCoverLetter(jdText, resumeText, summary);
      setCoverLetter(letter);
    } catch (err) {
      setCoverError(
        err instanceof Error ? err.message : "Failed to generate cover letter."
      );
    } finally {
      coverInFlight.current = false;
      setCoverLoading(false);
    }
  }

  async function onCustomize(e: React.FormEvent) {
    e.preventDefault();
    if (customizeInFlight.current || loading) return;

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

    customizeInFlight.current = true;
    setLoading(true);
    setResume(null);
    setOriginalText("");

    try {
      const result = await customizeResume(jd, file);
      setResume(result.resume);
      setOriginalText(result.original_text);
      // Cover letter is opt-in — only generate when the user asks.
      window.setTimeout(() => {
        document
          .getElementById("results")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 50);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong.";
      setFormError(
        /rate|quota|429/i.test(message)
          ? `${message} Wait about 60 seconds, then try once — do not click repeatedly.`
          : message
      );
    } finally {
      customizeInFlight.current = false;
      setLoading(false);
    }
  }

  async function onDownloadResume() {
    if (!resume) return;
    setDownloading(true);
    setFormError(null);
    try {
      const blob = await downloadResumePdf(resume, candidateName);
      triggerBlobDownload(blob, `${candidateName.replace(/\s+/g, "_")}_resume.pdf`);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Download failed.");
    } finally {
      setDownloading(false);
    }
  }

  async function onDownloadCover() {
    if (!coverLetter) return;
    setCoverDownloading(true);
    setCoverError(null);
    try {
      const blob = await downloadCoverLetterPdf(coverLetter, candidateName);
      triggerBlobDownload(
        blob,
        `${candidateName.replace(/\s+/g, "_")}_cover_letter.pdf`
      );
    } catch (err) {
      setCoverError(err instanceof Error ? err.message : "Download failed.");
    } finally {
      setCoverDownloading(false);
    }
  }

  return (
    <main className="workspace-page">
      <header className="topbar">
        <Link href="/" className="mini-brand">
          Tailor<span>Resume</span>
        </Link>
        <div className="topbar-divider" />
        <span className="topbar-label">Customize</span>
        <div className="step-status">
          <span>01</span>
          <i />
          <span className={resume ? "" : "muted"}>02</span>
        </div>
      </header>

      <section className="input-section">
        <div className="section-intro">
          <span className="section-number">01 / INPUTS</span>
          <h1>Shape your application.</h1>
          <p>
            Add the role and your current resume. We’ll sharpen the fit without
            changing your story.
          </p>
        </div>

        <form onSubmit={onCustomize}>
          <div className="input-grid">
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
          </div>

          {formError ? <p className="banner error">{formError}</p> : null}

          <div className="input-actions">
            <button
              type="button"
              className="sample-link"
              onClick={() => setJd(SAMPLE_JD)}
              disabled={loading}
            >
              Use sample content
            </button>
            <button
              type="submit"
              className="primary customize-button"
              disabled={!canSubmit}
            >
              {loading ? (
                <>
                  <span className="spinner" /> Working… please wait (up to 2 min)
                </>
              ) : (
                <>
                  Customize resume <ArrowUpRight size={17} />
                </>
              )}
            </button>
          </div>
        </form>
      </section>

      {resume || loading ? (
        <section className="results-section" id="results">
          <div className="results-heading">
            <div>
              <span className="section-number">02 / YOUR RESULTS</span>
              <h2>{loading && !resume ? "Working…" : "Ready for the role."}</h2>
            </div>
            {resume ? <MatchScore score={resume.match_score} /> : null}
          </div>

          {resume?.missing_keywords?.length ? (
            <KeywordsPanel keywords={resume.missing_keywords} />
          ) : null}

          <div className="documents-grid">
            <ResumePreview
              resume={resume}
              isLoading={loading}
              downloading={downloading}
              onDownload={resume ? onDownloadResume : undefined}
            />
            {resume ? (
              <CoverLetterPanel
                coverLetter={coverLetter}
                loading={coverLoading}
                downloading={coverDownloading}
                onGenerate={() =>
                  loadCoverLetter(jd, originalText, resume.summary)
                }
                onDownload={onDownloadCover}
                disabled={!originalText || coverLoading}
                error={coverError}
              />
            ) : null}
          </div>
        </section>
      ) : (
        <section className="empty-results" aria-label="Awaiting customization">
          <div className="empty-line">
            <span>02</span>
            <i />
          </div>
          <p>Your tailored resume will appear here.</p>
        </section>
      )}
    </main>
  );
}
