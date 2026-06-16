# Project Nexus — Context Brain Layer

> **Replace static documentation with a living, interactive intelligence network.**
> Every node is a conversation. Every connection is discoverable. Powered by Claude AI.

[![Deployed on Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-black?style=flat-square&logo=vercel)](https://vercel.com)
[![Built with Vite](https://img.shields.io/badge/Built%20with-Vite-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev)
[![React 18](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Powered by Claude](https://img.shields.io/badge/AI-Claude%20Sonnet%204.6-orange?style=flat-square)](https://anthropic.com)
[![Status](https://img.shields.io/badge/Status-MVP%20%2F%20Proof%20of%20Concept-brightgreen?style=flat-square)]()

---

## What Is This?

Project Nexus is a production-grade interactive knowledge graph web application built for academic institutions and enterprise organizations. It visualizes any organization's internal structure — departments, research labs, faculty, AI agents, active projects, and standard operating procedures — as a living, physics-based network you can explore visually in real time.

Think of it as **replacing a 200-page institutional handbook with something you can actually navigate.**

Click any node and an AI co-pilot sidebar opens, answering context-aware questions about that specific entity — compliance rules, active grants, team leads, connected SOPs, project status — all grounded in the node's actual data. No hallucination. No generic answers. The full node context is injected into every prompt.

This is an MVP and proof of concept. The foundation is production-ready. The vision is described in the [Roadmap](#roadmap) section below.

---

## Live Demo

| Metric | Value |
|--------|-------|
| Nodes | 40 (University Hub → Departments → Labs → SOPs → Agents → Projects) |
| Links | 54 directed connections |
| Entity Types | 6 (University Hub, Department, Research Lab, SOP, AI Agent, Project) |
| AI Co-Pilot | Claude Sonnet 4.6 via Anthropic API |
| Deployment | Vercel (serverless, global edge) |

> The demo dataset models a full university research ecosystem — Nexus University — with 4 departments, 13 research labs, 13 SOPs, 4 AI agents, and 5 active projects. All node descriptions are rich, realistic, and structured specifically to power meaningful AI responses.

---

## Features

### Interactive Knowledge Graph
The graph engine is built on [`react-force-graph-2d`](https://github.com/vasturiano/react-force-graph), which wraps `d3-force` and HTML5 Canvas for high-performance physics simulation. Every visual element is custom-rendered through a `nodeCanvasObject` callback — no default renderers used.

- **Custom canvas rendering** — sized circles based on node weight, group-based color system, glow halo on hover and selection, selection ring indicator, inner dot accent for large nodes, and text label pills drawn beneath each node with rounded backgrounds
- **Physics tuning** — variable link distances (180px for root connections, 130px for mid-level, 80px for leaf nodes) and a charge repulsion of -320 so the graph spreads out beautifully rather than collapsing
- **Animated link particles** — 2 particles travel along each link at all times, giving the graph a sense of data flowing between nodes
- **Camera control** — clicking a node triggers a smooth pan and zoom (2.2×) to center it; graph auto-fits on simulation end; Reset Camera button always available
- **Hover states** — cursor changes to pointer, glow activates, label brightens — all on canvas, no React re-renders

### AI Co-Pilot Sidebar
A glassmorphic drawer that slides in from the right when any node is clicked.

- **Type-coded badges** — blue for departments, green for labs, amber for SOPs, purple for agents, rose for projects
- **Smart suggested questions** — 3 curated starters per node type, so the first question is always one click away
- **Full chat interface** — user messages right-aligned in blue, assistant responses left-aligned; 3-dot animated typing indicator during API calls; error states surface the actual message cleanly
- **Context-aware resets** — chat history clears per node; input auto-focuses on node switch
- **Grounded answers** — the full node JSON is injected into every prompt, so the AI answers about *this* specific entity, not generically

### Secure Serverless API Proxy
A single Vercel Serverless Function (`api/chat.ts`) acts as the secure bridge between the browser and the Anthropic API.

- API key stored in Vercel environment variables — never touches the browser or client bundle
- Full CORS headers for local development with `vercel dev`
- OPTIONS preflight handled
- Input validation: method check, key presence check, body shape check, query type check
- Query sanitized and capped at 500 characters to prevent abuse
- All error paths return structured JSON, not raw stack traces

---

## Use Cases

### Academia — University Research Hub
Universities deal with scattered knowledge across departments, labs, committees, and compliance offices. Nexus makes it navigable.

- Students find the right lab for their research interest without emailing six people
- Faculty discover cross-department collaborators they didn't know existed
- Grant officers see at a glance which labs have active NIH, NSERC, or DARPA funding
- Admins navigate IRB submission SOPs, biosafety protocols, and ethics checklists without hunting through shared drives

### Enterprise — Corporate Org Brain
Large organizations have the same problem: knowledge is locked in documents no one reads.

- New hires explore team structure, responsibilities, and tooling without sitting through 40-hour onboarding sessions
- Leadership maps all AI agents and automation tools deployed across departments
- Legal teams surface every compliance SOP with a single click and ask the AI to summarize it in plain English
- Project managers find the right subject matter expert anywhere in the org instantly

### R&D — Research Intelligence Layer
Research organizations need to track projects, resources, and institutional knowledge simultaneously.

- Visualize every active project and its connections to labs, funding, and personnel
- Ask the AI what datasets, compute resources, or specialized agents a given lab has access to
- Track publications, grant renewals, and experimental procedures as research progresses
- See which SOPs govern a specific experimental protocol before starting work

---

## How It Works — Interaction Model

```
Open app → graph simulates and auto-fits → explore visually → click any node →
camera pans to it → sidebar opens → read context → ask AI → get grounded answer
```

1. **Open the app** — 40 nodes bloom outward from center with full physics simulation and auto-fit to screen
2. **Explore the graph** — zoom, pan, drag any node; physics stays live and nodes settle naturally
3. **Click any node** — camera pans and zooms to it (2.2×); glassmorphic sidebar slides in from the right
4. **Read the context** — node type badge, name, full description, and metadata (id, group, weight value)
5. **Ask the AI co-pilot** — tap a suggested question or type your own; Claude answers in 2–4 sentences grounded in the node's actual data

### AI Co-Pilot — Real Examples

| Node Clicked | Question Asked | What Claude Returns |
|---|---|---|
| AI Systems Lab | *"What compliance rules apply here?"* | References CS-SOP-001 (Data Governance) and CS-SOP-002 (AI Ethics Checklist) specifically. Mentions mandatory red-teaming before external deployment. |
| IRB Submission SOP | *"Summarize this SOP in plain English"* | Explains the IRB approval process, consent form requirements, risk classification, and amendment procedures — no jargon. |
| Biosciences Dept | *"What active grants does this department have?"* | Surfaces the Genomics Lab's active NIH R01 grant ($2.1M, 2023–2027) for CRISPR research. Mentions GrantRadar is monitoring for new calls. |
| Robotics Lab | *"Who leads this lab and what's the annual budget?"* | Names Dr. Tariq Nour as PI, states $850K annual budget, and mentions the ARES autonomous rescue drone as the flagship project with an Alberta field trial scheduled. |

---

## Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| Framework | React 18 + TypeScript | Component model and type safety |
| Build Tool | Vite 5 | Fast dev server and optimized production build |
| Graph Engine | react-force-graph-2d + d3-force | Physics simulation and canvas rendering |
| Styling | Tailwind CSS | Utility-first styling |
| Typography | Space Grotesk + JetBrains Mono | Technical, readable aesthetic |
| AI | Claude Sonnet 4.6 (Anthropic) | Context-aware co-pilot responses |
| Backend | Vercel Serverless Function (Node.js 18) | Secure API proxy |
| Deployment | Vercel | Static hosting + serverless functions + global edge |

---


## Roadmap

This is an MVP and proof of concept. The core graph, AI co-pilot, and deployment infrastructure are production-ready. What comes next:

| Phase | Feature | Description |
|---|---|---|
| Phase 2 | **Live data ingestion** | Connect to Confluence, Notion, SharePoint. Nodes auto-sync from real organizational data sources. |
| Phase 3 | **Auth + role-based access** | SSO login, role-based node visibility. Private entities only visible to users with the right permissions. |
| Phase 4 | **Multi-org workspaces** | Separate workspaces per client or business unit. White-label branding. Admin analytics dashboard. |
| Phase 5 | **Semantic graph search** | Natural language queries that surface subgraphs: *"Show me all labs working on AI ethics."* |
| Phase 6 | **Graph analytics** | Node influence scoring, collaboration heatmaps, knowledge gap detection across the organization. |
| Phase 7 | **Agent orchestration** | AI agents attached to nodes that take actions — draft emails, open tickets, schedule meetings — directly from the sidebar. |

> Today's MVP is the proof of concept. Connect real data, add authentication, and Nexus becomes your organization's living operating system.

Thanks for checking the project out. All feedback is welcome.
