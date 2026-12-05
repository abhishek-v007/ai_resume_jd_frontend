export type ExperienceItem = {
  title: string;
  company: string;
  dates: string;
  bullets: string[];
};

export type CustomizedResume = {
  summary: string;
  skills: string[];
  experience: ExperienceItem[];
  education: string;
  missing_keywords: string[];
  match_score: number;
  full_text: string;
};

export type CustomizeResult = {
  resume: CustomizedResume;
  original_text: string;
};
