# EthOS-Oska

- **Catalog number:** 29
- **Category:** Operating Systems
- **Status:** Concept / Research
- **Repository folder:** `29-ethos-desktop-os`

> This project is part of the broader **[Zenoska](../20-manual-os-os-interface/README.md)** OS research and development initiative.

---

## 1. Overview

**EthOS-Oska** is an exploratory research project focused on **Desktop Operating System** paradigms, window management architecture, multitasking workflows, and desktop shell environments within the Zenoska computing ecosystem.

While contemporary desktop operating systems are powerful, they often suffer from decades of accumulated legacy bloat, complex background telemetry, fragmented windowing models, and inconsistent design languages. EthOS-Oska investigates what a modern, cohesive, developer-friendly, and distraction-free desktop computing experience can look like when engineered with clean architectural boundaries.

The project is currently in the conceptual exploration and architectural research stage. It does not claim a functional operating system kernel, custom desktop environment, or bootable disk image.

---

## 2. Core Purpose & Focus

EthOS-Oska explores the foundational desktop computing workstation experience:

```text
       USER WORKFLOW
             │
             ▼
      ETHOS-OSKA SHELL
 ┌───────────────────────┐
 │ Dynamic Window Manager│
 │ Unified App Launcher  │
 │ Workspace Isolation   │
 │ Hardware Compositor   │
 └───────────────────────┘
             │
             ▼
   CORE SYSTEM RUNTIME
```

Key research objectives:
- **Productivity & Multitasking:** Investigating fluid window arrangement paradigms (dynamic tiling, floating, and tabbed grouping) that optimize screen real estate for developers and knowledge workers.
- **Keyboard-Centric Navigation:** Prioritizing rapid keyboard shortcuts, command palettes, and modal navigation alongside precise mouse and trackpad interactions.
- **Resource Predictability:** Ensuring system UI processes consume minimal CPU and RAM, leaving maximum hardware resources for user applications.
- **System Integrity:** Researching immutable system bases and sandboxed application environments to prevent system decay and dependency conflicts.

---

## 3. Relationship with Zenoska

EthOS-Oska represents the workstation desktop operating system pillar of the **Zenoska OS Research & Development Initiative**:

```text
                         ZENOSKA
                 OS Research & Development
                             │
            ┌────────────────┴────────────────┐
     Operating Systems                  Software Systems
            │                                  │
     ┌──────┴──────┐                    ┌──────┴──────┐
  EthOS-Oska   KratOS-Oska         Novus Browser  Eunoia-Oska
  Desktop OS    Phone OS              Browser     Search Engine
```

- **Workstation Foundation:** EthOS-Oska serves as the high-productivity workstation target for Zenoska, interfacing with **Novus Browser** as its primary web interface and **Eunoia-Oska** as its universal system launcher and file retrieval engine.
- **Architectural Pairing:** Operates in conceptual harmony with **KratOS-Oska** (mobile OS), researching shared IPC, state synchronization, and application design principles across screen form factors.

---

## 4. Research & Exploration Areas

EthOS-Oska investigates several foundational desktop OS domains:

### 4.1 Window Management & Compositor Architecture
- **Dynamic Window Management:** Exploring hybrid windowing models that effortlessly toggle between automated tiling layouts (for coding/terminal work) and floating windows (for creative/media tools).
- **Compositor Performance:** Evaluating modern display server protocols (notably Wayland and wlroots-based libraries) to achieve tear-free rendering, fractional scaling, and low-latency input handling.
- **Workspace Isolation:** Defining persistent virtual workspaces organized by project or activity, complete with persistent window placement and session restoration.

### 4.2 System Shell & User Interface
- **Command Palette & Launcher:** Designing a unified HUD command bar that executes system actions, launches applications, and queries files without mouse reliance.
- **Status & Notification Bar:** Designing a clean, informative system bar displaying active workspaces, system metrics, hardware status, and non-intrusive notifications.
- **Modular Shell Architecture:** Evaluating decoupled UI components written in lightweight, memory-safe languages to ensure shell crashes do not terminate underlying user sessions.

### 4.3 Base OS Foundation & Runtime Decisions
Building a custom desktop OS requires careful consideration of the underlying foundation:
- **Linux Core Foundation:** Evaluating a minimal, tailored Linux kernel paired with musl or glibc and custom system daemons as a pragmatic first milestone.
- **Microkernel Evaluation:** Researching modern microkernel architectures (e.g. seL4, Redox OS) for extreme memory safety, formal verification, and isolated driver spaces.
- **Immutable Root Filesystem:** Evaluating atomic update mechanisms (A/B system partitions or ostree-style deployments) to eliminate broken system states during updates.
- **Application Sandboxing:** Investigating containerized application runtimes (e.g. Flatpak/OCI standards) to decouple user software from core operating system libraries.

---

## 5. Current Scope & Known Boundaries

The current scope of EthOS-Oska is strictly conceptual and architectural:

- **Confirmed Scope:**
  - Establishing project identity and desktop OS research domain.
  - Defining window management and user interaction specifications.
  - Documenting architectural trade-offs between monolithic Linux bases and microkernels.
  - Outlining system UI wireframes and keyboard navigation standards.

- **Unresolved Technical Decisions:**
  - *Kernel Architecture:* Will early prototypes run on a customized Linux kernel base or an experimental microkernel?
  - *UI Toolkit:* What GUI framework (e.g. Rust iced/slint, Qt, or web-based shells) best satisfies the conflicting demands of lightweight memory footprint and modern aesthetics?
  - *Display Protocol:* Will the compositor be implemented as an independent Wayland compositor or a novel display protocol?

- **Explicit Project Boundaries:**
  - EthOS-Oska is **not** a completed operating system, installable distribution, or bootable ISO.
  - No custom kernel, display server, or complete desktop environment is implemented in this repository.
  - Physical folder name `29-ethos-desktop-os` is preserved.

---

## 6. Development Approach & Staged Progression

EthOS-Oska follows the research-first philosophy of the Zenoska initiative:

```text
Phase 1: Conceptual Architecture & Windowing Specifications
  - Documenting tiling/floating algorithms and input navigation rules
  - Researching Wayland compositor architectures
       │
       ▼
Phase 2: Desktop Shell Prototype
  - Implementing an experimental Wayland-based desktop shell on an existing Linux distro
  - Testing workspace management and keyboard shortcuts
       │
       ▼
Phase 3: System Services & Integration
  - Integrating Eunoia-Oska as the universal launcher
  - Bundling Novus Browser as the default web runtime
       │
       ▼
Phase 4: Standalone Base OS Evaluation (Long-Term)
  - Exploring minimal base systems and immutable system image generation
```

---

## 7. Project Information

This repository folder documents an active research direction and architectural exploration only. No functional operating system kernel, bootloader, or compiled desktop environment is included in this repository at this stage.

## 8. Suggested Next Steps

1. Create a detailed architectural specification for the proposed window manager interaction model.
2. Benchmark memory and startup latency across popular Wayland compositor libraries (e.g. wlroots, Smithay).
3. Outline a reference keyboard shortcut map for workspace and window manipulation.

---

[← Back to the master project list](../README.md)
