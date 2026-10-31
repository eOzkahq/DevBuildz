# KratOS-Oska

- **Catalog number:** 30
- **Category:** Operating Systems
- **Status:** Concept / Research
- **Repository folder:** `30-kratos-phone-os`

> This project is part of the broader **[Zenoska](../20-manual-os-os-interface/README.md)** OS research and development initiative.

---

## 1. Overview

**KratOS-Oska** is an exploratory research project focused on **Mobile / Phone Operating System** paradigms, touch-first ergonomic navigation, power-efficient app lifecycle management, and handheld shell environments within the Zenoska computing ecosystem.

Modern mobile operating systems are often burdened with commercial telemetry, heavy background advertising services, battery-draining notification pipelines, and walled-garden app stores. KratOS-Oska investigates what a clean, private, modular, and responsive mobile operating system can look like when engineered around user agency and hardware efficiency.

The project is currently in the conceptual exploration and architectural research stage. It does not claim a functional mobile ROM, custom baseband stack, or flashable device image.

---

## 2. Core Purpose & Focus

KratOS-Oska explores the handheld, touch-first computing experience:

```text
       USER TOUCH / GESTURE
                │
                ▼
       KRATOS-OSKA SHELL
 ┌─────────────────────────────┐
 │ Touch-First Launcher        │
 │ Gesture Navigation Engine   │
 │ Glanceable Notification Hub │
 │ Power-Aware App Lifecycle   │
 └─────────────────────────────┘
                │
                ▼
       MOBILE SYSTEM BASE
```

Key research objectives:
- **One-Handed Ergonomics:** Designing interaction surfaces where primary navigation targets, search controls, and app switchers reside within natural thumb reach on tall aspect ratio displays.
- **Aggressive Power & Battery Management:** Researching deterministic app suspension states and zero-background-drain policies to maximize battery endurance.
- **Privacy & Telemetry Elimination:** Ensuring absolute device owner control over cellular identifiers, location sensors, cameras, and local app data.
- **Fluid Gesture Navigation:** Exploring continuous physics-based gesture transitions between the lockscreen, launcher, multitasking switcher, and running applications.

---

## 3. Relationship with Zenoska

KratOS-Oska represents the mobile and handheld operating system pillar of the **Zenoska OS Research & Development Initiative**:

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

- **Handheld Companion:** KratOS-Oska provides the mobile counterpart to **EthOS-Oska** (desktop OS), sharing design principles and exploring seamless cross-device synchronization and clipboard/workspace handoff.
- **Mobile Web & Search:** Serves as the mobile runtime host for touch-adapted versions of **Novus Browser** and the **Eunoia-Oska** universal search interface.

---

## 4. Research & Exploration Areas

KratOS-Oska investigates several foundational mobile OS domains:

### 4.1 Touch Navigation & Shell Ergonomics
- **Bottom-Weighted Interface:** Positioning interactive elements (search bars, action sheets, primary buttons) in the lower half of the screen to minimize awkward finger stretching.
- **Unified Gesture Mechanics:** Refining swipe gestures for back-navigation, app switching, quick drawer access, and recent tasks overview.
- **Notification & Control Center:** Designing non-intrusive notification cards with quick-reply capabilities and customizable hardware toggle tiles.

### 4.2 Power Management & Application Lifecycle
- **Strict Execution States:** Researching a tiered lifecycle model (Active, Suspended, Cached, Terminated) where apps in the background cannot execute arbitrary compute loops or consume power unless granted explicit foreground background tasks (e.g. audio playback).
- **Wake-Lock Mitigation:** Eliminating persistent wake-locks that prevent low-power SoC deep sleep states.
- **Thermal & Refresh Rate Throttling:** Investigating dynamic display refresh rate scaling (e.g. 1Hz to 120Hz) to conserve energy during static reading.

### 4.3 Mobile Base OS Platform Decisions
Developing a phone operating system entails significant hardware and driver complexity:
- **AOSP Base Evaluation:** Evaluating a de-Googled Android Open Source Project (AOSP) base (e.g. LineageOS / GrapheneOS architecture) as a practical first step to leverage existing hardware vendor trees and Linux kernel drivers.
- **Mainline Mobile Linux:** Researching native mobile Linux distributions (such as postmarketOS or Mobian with Phosh/KDE Plasma Mobile) to explore full desktop-class GNU/Linux capabilities on mobile handsets.
- **Hardware Abstraction Layer (HAL):** Analyzing device tree overlays, GPU drivers (Mesa/Freedreno/Panfrost), and touch controller firmware compatibility across common ARM64 chipsets.
- **Telephony & Cellular Stack:** Evaluating open telephony daemons (such as oFono, ModemManager, and RIL daemons) for cellular voice calls, SMS, and LTE/5G packet data.

---

## 5. Current Scope & Known Boundaries

The current scope of KratOS-Oska is strictly conceptual and architectural:

- **Confirmed Scope:**
  - Establishing project identity and mobile OS research scope.
  - Defining touch-first ergonomic standards and UI wireframes.
  - Documenting architectural trade-offs between AOSP-derived bases and mainline mobile Linux.
  - Outlining battery lifecycle and application permission models.

- **Unresolved Technical Decisions:**
  - *Platform Foundation:* Will initial prototypes build atop a stripped-down AOSP base or a mainline Linux mobile stack?
  - *Application Runtime:* Should third-party apps run via an Android-compatible runtime (ART), containerized Web/Wasm apps, or native Linux binaries?
  - *Hardware Target:* What reference smartphone hardware (e.g. PinePhone, Fairphone, or generic ARM64 AOSP targets) will serve as the initial validation device?

- **Explicit Project Boundaries:**
  - KratOS-Oska is **not** a completed mobile operating system, custom ROM, or flashable firmware image.
  - No telephony stack, baseband driver, or proprietary mobile firmware is implemented in this repository.
  - Physical folder name `30-kratos-phone-os` is preserved.

---

## 6. Development Approach & Staged Progression

KratOS-Oska follows the research-first philosophy of the Zenoska initiative:

```text
Phase 1: Conceptual Architecture & UI Wireframes
  - Documenting one-handed touch ergonomics and gesture specs
  - Comparative analysis of mobile Linux vs AOSP foundations
       │
       ▼
Phase 2: Mobile Launcher & Shell Prototype
  - Prototyping an experimental mobile UI launcher on an emulator or reference device
  - Testing gesture navigation responsiveness and notification hub
       │
       ▼
Phase 3: Core Mobile Services Integration
  - Integrating touch-optimized Novus Browser and Eunoia-Oska search
  - Implementing strict background lifecycle management
       │
       ▼
Phase 4: Hardware Platform Port (Long-Term)
  - Testing bootable builds on supported open hardware smartphones
```

---

## 7. Project Information

This repository folder documents an active research direction and architectural exploration only. No functional mobile ROM, bootable image, or compiled mobile shell is included in this repository at this stage.

## 8. Suggested Next Steps

1. Create a touch navigation and gesture flow diagram defining transitions between launcher, app switcher, and notifications.
2. Document comparative battery and hardware compatibility benchmarks between AOSP and mobile Linux kernels on reference ARM64 devices.
3. Define the inter-process communication protocol for mobile notification dispatch.

---

[← Back to the master project list](../README.md)
