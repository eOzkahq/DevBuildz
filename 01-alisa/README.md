# ALISA OS (Artificial Lifeform & Integrated Super-Assistant)

> **Version:** 1.0  
> **Status:** Architecture baseline approved (Milestone M0)  
> **Architecture:** Unified Modular Monolith  
> **Strategy:** Contract-first parallel development  
> **Deployment:** Local-first (offline-capable, optional cloud extensions)  

---

## Executive Summary

**ALISA OS** is a persistent, multimodal personal AI companion and local ecosystem controller. It integrates a continuous conversational identity, episodic and semantic memory, multimodal perception, supervised agent orchestration, permission-governed tools, system integrations, an expressive 3D avatar, and a physical four-sided Pepper's Ghost holographic enclosure.

ALISA is not merely a model, an avatar, or a hardware display: it is a unified software platform. The exact same identity, conversational memory, task state, and security permissions are maintained synchronously across the Desktop HUD, voice interface, mobile companion, web dashboard, CLI, and holographic display node.

---

## Architecture Invariants

- **Unified Modular Monolith (ADR-001):** Single deployable backend with strict module boundaries. Zero circular imports.
- **Local-First & Offline Resilience (ADR-002):** Core text conversation, avatar rendering, local memory, and system diagnostics require no internet connection.
- **Python 3.12+ Backend (ADR-003):** FastAPI, Pydantic v2, and asyncio for robust, typed asynchronous execution.
- **React 18+ & TypeScript Frontend (ADR-004):** Monorepo workspace powering Desktop HUD, holographic renderer, and web dashboards.
- **VRM Humanoid Avatar & Three.js (ADR-005):** Standard humanoid avatar with 60 FPS multi-viewport WebGL rendering.
- **Provider-Neutral Intelligence (ADR-006):** Pluggable model adapters. Initial local runtime powered by Ollama; Whisper for STT and Piper for TTS.
- **Dual Persistence Architecture (ADR-007, ADR-016):** SQLite with WAL mode for local single-user relational truth; ChromaDB for vector retrieval.
- **Supervised Capability Plane (ADR-009, ADR-010, ADR-017):** Deny-by-default capability registry. No arbitrary shell strings. Consequential actions require explicit, scoped user approvals.
- **Untrusted Presentation Boundary (ADR-012):** Renderer client receives only visual state and audio chunks; cryptographically barred from host capability execution.
- **Four-View Synchronized Hologram (ADR-013):** Synchronized 0°, 90°, 180°, and 270° perspective views for four-sided Pepper's Ghost physical enclosure.

---

## Repository Structure

```text
Alisa/
├── apps/
│   ├── desktop/             # Desktop HUD companion (React, Vite, TS)
│   ├── renderer/            # 3D VRM 4-view holographic renderer (Three.js)
│   ├── dashboard/           # System, memory & skill management web dashboard
│   ├── mobile/              # Mobile companion responsive PWA
│   └── cli/                 # Safe administrative & diagnostics CLI
├── backend/
│   └── alisa/
│       ├── api/             # FastAPI REST endpoints, WebSocket manager & schemas
│       ├── core/            # Identity, session context, lifecycle, event bus
│       ├── intelligence/    # Provider-neutral model adapters (Ollama, STT, TTS)
│       ├── memory/          # Relational memory repository, ChromaDB, hybrid retrieval
│       ├── agents/          # Orchestrator, specialist agents, task graph planner
│       ├── skills/          # Typed capability registry and allowlisted system tools
│       ├── security/        # Policy evaluation, approval tokens, audit log
│       ├── integrations/    # Opt-in connectors (OS, Git, Browser, MQTT IoT)
│       └── infrastructure/  # Storage, configuration, and logging infrastructure
├── packages/
│   ├── contracts/           # OpenAPI specs, WebSocket event schemas, task/skill contracts
│   ├── typescript-client/   # Generated / typed TypeScript client SDK
│   └── ui/                  # Shared React component library & styling tokens
├── hardware/
│   ├── hologram/            # Pepper's Ghost optical drawings & reflector CAD/specs
│   ├── esp32/               # Physical enclosure sensor & ambient lighting firmware
│   └── calibration/         # Alignment grids and display calibration tools
├── config/                  # Environment presets and configuration schemas
├── migrations/              # Relational database migration scripts (SQLite/PostgreSQL)
├── scripts/                 # Development, verification, and packaging scripts
├── tests/                   # Unit, contract, integration, security, and e2e test suites
├── docs/
│   ├── architecture/        # System architecture blueprints & flowcharts
│   ├── adr/                 # Architecture Decision Records (ADR-001 through ADR-018)
│   ├── api/                 # API documentation & WebSocket protocol catalogs
│   ├── security/            # Threat model, risk policies, and audit specs
│   ├── hardware/            # Holographic display assembly & calibration guide
│   └── operations/          # Backup, restore, and offline operation guides
└── .github/
    ├── workflows/           # CI/CD pipelines (ruff, mypy, pytest, eslint, tsc)
    ├── ISSUE_TEMPLATE/      # Standardized issue templates
    ├── issues/              # All 96 planning issues in Markdown
    ├── CODEOWNERS           # Workstream ownership rules
    └── PULL_REQUEST_TEMPLATE.md
```

---

## Cross-Workstream Ownership

| Workstream | Area | Accountable Owner | Primary Deliverables |
|---|---|---|---|
| **A** | Core & Intelligence | Backend / Core Owner | Gateway, model adapters, context builder, memory |
| **B** | Avatar & Hologram | Renderer Owner | VRM loader, 4-view renderer, optical calibration |
| **C** | Autonomous Agents | Agent Owner | Planner, capability registry, task graph, verifier |
| **D** | Interfaces & Voice | UI / Voice Owner | Desktop HUD, voice pipeline UX, approval inbox |
| **E** | System & Ecosystem | Integration Owner | OS, browser, files, connectors, MQTT IoT |
| **F** | Security & Infra | Platform / Security Owner | Policy engine, audit, CI, packaging, recovery |

---

## Getting Started

### Prerequisites

- **Python:** 3.12+ (managed with `uv` recommended)
- **Node.js:** 20+ and `pnpm` (or `npm`)
- **Ollama:** Running locally on `http://127.0.0.1:11434` with model `qwen2.5:7b` (or configured equivalent)
- **Git**

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/Kush05Bhardwaj/Alisa.git
   cd Alisa
   ```

2. Setup backend virtual environment and dependencies:
   ```bash
   cd backend
   python -m venv .venv
   source .venv/bin/activate  # On Windows: .venv\Scripts\activate
   pip install -e .
   ```

3. Setup frontend workspace dependencies:
   ```bash
   cd ..
   npm install
   ```

4. Initialize database migrations:
   ```bash
   sqlite3 ./data/alisa.db < migrations/001_initial_schema.sql
   ```

5. Launch local runtime:
   ```bash
   uvicorn alisa.api.main:app --host 127.0.0.1 --port 8765 --reload
   ```

---

## License & Compliance

ALISA OS is licensed under the Apache 2.0 License. All integrations and third-party dependencies must comply with their respective open-source licenses.
