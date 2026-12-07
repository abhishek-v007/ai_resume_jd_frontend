"use client";

import { Download } from "@/components/Icons";
import type { CustomizedResume, SkillGroup } from "@/lib/types";

type Props = {
  resume: CustomizedResume | null;
  isLoading?: boolean;
  downloading?: boolean;
  onDownload?: () => void;
};

function resolveSkillGroups(resume: CustomizedResume): SkillGroup[] {
  if (resume.skill_groups?.length) return resume.skill_groups;
  if (!resume.skills?.length) return [];
  return resume.skills.map((line) => {
    if (line.includes(":")) {
      const [category, ...rest] = line.split(":");
      return { category: category.trim(), items: rest.join(":").trim() };
    }
    return { category: "", items: line };
  });
}

export default function ResumePreview({
  resume,
  isLoading,
  downloading,
  onDownload,
}: Props) {
  if (isLoading && !resume) {
    return (
      <article className="paper resume-paper">
        <div className="paper-toolbar">
          <span className="eyebrow">TAILORED RESUME</span>
        </div>
        <div className="resume-doc">
          <p className="empty-copy">Tailoring your resume — usually under a minute.</p>
        </div>
      </article>
    );
  }

  if (!resume) return null;

  const c = resume.contact || {
    name: "",
    headline: "",
    city: "",
    phone: "",
    email: "",
    linkedin: "",
    github: "",
  };
  const contactBits = [c.city, c.phone, c.email, c.linkedin, c.github].filter(Boolean);
  const skillGroups = resolveSkillGroups(resume);
  const achievements = resume.achievements || [];
  const projects = resume.projects || [];
  const hobbies = resume.hobbies || [];

  return (
    <article className="paper resume-paper">
      <div className="paper-toolbar">
        <div>
          <span className="eyebrow">TAILORED RESUME</span>
          <span className="saved-mark">
            <i /> Ready to download
          </span>
        </div>
        {onDownload ? (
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

      <div className="resume-doc">
        <header className="ats-header">
          <h2 className="ats-name">{c.name || "Customized Resume"}</h2>
          {c.headline ? <p className="ats-headline">{c.headline}</p> : null}
          {contactBits.length ? (
            <p className="ats-contact">{contactBits.join(" · ")}</p>
          ) : null}
        </header>

        {resume.summary ? (
          <section className="ats-section">
            <h3>SUMMARY</h3>
            <p>{resume.summary}</p>
          </section>
        ) : null}

        {skillGroups.length ? (
          <section className="ats-section">
            <h3>SKILLS</h3>
            <div className="ats-skills">
              {skillGroups.map((group, i) => (
                <p key={`${group.category}-${i}`}>
                  {group.category ? (
                    <>
                      <strong>{group.category}:</strong> {group.items}
                    </>
                  ) : (
                    group.items
                  )}
                </p>
              ))}
            </div>
          </section>
        ) : null}

        {resume.experience?.length ? (
          <section className="ats-section">
            <h3>EXPERIENCE</h3>
            {resume.experience.map((job, idx) => (
              <div key={`${job.company}-${job.title}-${idx}`} className="ats-job">
                <div className="ats-job-head">
                  <p className="ats-job-title">
                    {[job.title, job.company].filter(Boolean).join(" · ")}
                  </p>
                  {job.dates ? <span className="ats-job-dates">{job.dates}</span> : null}
                </div>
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
          <section className="ats-section">
            <h3>EDUCATION</h3>
            {resume.education.split("\n").filter(Boolean).map((line, i) => (
              <p key={i}>{line}</p>
            ))}
          </section>
        ) : null}

        {achievements.length ? (
          <section className="ats-section">
            <h3>ACHIEVEMENTS</h3>
            {achievements.map((item, i) => (
              <p key={i}>
                {item.title ? <strong>{item.title}</strong> : null}
                {item.title && item.description ? " — " : null}
                {item.description}
              </p>
            ))}
          </section>
        ) : null}

        {projects.length ? (
          <section className="ats-section">
            <h3>PERSONAL PROJECTS</h3>
            {projects.map((project, i) => (
              <div key={i} className="ats-project">
                <p className="ats-project-title">
                  <strong>
                    {[project.name, project.tech].filter(Boolean).join(" — ")}
                  </strong>
                </p>
                {project.description ? <p>{project.description}</p> : null}
              </div>
            ))}
          </section>
        ) : null}

        {hobbies.length ? (
          <section className="ats-section">
            <h3>HOBBIES</h3>
            <p>{hobbies.join(" · ")}</p>
          </section>
        ) : null}
      </div>
    </article>
  );
}
