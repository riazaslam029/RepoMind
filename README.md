# RepoMind — AI-Powered GitHub Repository Intelligence & Developer Onboarding Platform

**RepoMind** transforms any public GitHub repository into an interactive engineering intelligence workspace using **real Git history**, **AST/static source dependency analysis**, **provider-agnostic evidence-grounded AI explanations (Gemini, OpenAI-compatible, or Anthropic endpoints with deterministic local fallback)**, and **onboarding & impact analytics**.

---

## Key Features

### Mandatory Platform Capabilities
1. **GitHub Repository Import & Live Processing**
   - Strict public GitHub HTTPS URL validation (blocks non-HTTPS, non-GitHub hosts, embedded credentials, path traversal, and shell injection).
   - Live SSE (`text/event-stream`) progress tracking during repository cloning, Git DAG parsing, import analysis, and caching.
   - Explicit evaluation limits with clear partial-analysis disclosure (never silently truncated):
     - Max **100 commits per branch**
     - Max **10 branches**
     - Max **50 MB** repository size
   - Graceful error states with retry for invalid URLs, 404/private repositories, empty repositories, and oversized repositories.

2. **Interactive Git Commit & Branch Graph**
   - Constructed directly from real Git history (`git for-each-ref`, `git rev-list`, `git log --topo-order --parents --numstat`, `git branch -r --merged`, `git diff`).
   - Multi-lane SVG DAG with zoom, pan, reset, pagination for large histories, branch tip badges, and visually distinct merge nodes connecting **all parent commits**.
   - Filtering by branch (including unmerged branches), author, date range, merges-only, and full-text search across hashes, commit messages, authors, and file paths.
   - Sticky Commit Inspector with full hash, author name & email, date, message, parent jump links, branch list, change stats, and expandable file-level unified diffs.

3. **AI-Powered & Grounded Change Explanations**
   - Explains **What changed**, **Why it changed** (strictly only if stated in commit messages or repo evidence — never fabricated), **Technical impact**, **Files affected & roles**, **Change statistics**, **Potential impact on connected modules**, and **Analysis coverage / truncation disclosure**.
   - **Commit Range Analysis**: select any two commits in Range Mode to summarize feature evolution, bug fixes, module changes, and touched files.

4. **Codebase Dependency Map**
   - Analyzes the repository's default branch using TypeScript Compiler AST parsing for **JavaScript/TypeScript**, import parsing for **Python** and **Java**, and **folder-based fallback** for other languages.
   - Distinguishes `direct` resolved imports from `inferred` folder relationships and `unresolved`/external specifiers.
   - Interactive pan/zoom architecture graph with upstream/downstream highlighting, search filtering, module details, file source viewer, and plain-English module explanations.

5. **Ask-the-Repository Chatbot (`RepoMind AI — Your Codebase Expert`)**
   - Supports repository-wide auto-search (without needing a preselected commit or module) as well as Commit-scoped and Module-scoped queries.
   - Returns **clickable evidence citations** (commits, modules, and `file:line` references) that jump directly to the corresponding view or source line.
   - Admits when the repository lacks evidence or rationale.
   - **Two Modes (Provider-Agnostic)**:
     - **Mode A (External LLM Provider)**: Supports **Google Gemini**, **OpenAI-compatible** (`https://api.openai.com/v1`, OpenRouter, Groq, Ollama, etc.), and **Anthropic** endpoints via backend environment variables (`LLM_PROVIDER`, `LLM_API_KEY`, `LLM_BASE_URL`, `LLM_MODEL`, or backward-compatible `GEMINI_API_KEY`) with retrieval-augmented grounding and prompt-injection isolation (`<untrusted_repo_data>`).
     - **Mode B (Deterministic Fallback)**: Works completely offline/without an API key using local search across commits, code snippets, and dependency graphs — clearly labeled `Deterministic Search` (never pretending to be an external LLM).

### Differentiating Features
6. **Smart Developer Onboarding Navigator**: Dynamically generates a step-by-step learning path from repository docs, configs, entry points, topologically ordered modules, churn hotspots, and tests, with persistent completion tracking and one-click AI questions.
7. **Change Impact Analyzer**: Computes confirmed direct static dependents, potential transitive dependents, historical co-change coupling, and relevant commits with a visual blast-radius graph and strict disclaimer distinguishing confirmed dependencies from potential impact.
8. **Codebase Evolution & Ownership Analytics**: Interactive Recharts dashboards for commit activity over time, contributor distribution, file churn hotspots, active modules, branch activity, and co-change pairs with date & module filters.

---

## Architecture & Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS, Recharts, Lucide Icons (`frontend/`)
- **Backend**: Node.js, Express, TypeScript, Zod, TypeScript Compiler API (`typescript`) for JS/TS AST parsing, safe `execFile` Git CLI runner (`backend/`)
- **Shared Contracts**: `shared/types.ts`
- **Persistence**: Lightweight local JSON analysis cache (`backend/data/cache/`) and isolated temporary clones (`backend/data/repos/`).

---

## Prerequisites

- **Node.js** `>= 20` (tested on Node `v26.13.1`)
- **npm** `>= 10`
- **Git** CLI installed and available on `PATH`

---

## Installation & Local Setup

1. **Install dependencies** (root, backend, and frontend):
   ```bash
   npm run install:all
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   - Configure `LLM_PROVIDER` (`auto` | `gemini` | `openai-compatible` | `anthropic` | `deterministic`), `LLM_API_KEY`, `LLM_BASE_URL` (optional), and `LLM_MODEL` in `.env` — or simply set `GEMINI_API_KEY` / `OPENAI_API_KEY` / `ANTHROPIC_API_KEY`.
   - Leave all API keys empty to run in **Deterministic Fallback Mode** (no API key required).

3. **Start both Backend and Frontend** in development mode:
   ```bash
   npm run dev
   ```
   - Backend API runs on `http://localhost:8000`
   - Frontend UI runs on `http://localhost:5173` (proxying `/api` and `/health` to `:8000`)

   Or start them separately:
   ```bash
   npm run dev:backend
   npm run dev:frontend
   ```

4. **Production Build**:
   ```bash
   npm run build
   ```

---

## Backend API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/health` | Health status, Git version, AI mode (`gemini` \| `llm` \| `deterministic`), provider & model, active limits |
| `GET` | `/api/repositories` | List locally cached analyzed repositories |
| `POST` | `/api/repositories/analyze` | Validate URL and start repository analysis (`{ repoUrl, forceRefresh? }`) |
| `GET` | `/api/repositories/jobs/:jobId` | Poll analysis job progress |
| `GET` | `/api/repositories/jobs/:jobId/stream` | SSE real-time progress stream |
| `GET` | `/api/repositories/:id` | Full repository analysis metadata, branches, commits, dependencies, tree |
| `DELETE` | `/api/repositories/:id` | Delete cached analysis and cloned repository |
| `GET` | `/api/repositories/:id/commits` | Filter/paginate commits (`branch`, `author`, `dateFrom`, `dateTo`, `search`, `mergesOnly`) |
| `GET` | `/api/repositories/:id/branches` | Branch list and default branch |
| `GET` | `/api/repositories/:id/commits/:hash` | Commit metadata |
| `GET` | `/api/repositories/:id/commits/:hash/diff` | Real unified diff per file |
| `POST` | `/api/repositories/:id/explain` | Evidence-grounded single commit explanation (`{ hash }`) |
| `POST` | `/api/repositories/:id/summarize-range` | Commit range summary (`{ fromHash, toHash }`) |
| `GET` | `/api/repositories/:id/dependencies` | Module dependency graph |
| `GET` | `/api/repositories/:id/modules/:moduleId` | Detailed module inspection + AI/deterministic explanation |
| `GET` | `/api/repositories/:id/files/content` | Safe file content preview (`?path=...`) |
| `POST` | `/api/repositories/:id/chat` | Grounded chatbot (`{ question, scope }`) |
| `GET` | `/api/repositories/:id/onboarding` | Dynamic developer onboarding path |
| `GET` | `/api/repositories/:id/impact` | Change impact analysis (`?target=...&type=file\|module`) |
| `GET` | `/api/repositories/:id/analytics` | Evolution & contributor analytics (`?dateFrom=&dateTo=&moduleId=`) |

---

## Testing Instructions

1. **Run Backend Unit Tests**:
   ```bash
   npm run test:backend
   ```
2. **Test Mandatory & Additional Repositories in the UI**:
   - Mandatory repository: `https://github.com/JosephDoUrden/Book-Store-Project`
   - Optional monorepo: `https://github.com/upstash/jstack/tree/main`
3. **Verify Error Handling**:
   Open **Settings** → **Test Live Validation & Error Handling** to verify invalid protocols, SSRF host checks, 404/private repositories, and injection rejection.

---

## Troubleshooting

- **Backend unreachable in UI**: Ensure port `8000` is free and `npm run dev:backend` is running (`GET http://localhost:8000/health`).
- **Gemini quota / rate limit**: RepoMind automatically retries transient 429/5xx errors and seamlessly falls back to Deterministic Search mode, labeling answers transparently.
- **Clone timeout**: Increase `GIT_CLONE_TIMEOUT_MS` in `.env` if on a slow venue network.

---

## 2–3 Minute Demo Flow (Hackathon Pitch)

1. **0:00–0:30 — Live Repo Import**: Paste `https://github.com/JosephDoUrden/Book-Store-Project` into the RepoMind hero bar and watch real-time SSE progress clone and parse Git history, branches, and AST imports.
2. **0:30–1:10 — Commit & Branch Graph + AI Explain**: Switch to **Commit Explorer**, filter/select a merge commit showing dual parents, inspect real unified diffs, view the **AI Explanation** (highlighting honest "Why" detection), and demonstrate **Range Mode** between two commits.
3. **1:10–1:45 — Dependency Map & Change Impact**: Open **Dependency Map**, click a core module to see upstream/downstream edges and live source code, then jump to **Change Impact** to inspect confirmed static vs. potential transitive blast radius.
4. **1:45–2:20 — Grounded Chatbot**: Open **AI Repository Chat**, ask an open question without preselected context (e.g., *"Which files changed most frequently?"* and a question with no rationale in Git to show honest refusal), then click a commit/file citation to navigate directly to the evidence.
5. **2:20–2:50 — Smart Onboarding & Evolution Analytics**: Briefly showcase the auto-generated **Smart Onboarding** checklist and **Evolution Analytics** charts.

---

## 10-Slide Presentation Outline

1. **Title**: RepoMind — Evidence-First Repository Intelligence & Onboarding
2. **The Problem**: New developers waste days deciphering unfamiliar Git histories, hidden coupling, and undocumented architecture.
3. **Why Naive AI Fails**: Generic LLM wrappers hallucinate commits, file paths, and developer intent.
4. **Our Solution**: Real Git + AST Static Analysis + Grounded RAG (Gemini + Deterministic Fallback).
5. **System Architecture**: React/Vite/Tailwind UI → Express/TypeScript API → Safe Git CLI + TypeScript AST + Grounded AI.
6. **Live Feature 1 — True Git DAG**: Multi-branch, multi-parent merge visualization, range summaries, and real diffs.
7. **Live Feature 2 — Dependency & Impact Intelligence**: Language-aware import parsing + confirmed vs. potential blast radius.
8. **Live Feature 3 — Grounded Chatbot & Onboarding**: Clickable citations, honest "insufficient evidence" responses, and zero-key fallback.
9. **Security & Reliability**: Strict GitHub HTTPS validation, no shell execution, prompt-injection fencing, 50 MB / 10 branch / 100 commit safeguards.
10. **Demo & Future Roadmap**: Live walkthrough results on `Book-Store-Project` and `upstash/jstack`.

---

## Exporting the AI Coding Conversation History (Competition Requirement)

To preserve the genuine AI coding session history for RASathon 1.0 submission without fabrication:
- In Antigravity / VS Code agent pane, export or copy the full conversation transcript directly from the session logs at:
  `%USERPROFILE%\.gemini\antigravity\brain\<conversation-id>\.system_generated\logs\transcript.jsonl`
  (or `transcript_full.jsonl`), or use the IDE's conversation export option to attach the verbatim log alongside your submission.
