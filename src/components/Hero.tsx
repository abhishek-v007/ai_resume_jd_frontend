export default function Hero() {
  return (
    <header className="hero">
      <div className="hero-inner">
        <p className="brand">TailorResume</p>
        <h1 className="hero-line">
          Match your resume to the role — without rewriting from scratch.
        </h1>
        <p className="hero-sub">
          Paste a job description, upload your resume, and get a tailored version
          shaped for that posting.
        </p>
        <a href="#workspace" className="cta">
          Start customizing
        </a>
      </div>
      <div className="hero-wash" aria-hidden="true" />
    </header>
  );
}
