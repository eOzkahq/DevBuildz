# LIAM

## Local Intelligence & Automation Module

**Part of VIBHU**

> You tell LIAM what to do. LIAM figures out how to do it.

### 1. Overview

LIAM (Local Intelligence & Automation Module) is a personal digital agent and automation component within VIBHU.

LIAM is designed to turn natural-language instructions into actions on a user's computer.

Instead of requiring users to learn how to operate every website, application, or workflow, LIAM allows them to describe what they want to accomplish.

LIAM interprets the instruction, determines the required actions, executes them, verifies the outcome, and communicates the result.

LIAM begins as a browser-based agent and is designed to evolve into a broader local intelligence and automation module.

### 2. What Is LIAM?

LIAM is not just a chatbot.

A chatbot primarily answers.

LIAM is designed to act.

Examples:

- "LIAM, scroll down."
- "LIAM, find the patient ID."
- "LIAM, open the billing section."
- "LIAM, copy this table."
- "LIAM, find all the email addresses on this page and put them in my clipboard."

The objective is to move from:

**User → Computer → Manual Steps**

To:

**User → LIAM → Computer**

### 3. Core Principle

LIAM should understand intent, not just keywords.

Examples:

- Basic: "Scroll down."
- Goal-oriented: "Go down until you reach the billing section."
- Multi-action: "Find the billing section, open it, and copy the outstanding amount."

The user describes the goal. LIAM determines the steps.

### 4. The Basic LIAM Loop

**INPUT → UNDERSTAND → DECIDE → ACT → VERIFY → RESPOND**

**Input:** Receives user instructions through text, voice, keyboard shortcuts, buttons, APIs, or future automated triggers.

**Understand:** Determines what the user intends.

Example:

"Take me to the bottom."

- Intent: SCROLL
- Direction: DOWN
- Target: BOTTOM

**Decide:** Determines the action or sequence required.

**Act:** Performs operations such as clicking, scrolling, typing, selecting, copying, opening, searching, extracting, and highlighting.

**Verify:** Checks whether the requested action actually happened.

**Respond:** Communicates the result, such as "Done" or "I found three matching records."

### 5. LIAM V1

The first version should be deliberately small.

**V1 Goal:** Create a browser extension that allows users to give LIAM commands and perform basic actions on the current webpage.

Initial capabilities:

- Scroll up
- Scroll down
- Go to top
- Go to bottom
- Find text
- Click an element
- Type into a field
- Select text
- Copy text
- Highlight text
- Read visible page information

The objective is not to make LIAM intelligent immediately.

The objective is to make the action engine reliable.

### 6. LIAM Architecture

The initial architecture should remain modular.

```text
                       LIAM
                         |
              +----------+----------+
              |                     |
             INPUT               COMMAND
              |                   ENGINE
         +----+----+                 |
         |         |                 v
       Voice      Text             INTENT
                                    |
                                    v
                                 DECISION
                                    |
                                    v
                               ACTION ENGINE
                                    |
                                    v
                              BROWSER / PAGE
                                    |
                                    v
                                  RESULT
                                    |
                                    v
                                 RESPONSE
```

### 7. Core Modules

**7.1 Input Layer**

Receives commands through text and voice initially, with future support for shortcuts, buttons, external applications, APIs, and automation triggers.

**7.2 Command / Intent Layer**

Converts natural-language instructions into structured commands.

Example:

```json
{
  "intent": "scroll",
  "direction": "bottom"
}
```

Initially, command interpretation can be rule-based. Later, it can incorporate an LLM.

**7.3 Action Engine**

The heart of LIAM.

Initial action types:

```text
SCROLL
CLICK
TYPE
SELECT
COPY
OPEN
SEARCH
READ
HIGHLIGHT
EXTRACT
```

Each action should ideally be a separate module so capabilities can be expanded without rewriting the core.

**7.4 Browser Interface**

Provides the connection to webpages.

Responsibilities:

- DOM interaction
- Element detection
- Page reading
- Clicking
- Typing
- Scrolling
- Selection
- Highlighting
- Data extraction

The browser interface must remain separate from the reasoning layer.

**7.5 Response Layer**

Communicates outcomes through concise responses such as:

- "Done."
- "I found 12 matching items."
- "I couldn't find that section."
- "The page doesn't contain that information."

### 8. AI Layer

AI should not be the foundation of LIAM.

The foundation should be a deterministic and reliable action system.

Future architecture:

```text
Natural Language
       |
       v
      LLM
       |
       v
Structured Intent
       |
       v
LIAM Action Engine
       |
       v
Browser
```

Example:

"Find every email address on this page and copy them."

Potential AI-generated action plan:

1. READ_PAGE
2. FIND_EMAIL_ADDRESSES
3. COPY_RESULTS

The AI determines what should happen. LIAM's execution system determines how to execute it safely.

### 9. Local Intelligence

One of LIAM's long-term principles is that intelligence does not have to live entirely in the cloud.

A future version may connect to a local backend.

```text
LIAM Extension
       |
       v
   localhost
       |
       v
FastAPI / Node
       |
       v
  Local Model
       |
       v
    Result
       |
       v
     LIAM
```

Potential technologies:

- Ollama
- Python
- FastAPI
- Node.js
- Local databases
- Local LLMs

Local intelligence should be introduced only after the basic agent becomes reliable.

### 10. Agent System

LIAM should eventually support multiple agents.

LIAM provides the underlying capabilities, while individual agents can have their own identities and configurations.

```text
LIAM
 |
 +-- Nova
 +-- Friday
 +-- Atlas
 +-- Custom Agent
```

Each agent could eventually have its own:

- Name
- Personality
- Voice
- Permissions
- Tools
- Memory
- Instructions
- Preferred workflows

LIAM itself does not need to have one fixed personality.

It provides the platform capabilities that enable these agents.

### 11. Memory

LIAM should eventually remember useful user preferences.

Examples:

- Frequently used websites
- Preferred commands
- Custom shortcuts
- Common workflows
- Agent preferences
- Approved permissions
- Frequently used actions

Memory must remain under user control.

Users should be able to:

- View memory
- Edit memory
- Delete memory
- Disable memory

### 12. Permissions & Safety

**Low-risk actions:**

- Scroll
- Read
- Highlight
- Search

**Medium-risk actions:**

- Send a message
- Modify information
- Submit a form

**High-risk actions:**

- Delete information
- Make a purchase
- Transfer money
- Send sensitive information
- Change important settings

High-risk actions should require explicit confirmation unless the user has deliberately configured otherwise.

> LIAM should never silently perform a consequential action just because an AI guessed that the user wanted it.

### 13. Plugin / Tool Architecture

LIAM should eventually support independent tools.

```text
LIAM
 |
 +-- Browser Tool
 +-- Search Tool
 +-- File Tool
 +-- Clipboard Tool
 +-- Email Tool
 +-- Calendar Tool
 +-- Database Tool
 +-- API Tool
 +-- Custom Tools
```

Each tool should have a clear interface.

This allows LIAM to grow without turning its core into one giant codebase.

### 14. Long-Term Workflow

The eventual LIAM workflow:

```text
USER
 |
 | Natural Language
 v
LIAM
 |
 +-- Understand Intent
 |
 +-- Determine Goal
 |
 +-- Select Tools
 |
 +-- Create Action Plan
 |
 +-- Request Confirmation if Needed
 |
 +-- Execute
 |
 +-- Verify
 |
 +-- Report Result
 |
 v
USER
```

Example:

"LIAM, go through this page, find all patient IDs, remove duplicates, and save them."

Potential execution:

1. Read the page.
2. Extract patient IDs.
3. Remove duplicates.
4. Create a file.
5. Save the file.
6. Confirm completion.

### 15. Development Roadmap

**Phase 1 — Foundation**

Build:

- Manifest V3 extension
- Basic UI
- Command input
- Content script
- Background/service worker
- Basic action engine

Target: LIAM can control the current webpage.

**Phase 2 — Browser Actions**

Add:

- Scroll
- Click
- Type
- Select
- Copy
- Highlight
- Find
- Read

Target: LIAM can perform useful browser tasks.

**Phase 3 — Voice**

Add:

- Voice input
- Speech recognition
- Voice responses
- Activation command

Target: Users can talk to LIAM.

**Phase 4 — Natural Language**

Replace basic command matching with structured intent recognition.

Target: Users no longer need to speak in predefined commands.

**Phase 5 — Multi-Step Tasks**

Allow LIAM to execute sequences of actions.

Target: LIAM can complete tasks rather than perform only one action.

**Phase 6 — Memory & Agents**

Add:

- Agent profiles
- User preferences
- Memory
- Custom tools
- Custom commands

Target: LIAM becomes personal.

**Phase 7 — Local Intelligence**

Connect:

- Local backend
- Local LLM
- Python / Node
- Local storage
- Local processing

Target: LIAM can reason locally.

**Phase 8 — Automation**

Allow users to create workflows.

Example:

"Every morning, open these websites, collect the required information, and prepare a summary."

Target: LIAM becomes an automation platform.

### 16. The Long-Term Vision

The browser extension is only the beginning.

LIAM should eventually interact with:

- Browsers
- Files
- Applications
- Websites
- Local data
- Agents
- Memory
- Automation systems

LIAM can eventually evolve into a local digital operating layer between users and their computers.

Users describe the outcome. LIAM handles the execution.

### 17. What LIAM Is NOT

LIAM should not become:

- Just another chatbot
- A complicated dashboard nobody uses
- An AI that randomly clicks around a webpage
- A system that requires technical commands
- A collection of unrelated features

The central experience must remain:

**Tell LIAM what you want.**

**LIAM understands.**

**LIAM acts.**

**LIAM confirms.**

Everything else exists to make that loop better.

### 18. First Milestone — LIAM V0.1

Do not start by building the entire vision.

The first milestone is intentionally small.

A browser extension where:

1. The user enters a command.
2. LIAM understands a small set of commands.
3. LIAM performs the action on the current page.
4. LIAM reports the result.

Example:

**User:** "Scroll down."

**LIAM:** Performs the scroll.

**LIAM:** "Done."

Another example:

**User:** "Find Billing."

**LIAM:** Finds the matching text.

**LIAM:** "Found it."

Once this loop is reliable, everything else can be built on top of it.

### 19. LIAM's Core Philosophy

**Simple to use:** The user should not need to learn LIAM.

**Modular to build:** Every capability should be replaceable or expandable.

**Local-first where practical:** The user's data and intelligence should remain under their control whenever possible.

**Action over conversation:** LIAM exists to accomplish tasks, not merely talk about them.

**Safe by default:** The more consequential an action, the more explicit its authorization should be.

**Expandable without rewriting the core:** New tools, agents, models, and integrations should plug into the existing system.

---

## LIAM in One Sentence

**LIAM is a modular local intelligence and automation component of VIBHU that enables people to control their digital environment through natural language.**

## LIAM in Five Words

**Understand. Decide. Act. Verify. Done.**

## The Starting Point

Don't build the future version first.

Build the smallest LIAM that actually works.

Then make it smarter.

Then make it more capable.

Then make it personal.

Then make it autonomous.

**The browser extension is V0.1. LIAM is the bigger idea.**

---

[← Back to the master project list](../README.md)
