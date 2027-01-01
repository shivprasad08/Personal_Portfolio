// Single source of truth for projects. Stars, languages and dates come from GitHub.
// Every summary and highlight is taken from the project's README or code.

export interface Project {
  /** Exact repository name under the GitHub account; the build fails if it isn't public. */
  repo: string;
  title: string;
  summary: string;
  highlights: string[];
  demoUrl?: string;
  caseStudySlug?: string;
  featured: boolean;
  order: number;
}

export const projects: Project[] = [
  {
    repo: "mini_redis",
    title: "Mini-Redis",
    summary:
      "Raft-replicated key-value store over TCP, built from scratch in Python. Leader election, log replication, snapshots with log compaction, linearizable reads, and exactly-once client sessions.",
    highlights: [
      "In quorum mode, the default, a write is acknowledged only after a majority of nodes has stored it durably.",
      "Raft election cut stress runs with a linearizability violation from 7 of 30 to 0 of 30.",
      "About 1,940 tests run in CI on Linux, macOS and Windows.",
    ],
    featured: true,
    order: 1,
  },
  {
    repo: "CodeGraph",
    title: "CodeGraph",
    summary:
      "Open-source, AI-powered tool that turns any public GitHub repository into an interactive 2D knowledge graph using AST analysis and LLMs.",
    highlights: [
      "Parses code with tree-sitter into a graph of files, classes and functions, linked by calls and imports.",
      "Ranks nodes with PageRank to surface the most important functions.",
      "Maps a pull request's changed lines to functions and traces their callers to score its risk.",
    ],
    demoUrl: "https://code-graph-ashy.vercel.app",
    featured: true,
    order: 2,
  },
  {
    repo: "Briefly",
    title: "Briefly",
    summary:
      "RAG workspace for uploading PDFs into sessions and chatting with them, built with FastAPI, PostgreSQL, pgvector, Groq, and Next.js.",
    highlights: [
      "Merges pgvector similarity and PostgreSQL full-text search with reciprocal rank fusion.",
      "Answers carry numbered citations that highlight the cited passage in the document.",
      "Creates embeddings locally with fastembed, without an external API.",
    ],
    demoUrl: "https://briefly-three-sigma.vercel.app",
    featured: true,
    order: 3,
  },
  {
    repo: "CodeEditor",
    title: "Collaborative Code Editor",
    summary:
      "Real-time collaborative code editor supporting concurrent programming rooms, syntax highlighting, and live synchronization.",
    highlights: [
      "Syncs edits, cursors and presence between everyone in a room over Socket.IO.",
      "Runs submitted code through a Redis-backed queue and worker pool, then sends the output to the whole room.",
      "Executes eight languages in Docker containers.",
    ],
    featured: true,
    order: 4,
  },
  {
    repo: "Medical_graph_rag",
    title: "Medical Graph RAG",
    summary:
      "Advanced medical knowledge graph RAG platform utilizing Neo4j and LLMs to provide clinical context-aware answers to complex medical questions.",
    highlights: [
      "Builds a Neo4j graph of diseases, drugs, genes and symptoms from PubMed and DrugBank data.",
      "Extracts medical entities from text with scispaCy.",
      "Combines vector search with multi-hop graph traversal to build the LLM's context.",
    ],
    featured: true,
    order: 5,
  },
  {
    repo: "VoiceKhata",
    title: "VoiceKhata",
    summary:
      "Ledger (khata) app for Indian kirana stores with a Sarvam AI business advisor, a real-time transaction feed, and credit (udhar) and GST tracking.",
    highlights: [
      "Pushes new transactions to the dashboard over WebSockets.",
      "The advisor answers questions about the store's data in English or Hindi.",
      "Calculates the GST input tax credit available from purchases.",
    ],
    featured: false,
    order: 6,
  },
  {
    repo: "URL_Shotrner",
    title: "URL Shortener",
    summary: "URL shortener and redirect service.",
    highlights: [
      "Supports custom short codes and optional expiry dates, with JWT-based accounts.",
      "Records each visit's time, user agent, IP address and referrer for per-link analytics.",
      "API tested with Jest and Supertest.",
    ],
    featured: false,
    order: 7,
  },
  {
    repo: "FoodBridge",
    title: "FoodBridge",
    summary:
      "Food redistribution platform that connects providers of surplus food with verified NGOs, built with React, Express, and PostgreSQL.",
    highlights: [
      "Notifies verified NGOs within 10 km that are open when a listing is posted.",
      "Separate dashboards for providers, recipients and admins, protected by role-based access.",
      "A scheduled job expires unclaimed listings every 15 minutes.",
    ],
    featured: false,
    order: 8,
  },
  {
    repo: "HobbyMatch",
    title: "HobbyMatch",
    summary:
      "Full-stack app for finding, hosting, and joining local hobby activities, built with React, Express, and MongoDB.",
    highlights: [
      "Browse activities by city and category.",
      "Host an activity with a participant limit; joining closes when it is full.",
    ],
    featured: false,
    order: 9,
  },
  {
    repo: "BudgetBuddy",
    title: "BudgetBuddy",
    summary: "Personal finance dashboard for recording expenses, built with React and Supabase.",
    highlights: ["Add, edit and delete expenses, stored in Supabase.", "Charts built with Recharts."],
    featured: false,
    order: 10,
  },
  {
    repo: "Prep",
    title: "Prep",
    summary:
      "RAG-based placement preparation assistant with mock interview, resume review, company prep, and previous-year question modes.",
    highlights: [
      "Retrieves from both your uploaded documents and a shared interview-prep collection.",
      "Streams answers from Llama 3.3 70B on Groq.",
      "Tracks weak areas it detects in interview feedback.",
    ],
    featured: false,
    order: 11,
  },
];
