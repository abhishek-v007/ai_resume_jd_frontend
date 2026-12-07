export type ExperienceItem = {
  title: string;
  company: string;
  dates: string;
  bullets: string[];
};

export type SkillGroup = {
  category: string;
  items: string;
};

export type AchievementItem = {
  title: string;
  description: string;
};

export type ProjectItem = {
  name: string;
  description: string;
  tech: string;
};

export type ContactInfo = {
  name: string;
  headline: string;
  city: string;
  phone: string;
  email: string;
  linkedin: string;
  github: string;
};

export type CustomizedResume = {
  contact: ContactInfo;
  summary: string;
  skill_groups: SkillGroup[];
  skills: string[];
  experience: ExperienceItem[];
  education: string;
  achievements: AchievementItem[];
  projects: ProjectItem[];
  hobbies: string[];
  missing_keywords: string[];
  match_score: number;
  full_text: string;
};

export type CustomizeResult = {
  resume: CustomizedResume;
  original_text: string;
};
