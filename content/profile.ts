import { GITHUB_USERNAME } from "./github.ts";

// Single source of truth for personal data. `null` marks a value that is still unknown
// (see its TODO); components must skip null values, so a TODO can never reach the page.

export interface Education {
  institution: string;
  shortName: string;
  degree: string;
  /** Graduation year. */
  end: string;
  cgpa: string;
}

export interface Experience {
  company: string;
  team: string;
  role: string;
  location: string;
  start: string;
  end: string;
  summary: string;
}

/** Shown only once every field is filled in. */
export interface Research {
  topic: string;
  title: string | null;
  venue: string | null;
  status: string | null;
  link: string | null;
}

export interface Profile {
  name: string;
  /** GitHub username. */
  handle: string;
  headline: string;
  bio: string;
  /** Lines of the README panel. */
  readme: string[];
  status: string;
  /** Shorter status for the sidebar. */
  shortStatus: string;
  location: string;
  links: { github: string; linkedin: string; kaggle: string; email: string; resume: string };
  /** What the downloaded resume is called. */
  resumeFileName: string;
  education: Education;
  /** Current position first. */
  experience: [Experience, ...Experience[]];
  research: Research[];
}

export const profile: Profile = {
  name: "Shivprasad Mahind",
  handle: GITHUB_USERNAME,
  headline: "Backend & AI Engineer",
  bio: "Final-year Computer Engineering student at PCCOE (2027). I build backend services, LLM applications, and distributed systems.",
  readme: [
    "Currently building: a Raft-replicated key-value store (Mini-Redis) — snapshots, linearizable reads, exactly-once sessions.",
    "Focus: backend systems, distributed consensus, and LLM retrieval pipelines.",
    "Open-source contributor: pull requests to Kubernetes, TensorFlow and Sugar Labs.",
  ],
  status: "Open to 2027 SDE, backend and AI/ML roles",
  shortStatus: "Open to 2027 SDE roles",
  location: "Pune, India",
  links: {
    github: `https://github.com/${GITHUB_USERNAME}`,
    linkedin: "https://www.linkedin.com/in/shivprasad-mahind08/",
    kaggle: "https://www.kaggle.com/shivprasadmahind08",
    email: "shivprasad.mahind@gmail.com",
    resume: "/resume.pdf",
  },
  resumeFileName: "Shivprasad_Mahind_Resume.pdf",
  education: {
    institution: "Pimpri Chinchwad College of Engineering",
    shortName: "PCCOE",
    degree: "B.Tech Computer Engineering",
    end: "2027",
    cgpa: "8.25",
  },
  experience: [
    {
      company: "Deloitte",
      team: "Audit & Assurance",
      role: "Technology / CLM Intern",
      location: "Pune",
      start: "Sep 2026",
      end: "present",
      summary: "Icertis contract lifecycle management configuration and API integrations.",
    },
  ],
  research: [
    {
      topic: "Co-authored deep-learning paper on retinopathy of prematurity screening",
      title: null, // TODO: exact paper title
      venue: null, // TODO: journal or conference
      status: null, // TODO: submitted, accepted or published
      link: null, // TODO: DOI or paper URL
    },
  ],
};
