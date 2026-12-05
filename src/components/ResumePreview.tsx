"use client";

import type { CustomizedResume } from "@/lib/types";

type Props = {
  resume: CustomizedResume | null;
  streamingText?: string;
  isStreaming?: boolean;
};

export default function ResumePreview({ resume, streamingText, isStreaming }: Props) {
  if (isStreaming && !resume) {
    return (
      <article className="preview paper animate-fade">
        <p className="preview-eyebrow">Generating…</p>
        <pre className="stream-raw">{streamingText || "Connecting to model…"}</pre>
      </article>
    );
  }

  if (!resume) {
    return (
      <article className="preview paper muted-panel">
        <p className="preview-eyebrow">Output</p>
        <p className="empty">Your tailored resume will appear here.</p>
      </article>
    );
  }

  return (
    <article className="preview paper animate-fade">
      <p className="preview-eyebrow">Customized resume</p>

      {resume.summary ? (
        <section className="preview-section">
          <h3>Summary</h3>
          <p>{resume.summary}</p>
        </section>
      ) : null}

      {resume.skills?.length ? (
        <section className="preview-section">
          <h3>Skills</h3>
          <p className="skills-line">{resume.skills.join(" · ")}</p>
        </section>
      ) : null}

      {resume.experience?.length ? (
        <section className="preview-section">
          <h3>Experience</h3>
          {resume.experience.map((job, idx) => (
            <div key={`${job.company}-${job.title}-${idx}`} className="job">
              <p className="job-title">
                {[job.title, job.company].filter(Boolean).join(" — ")}
              </p>
              {job.dates ? <p className="job-dates">{job.dates}</p> : null}
              <ul>
                {job.bullets.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      ) : null}

      {resume.education ? (
        <section className="preview-section">
          <h3>Education</h3>
          <p className="pre-wrap">{resume.education}</p>
        </section>
      ) : null}

      {!resume.summary &&
      !resume.skills?.length &&
      !resume.experience?.length &&
      !resume.education &&
      resume.full_text ? (
        <section className="preview-section">
          <pre className="stream-raw">{resume.full_text}</pre>
        </section>
      ) : null}

      {resume.missing_keywords?.length ? (
        <section className="preview-section keywords">
          <h3>Suggested keywords to consider</h3>
          <p className="hint">
            Present in the JD but not clearly evidenced in your resume — review before adding.
          </p>
          <ul className="keyword-list">
            {resume.missing_keywords.map((k) => (
              <li key={k}>{k}</li>
            ))}
          </ul>
        </section>
      ) : null}
    </article>
  );
}
