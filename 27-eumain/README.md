# Eunoia-Oska

- **Catalog number:** 27
- **Category:** Search Engine
- **Status:** Concept / Research
- **Repository folder:** `27-eumain`

> **Note on Naming & Folder Conventions:**  
> The official project name is **Eunoia-Oska**. In accordance with repository architecture rules, the physical directory name `27-eumain` is strictly preserved.

---

> This project is part of the broader **[Zenoska](../20-manual-os-os-interface/README.md)** OS research and development initiative.

---

## 1. Overview

**Eunoia-Oska** is an exploratory research project focused on **Search Engine** concepts, intelligent indexing, and unified information retrieval within modern computing environments.

In traditional operating systems, search is often fragmented: local file finders, application search bars, browser history, and web search engines operate as disconnected silos. Eunoia-Oska investigates what a unified, privacy-conscious discovery layer looks like when search is treated as a fundamental capability of the computing experience.

The project is currently in the research and concept stage. It explores indexing structures, query orchestration, and relevance models without claiming a deployed web crawler, backend cluster, or production search service.

---

## 2. Core Idea & Purpose

Eunoia-Oska explores how users locate, retrieve, and synthesize information across their local workspace and the wider web:

```text
       USER INTENT / QUERY
                │
                ▼
      EUNOIA-OSKA RETRIEVAL
                │
   ┌────────────┴────────────┐
   ▼                         ▼
Local Workspace         Web & External
(Files, Notes, Apps,    (Knowledge bases,
 Browser Sessions)       Curated Feeds)
   │                         │
   └────────────┬────────────┘
                ▼
       UNIFIED SYNTHESIS
  (Ranked, Actionable Results)
```

The primary research questions include:
- Can local search and external information retrieval share a single, intuitive interface without leaking private data?
- How can indexing remain lightweight and battery-efficient on desktop and mobile operating environments?
- What balance between traditional keyword matching (lexical/BM25) and semantic retrieval (vector embeddings) provides the fastest, most reliable results?

---

## 3. Relationship with Zenoska

Eunoia-Oska represents the information retrieval and discovery pillar of the **Zenoska OS Research & Development Initiative**:

```text
                       ZENOSKA
               OS Research & Development
                           │
          ┌────────────────┴────────────────┐
     Operating Environments           Core Technologies
     (EthOS, KratOS, Elysian)          (Novus, Eunoia)
                                              │
                                    ┌─────────┴─────────┐
                               Novus Browser       Eunoia-Oska
                              Web Navigation      Search Engine
```

- **Ecosystem Integration Points:** Eunoia-Oska investigates retrieval workflows that could eventually support **Novus Browser** (unified history and bookmarks search) and the desktop/mobile shells (**EthOS-Oska** and **KratOS-Oska**) for universal file and action launching.
- **Independent Architecture:** Eunoia-Oska remains modular. It does not depend on a specific OS kernel and can be researched or prototyped as an independent retrieval service.

---

## 4. Research & Exploration Areas

Eunoia-Oska focuses on several technical investigation domains:

### 4.1 Unified Indexing Architectures
- **Local-First Inverted Indexing:** Exploring compact inverted index data structures for rapid full-text search across local files, codebases, and notes.
- **Hybrid Retrieval Models:** Investigating the interplay between fast exact-match keyword search (BM25) and semantic similarity search (vector embeddings) to answer conceptual queries.
- **Resource Footprint Optimization:** Designing indexing routines that respect system resource boundaries (throttled background indexing during idle states, minimal RAM consumption).

### 4.2 Privacy-Preserving Search Mechanics
- **Zero-Telemetry Indexing:** Ensuring that all personal documents, search history, and metadata remain strictly on the local device.
- **Encrypted Local Storage:** Exploring encryption strategies for local index databases to prevent unauthorized process access.
- **Federated External Search:** Researching privacy-preserving query proxies for external web queries that strip tracking tokens and identifiers.

### 4.3 Query Orchestration & User Experience
- **Intent Parsing:** Differentiating between navigation queries (e.g. "open terminal"), content queries (e.g. "financial spreadsheet from last week"), and web research questions.
- **Structured Filters:** Supporting expressive search operators (file type, modification date, project workspace, author, tags) alongside natural language.
- **Action-Oriented Results:** Treating search results not just as URLs or file paths, but as executable actions (preview, run, share, summarize).

---

## 5. Current Scope & Known Boundaries

The current scope of Eunoia-Oska is strictly conceptual and architectural:

- **Confirmed Scope:**
  - Establishing project identity and search domain research.
  - Outlining unified local-and-web search workflows.
  - Documenting retrieval tradeoffs (lexical vs semantic, resource limits).
  - Defining privacy criteria for future index storage.

- **Unresolved Technical Questions:**
  - *Web Discovery Model:* Should Eunoia-Oska ever run an independent web crawler, or should it act as an intelligent federator over established open search indexes and APIs?
  - *Local Embedding Feasibility:* What is the compute overhead of running small local embedding models on non-GPU desktop or mobile devices?
  - *Real-Time Index Sync:* How to efficiently maintain index freshness as users continuously modify large codebases or documents without triggering disk thrashing.

- **Explicit Project Boundaries:**
  - Eunoia-Oska is **not** a live web search engine, crawler, or deployed web backend.
  - No crawling bot, distributed cluster, or proprietary ranking engine has been implemented.
  - Physical folder name `27-eumain` is preserved and must not be renamed.

---

## 6. Development Approach & Staged Progression

Eunoia-Oska follows the research-first philosophy of the Zenoska initiative:

```text
Phase 1: Conceptual Architecture & Tradeoff Analysis
  - Inverted index vs vector database benchmark study
  - Interface mockup for universal system search bar
       │
       ▼
Phase 2: Local File Indexing Prototype
  - Small-scale prototype indexing local markdown and text files
  - Evaluating query response latency (< 50ms target)
       │
       ▼
Phase 3: Hybrid Query Parsing & Action Dispatch
  - Testing intent classification (app launch vs document retrieval)
  - Integrating privacy-preserving external search connectors
       │
       ▼
Phase 4: Ecosystem Integration (Long-Term)
  - Seamless search layer within Novus Browser and Zenoska OS shells
```

---

## 7. Project Information

This repository folder documents an active research direction and architectural exploration only. No functional search engine backend, web crawler, or indexing service is included in this repository at this stage.

## 8. Suggested Next Steps

1. Create a minimal prototype script evaluating local text indexing using open-source embedded search libraries (e.g. SQLite FTS5 or Tantivy).
2. Document query latency and memory benchmarks for local document indexing.
3. Define the interaction protocol between the search interface and system application launchers.

---

[← Back to the master project list](../README.md)
