"use client";

import { useState } from "react";
import { RepoIcon } from "@primer/octicons-react";
import Box from "@/components/ui/Box";
import Button from "@/components/ui/Button";
import Link from "@/components/ui/Link";
import Pill from "@/components/ui/Pill";
import SectionHeading from "@/components/ui/SectionHeading";
import { GITHUB_URL } from "@/config/profile";

interface ProjectData {
  name: string;
  repo?: string; // GitHub repo name, when it differs from the display name
  demo?: string; // live demo URL
  description: string;
  language: string;
  langColor: string;
  topics: string[];
}

const FEATURED_COUNT = 5;

export default function Projects() {
  const [showAll, setShowAll] = useState(false);

  const projects: ProjectData[] = [
    // Featured: shown by default
    {
      name: "Mini-Redis",
      repo: "mini_redis",
      description: "Raft-replicated key-value store over TCP, built from scratch in Python. Leader election, log replication, snapshots with log compaction, linearizable reads, and exactly-once client sessions.",
      language: "Python",
      langColor: "#3572A5",
      topics: ["python", "asyncio", "raft", "grpc", "distributed-systems"]
    },
    {
      name: "CodeGraph",
      demo: "https://code-graph-ashy.vercel.app",
      description: "Open-source, AI-powered tool that turns any public GitHub repository into an interactive 2D knowledge graph using AST analysis and LLMs.",
      language: "Python",
      langColor: "#3572A5",
      topics: ["python", "fastapi", "react", "tree-sitter", "networkx"]
    },
    {
      name: "Briefly",
      demo: "https://briefly-three-sigma.vercel.app",
      description: "RAG workspace for uploading PDFs into sessions and chatting with them, built with FastAPI, PostgreSQL, FAISS, Groq, and Next.js.",
      language: "TypeScript",
      langColor: "#3178c6",
      topics: ["nextjs", "fastapi", "postgresql", "faiss", "groq", "rag"]
    },
    {
      name: "Collaborative Code Editor",
      repo: "CodeEditor",
      description: "Real-time collaborative code editor supporting concurrent programming rooms, syntax highlighting, and live synchronization.",
      language: "JavaScript",
      langColor: "#f1e05a",
      topics: ["react", "socket-io", "nodejs", "monaco-editor"]
    },
    {
      name: "Medical Graph RAG",
      repo: "Medical_graph_rag",
      description: "Advanced medical knowledge graph RAG platform utilizing Neo4j and LLMs to provide clinical context-aware answers to complex medical questions.",
      language: "Python",
      langColor: "#3572A5",
      topics: ["python", "rag", "neo4j", "llm", "healthcare"]
    },
    // Behind "Show more"
    {
      name: "VoiceKhata",
      description: "Ledger (khata) app for Indian kirana stores with a Sarvam AI business advisor, a real-time transaction feed, and credit (udhar) and GST tracking.",
      language: "Python",
      langColor: "#3572A5",
      topics: ["fastapi", "react", "postgresql", "websockets", "sarvam-ai"]
    },
    {
      name: "URL Shortener",
      repo: "URL_Shotrner",
      description: "URL shortener and redirect service.",
      language: "JavaScript",
      langColor: "#f1e05a",
      topics: ["nodejs", "express", "redis", "mongodb", "system-design"]
    },
    {
      name: "FoodBridge",
      description: "MERN-stack platform that acts as a bridge to redirect surplus food from commercial outlets to local shelters and NGOs.",
      language: "JavaScript",
      langColor: "#f1e05a",
      topics: ["react", "express", "mongodb", "node", "social-impact"]
    },
    {
      name: "HobbyMatch",
      description: "A full-stack matchmaking application connecting individuals based on shared hobbies, featuring premium chat systems.",
      language: "JavaScript",
      langColor: "#f1e05a",
      topics: ["react", "nodejs", "mongodb", "socket-io", "tailwindcss"]
    },
    {
      name: "BudgetBuddy",
      description: "A modern, responsive personal finance assistant featuring intuitive expense visualizers, categorizations, and budget trackers.",
      language: "JavaScript",
      langColor: "#f1e05a",
      topics: ["react", "tailwind", "chartjs", "finance"]
    },
    {
      name: "Prep",
      description: "Interactive interview preparation dashboard supplying customized technical roadmaps, mock questions, and flashcard sets.",
      language: "TypeScript",
      langColor: "#3178c6",
      topics: ["react", "typescript", "education", "prep"]
    }
  ];

  const displayedProjects = showAll ? projects : projects.slice(0, FEATURED_COUNT);

  return (
    <section id="projects" aria-label="Projects">
      <SectionHeading
        action={
          <Link href={`${GITHUB_URL}?tab=repositories`} className="text-sm">
            View all repositories
          </Link>
        }
      >
        Projects
      </SectionHeading>

      <div className="grid gap-4 lg:grid-cols-2">
        {displayedProjects.map((project) => (
          <Box key={project.name} bodyClassName="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <RepoIcon size={16} className="shrink-0 text-fg-muted" />
              <h3 className="text-sm font-semibold">
                <Link href={`${GITHUB_URL}/${project.repo ?? project.name}`}>{project.name}</Link>
              </h3>
            </div>
            <p className="flex-1 text-sm text-fg-muted">{project.description}</p>
            <div className="flex flex-wrap gap-2">
              {project.topics.map((topic) => (
                <Pill key={topic}>{topic}</Pill>
              ))}
            </div>
            <div className="flex items-center justify-between text-xs text-fg-muted">
              <span className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-pill" style={{ backgroundColor: project.langColor }} />
                {project.language}
              </span>
              {project.demo && (
                <Link href={project.demo} aria-label={`${project.name} live demo`}>
                  Live demo
                </Link>
              )}
            </div>
          </Box>
        ))}
      </div>

      <div className="mt-4 flex justify-center">
        <Button onClick={() => setShowAll(!showAll)}>{showAll ? "Show less" : "Show more"}</Button>
      </div>
    </section>
  );
}
