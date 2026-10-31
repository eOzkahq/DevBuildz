# Novus Browser

- **Catalog number:** 28
- **Category:** Browsers
- **Status:** Concept / Research
- **Repository folder:** `28-novus-browser`

> This project is part of the broader **[Zenoska](../20-manual-os-os-interface/README.md)** OS research and development initiative.

---

## 1. Overview

**Novus Browser** is an exploratory research project focused on **Web Browser** architecture, modern tab and workspace interaction, and lightweight web client paradigms within the Zenoska computing ecosystem.

Modern web browsers have evolved from simple document viewers into complex, resource-heavy application runtimes. Users frequently struggle with hundreds of unorganized tabs, heavy memory consumption, invasive telemetry, and bloated interfaces. Novus Browser investigates what a clean, modern, privacy-focused browser can look like when designed from the ground up for focused productivity and tight operating-system harmony.

The project is currently in the conceptual exploration and architectural research stage. It does not claim a finished rendering engine or a deployable desktop browser release.

---

## 2. Core Purpose & Focus

Novus Browser explores the primary interface between the user and the modern web:

```text
       USER WORKSPACE
             │
             ▼
       NOVUS BROWSER
 ┌───────────────────────┐
 │ Focused Tab Spaces    │
 │ Distraction-Free Chrome
 │ Privacy & Sandboxing  │
 └───────────────────────┘
             │
             ▼
      THE OPEN WEB
```

Core exploratory goals:
- **Organized Workspaces:** Replacing chaotic horizontal tab bars with structured, task-specific workspaces and vertical tab hierarchies.
- **Resource Efficiency:** Investigating aggressive tab sleep mechanisms, background memory reclamation, and lightweight UI chrome.
- **Privacy by Default:** Blocking tracking scripts, fingerprinting vectors, and unnecessary telemetry without breaking site compatibility.
- **Operating-System Cohesion:** Providing a consistent browsing experience adaptable to desktop, mobile, and spatial environments within Zenoska.

---

## 3. Relationship with Zenoska

Novus Browser functions as the core web application gateway within the **Zenoska OS Research & Development Initiative**:

```text
                       ZENOSKA
               OS Research & Development
                           │
          ┌────────────────┴────────────────┐
     Operating Systems                Web & Discovery
  (EthOS, KratOS, Elysian)           (Novus, Eunoia)
             │                              │
             │       ┌──────────────────────┘
             ▼       ▼
      Unified Web Navigation
      - EthOS Desktop: Native workstation browser
      - KratOS Mobile: Touch-first mobile webview
      - Elysian Spatial: 3D spatial web surfaces
```

- **Cross-Platform Adaptability:** Novus Browser explores how a single browsing core can render effectively across traditional desktop monitors (**EthOS-Oska**), handheld mobile screens (**KratOS-Oska**), and 3D spatial canvases (**Elysian-Oska**).
- **Search Synergy:** Investigates seamless integration with **Eunoia-Oska** for unified browsing history, smart address bar queries, and local knowledge synthesis.

---

## 4. Research & Exploration Areas

Novus Browser evaluates several key technical domains:

### 4.1 Tab & Workspace Organization
- **Vertical & Grouped Tabs:** Exploring vertical tab trees that preserve nesting (e.g. child tabs opened from a parent page) and prevent tab title truncation.
- **Task-Centric Workspaces:** Allowing users to segregate contexts (e.g. "Work", "Research", "Personal") with independent cookie jars and session states.
- **Session Persistence:** Designing instant crash-recovery and clean workspace restoration that loads only visible tabs on launch.

### 4.2 Web Engine Architecture & Tradeoffs
Building a production web rendering engine from scratch requires immense engineering resources. Novus Browser explores pragmatic engine options:
- **Platform Webview Shell:** Prototyping lightweight native wrappers (e.g. WebView2 on Windows, WebKit on macOS/Linux, Android System WebView) to iterate on UI and tab workflows rapidly.
- **Embedded Engine Integration:** Evaluating open-source engines such as Chromium (Blink) or WebKit/WPE for deep architectural customization.
- **Experimental Modular Engines:** Monitoring emerging lightweight engines (e.g. Ladybird, Servo) to understand the future of independent web rendering.

### 4.3 Security & Process Isolation
- **Multi-Process Architecture:** Investigating isolated processes for UI rendering, network handling, tab contents, and extensions to prevent single-tab crashes from collapsing the browser.
- **Memory Sandboxing:** Evaluating modern memory-safe languages (e.g. Rust) for the browser shell and control layer.
- **Permissions Management:** Restricting site access to cameras, microphones, geolocation, and local files through clear, explicit user authorization dialogs.

---

## 5. Current Scope & Known Boundaries

The current scope of Novus Browser is strictly conceptual and architectural:

- **Confirmed Scope:**
  - Establishing project identity and browser research scope.
  - Documenting tab ergonomics, workspace management, and UI mockups.
  - Analyzing engine trade-offs (embedded engine vs native webview shell).
  - Defining privacy baseline requirements.

- **Unresolved Technical Questions:**
  - *Engine Decision:* Will the initial functional prototype be built on a platform webview wrapper, or will it embed a full open-source rendering engine?
  - *Extension Support:* Should the browser implement the WebExtensions API standard to support existing ad-blockers and developer tools, or utilize a lightweight native plugin system?
  - *Cross-Device Synchronization:* How will tabs and history sync between desktop and mobile devices without relying on centralized surveillance-based cloud accounts?

- **Explicit Project Boundaries:**
  - Novus Browser is **not** a completed web browser or packaged executable.
  - No custom HTML/CSS rendering engine or JavaScript runtime has been implemented.
  - Physical folder name `28-novus-browser` is preserved.

---

## 6. Development Approach & Staged Progression

Novus Browser follows the research-first philosophy of the Zenoska initiative:

```text
Phase 1: Conceptual Architecture & UX Wireframes
  - Defining tab workspace model & keyboard navigation shortcuts
  - Comparative analysis of existing browser engines
       │
       ▼
Phase 2: Lightweight UI Shell Prototype
  - Developing a minimal desktop browser shell using native webviews
  - Testing vertical tab ergonomics, session save, and restore
       │
       ▼
Phase 3: Privacy & Engine Optimization
  - Integrating tracker-blocking rules and content-filtering heuristics
  - Measuring RAM consumption and tab hibernation performance
       │
       ▼
Phase 4: Zenoska Ecosystem Integration (Long-Term)
  - Deploying tailored builds for EthOS-Oska, KratOS-Oska, and Elysian-Oska
```

---

## 7. Project Information

This repository folder documents an active research direction and architectural exploration only. No compiled browser binary, custom rendering engine, or complete browser implementation is included in this repository at this stage.

## 8. Suggested Next Steps

1. Create a minimal prototype browser shell using a native webview framework to evaluate the vertical tab interaction model.
2. Formulate explicit performance metrics for tab switching latency and idle memory footprint.
3. Outline the security boundary specification for tab process isolation.

---

[← Back to the master project list](../README.md)
