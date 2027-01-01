import { GITHUB_USERNAME } from "./github.ts";

// Single source of truth for personal data. `null` marks a value that is still unknown
// (see its TODO); components must skip null values, so a TODO can never reach the page.

export interface Education {
  institution: string;
  degree: string | null;
  start: string | null;
  end: string | null;
}

export interface Experience {
  company: string;
  role: string | null;
  start: string | null;
  end: string | null;
  summary: string;
}

export interface Profile {
  name: string;
  /** GitHub username. */
  handle: string;
  headline: string;
  bio: string[];
  status: string;
  location: string;
  links: { github: string; linkedin: string; x: string; email: string; resume: string };
  education: Education[];
  experience: Experience[];
}

export const profile: Profile = {
  name: "Shivprasad Mahind",
  handle: GITHUB_USERNAME,
  headline:
    "Final-year Computer Engineering student at PCCOE, seeking full-time AI and software engineering roles.",
  bio: [
    "I am a Final-year Computer Engineering student at PCCOE, actively seeking full-time AI and software engineering roles.",
    "My journey spans building AI-powered systems and full-stack applications, competing in hackathons, and contributing to open source projects. I work across the entire stack — from backend APIs and modern frontends to LLM integrations and RAG pipelines — and I thrive in environments where I can solve complex problems and ship fast.",
    "Beyond writing code, I've co-authored a deep learning research paper on medical image classification. Whether working independently on a critical problem or collaborating in a fast-paced hackathon environment, I bring a calm, methodical approach to building impactful solutions.",
    "Open-source contributor: pull requests to Kubernetes, TensorFlow and Sugar Labs.",
    "I'm drawn to the intersection of AI and engineering — where cutting-edge models meet production systems. Currently exploring the AI/ML domain and open source. Let's connect!",
  ],
  status: "Open to 2027 SDE, backend and AI/ML roles.",
  location: "Pimpri, Maharashtra",
  links: {
    github: `https://github.com/${GITHUB_USERNAME}`,
    linkedin: "https://www.linkedin.com/in/shivprasad-mahind08/",
    x: "https://x.com/Shivprasad_08",
    email: "shivprasad.mahind@gmail.com",
    resume: "/resume.pdf",
  },
  education: [
    {
      institution: "PCCOE",
      degree: null, // TODO: exact degree name
      start: null, // TODO: start year
      end: null, // TODO: graduation year
    },
  ],
  experience: [
    {
      company: "Deloitte",
      role: null, // TODO: exact internship title
      start: null, // TODO: start month
      end: null, // TODO: end month
      summary: "Icertis CLM configuration and API integration work.",
    },
  ],
};
