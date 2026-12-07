import Link from "next/link";
import { ArrowUpRight } from "@/components/Icons";

export default function Hero() {
  return (
    <main className="landing">
      <div className="mist mist-one" aria-hidden="true" />
      <div className="mist mist-two" aria-hidden="true" />
      <div className="angle-wash" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />
      <section className="hero">
        <div className="brand-lockup" aria-label="TailorResume">
          Tailor<span>Resume</span>
        </div>
        <h1>Match your resume to the role — without rewriting from scratch.</h1>
        <p>
          Paste a job description, upload your resume, and get a tailored version
          shaped for that posting.
        </p>
        <Link href="/customize" className="primary hero-cta">
          Start customizing <ArrowUpRight />
        </Link>
      </section>
      <div className="landing-index">01&nbsp;&nbsp;/&nbsp;&nbsp;TAILORED FOR WHAT’S NEXT</div>
    </main>
  );
}
