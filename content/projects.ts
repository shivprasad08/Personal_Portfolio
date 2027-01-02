// Single source of truth for projects. Stars, languages and dates come from GitHub.
// Every summary and highlight is taken from the project's README or code.

/** A drawing in components/illustrations, for projects without a screenshot. */
export interface ProjectIllustration {
  type: "illustration";
  name: "code-editor";
  alt: string;
}

export interface ProjectMedia {
  type: "image" | "video";
  src: string;
  width: number;
  height: number;
  alt: string;
  /** Videos only: shown until it is played. */
  poster?: string;
  /** Used instead once this file is in public/media. Looked up when the site is built. */
  replacement?: { src: string; width: number; height: number; alt: string };
}

export interface Project {
  /** Exact repository name under the GitHub account; the build fails if it isn't public. */
  repo: string;
  title: string;
  summary: string;
  highlights: string[];
  demoUrl?: string;
  /** Shown at the top of the pinned card. Made with `npm run capture:media`. */
  media?: ProjectMedia | ProjectIllustration;
  /** Pull requests worth reading, linked from the showcase and the case study. */
  keyPullRequests?: { number: number; label: string }[];
  /** A number for the stats strip. The label says exactly what it counts. */
  stat?: { value: string; label: string };
  /** Its page at /work/[slug], written in content/case-studies/[slug].mdx. */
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
    keyPullRequests: [
      { number: 38, label: "Raft snapshots" },
      { number: 34, label: "Linearizable reads" },
    ],
    // README, "Testing": "About 1,940 tests run in CI on Linux, macOS and Windows".
    stat: { value: "~1,940", label: "Mini-Redis tests run in CI" },
    caseStudySlug: "mini-redis",
    featured: true,
    order: 1,
  },
  {
    repo: "CodeGraph",
    title: "CodeGraph",
    summary:
      "Turns any public GitHub repo into an interactive code graph: tree-sitter parsing, PageRank ranking, and PR risk scoring.",
    highlights: [
      "Parses code with tree-sitter into a graph of files, classes and functions, linked by calls and imports.",
      "Ranks nodes with PageRank to surface the most important functions.",
      "Maps a pull request's changed lines to functions and traces their callers to score its risk.",
    ],
    demoUrl: "https://code-graph-ashy.vercel.app",
    media: {
      type: "image",
      src: "/media/codegraph.webp",
      width: 1280,
      height: 800,
      alt: "CodeGraph showing the pallets/click repository as a graph of 560 nodes, grouped by related files",
    },
    caseStudySlug: "codegraph",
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
    media: {
      type: "image",
      src: "/media/briefly.webp",
      width: 1280,
      height: 800,
      alt: "Briefly's landing-page demo with a sample document: an answer with two citations, and the cited passage highlighted in the PDF",
      replacement: {
        src: "/media/briefly-chat.png",
        width: 1280,
        height: 800,
        alt: "A Briefly chat answering a question about an uploaded PDF, with citations",
      },
    },
    keyPullRequests: [
      { number: 4, label: "PDF viewer with citation highlights" },
      { number: 5, label: "Local reranker and token limits" },
      { number: 6, label: "Deployment in 512 MB" },
    ],
    caseStudySlug: "briefly",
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
    // Drawn from server/services and docker-compose.yml.
    media: {
      type: "illustration",
      name: "code-editor",
      alt: "Architecture: editors in the browser sync through a Socket.IO room server. Code to run goes to a submit API, which queues it in Redis. A pool of workers takes jobs from the queue, runs them in Docker containers and publishes the output through Redis to the room server, which sends it to everyone in the room.",
    },
    caseStudySlug: "collaborative-code-editor",
    featured: true,
    order: 4,
  },
  {
    repo: "Medical_graph_rag",
    title: "Medical Graph RAG",
    summary:
      "Answers medical questions from a Neo4j graph built from PubMed and DrugBank, combining vector search with multi-hop graph traversal.",
    highlights: [
      "Builds a Neo4j graph of diseases, drugs, genes and symptoms from PubMed and DrugBank data.",
      "Extracts medical entities from text with scispaCy.",
      "Combines vector search with multi-hop graph traversal to build the LLM's context.",
    ],
    featured: false,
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
    order: 7,
  },
  {
    repo: "BudgetBuddy",
    title: "BudgetBuddy",
    summary: "Personal finance dashboard for recording expenses, built with React and Supabase.",
    highlights: ["Add, edit and delete expenses, stored in Supabase.", "Charts built with Recharts."],
    featured: false,
    order: 8,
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
    order: 9,
  },
];
