# Roast My Repo

> Your repository deserves honesty. Your code might not.

This project is about making code review brutally honest, technically intelligent and genuinely entertaining.

**Project:** Roast My Repo  
**Catalog Number:** 4  
**Category:** AI / Developer Tools  
**Status:** Concept  

---

## 1. About the Project

Roast My Repo is an opinionated, AI-powered repository intelligence and code-review assistant that understands how a particular codebase works and reviews new changes against its actual architecture, conventions, patterns and engineering standards.

Most code-review tools ask:
> *"Is this code good according to generic best practices?"*

Roast My Repo asks:
> **"Does this code actually belong in THIS codebase?"**

It analyses repositories to understand how developers have structured the software, how existing features are implemented, which patterns are consistently followed, which abstractions already exist and where architectural boundaries matter.

It then evaluates new code changes against that understanding.

But there is a twist.

Roast My Repo does not have to behave like a polite corporate code reviewer. It can be sarcastic, savage, absurd, brutally direct and unapologetically funny.

The personality is part of the experience. The technical analysis remains serious.

> **The roast is the interface. Repository-aware engineering intelligence is the product underneath.**

---

## 2. The Problem

Traditional code-review systems are useful at detecting generic problems:
- Bugs.
- Security vulnerabilities.
- Code complexity.
- Formatting problems.
- Common anti-patterns.
- Performance issues.
- Missing tests.
- Type and syntax errors.

However, a repository develops its own engineering identity. It may have particular architectural boundaries, naming conventions, reusable services, preferred libraries, error-handling patterns and established ways of implementing features.

Consider an application where the expected flow is:
```text
Controller → Service → Repository → Database
```

A developer introduces:
```text
Controller → Direct Database Query
```

The code might compile, pass tests and work in production. But it violates the architecture of that repository.

Generic tools may not understand the significance of this deviation. Roast My Repo aims to identify these repository-specific problems. It should also detect when developers reinvent existing utilities, introduce inconsistent patterns, increase unnecessary complexity or create architectural drift.

---

## 3. Core Product Philosophy

### 3.1 Repository First
The repository is the primary source of truth for understanding its own engineering conventions. Generic best practices can provide useful additional context, but repository-specific evidence should take priority when reviewing consistency and architecture.

### 3.2 Uncensored by Design
Roast My Repo should have a distinctive personality. It should not sound like another polite AI assistant.

It can use:
- Profanity.
- Sarcasm.
- Dark humour.
- Internet slang.
- Memes.
- Absurd comparisons.
- Brutal one-liners.
- Unfiltered technical criticism.
- Unconventional reviewer personalities.

Examples:
> *"My brother in software, we literally have a Service layer. Why are you communicating with the database directly?"*  
> *"Congratulations. You have reinvented a utility that already exists. The original is in src/utils/."*  
> *"This function has more responsibilities than the entire engineering team."*

The humour should feel natural rather than artificially inserted. The product should be configurable, allowing users to select how aggressive or entertaining the experience should be.

**Uncensored means expressive and unrestricted in creative tone.** It does not mean inventing technical findings, attacking someone's personal identity or compromising the accuracy of engineering feedback.

### 3.3 Technically Accountable
A funny roast without a valid technical reason is just noise. Every significant finding should be supported by:
- The relevant code.
- Repository examples.
- The rule or pattern involved.
- The reason it matters.
- A practical suggested fix.
- Confidence in the finding.

The system must be able to distinguish confirmed violations, probable inconsistencies, subjective preferences and uncertain observations.

### 3.4 No Unnecessary Nitpicking
The system should prioritize:
1. Correctness.
2. Security.
3. Architecture.
4. Maintainability.
5. Significant inconsistencies.
6. Performance.
7. Testing.
8. Minor style preferences.

The goal is to improve engineering quality, not generate hundreds of meaningless comments.

---

## 4. Repository DNA

A central concept is **Repository DNA**.

When a repository is analysed, Roast My Repo builds an internal representation of how the project is structured and how engineering decisions are expressed in the codebase.

Repository DNA may include:

### Architecture
- Layer boundaries.
- Module structure.
- Dependency direction.
- Service boundaries.
- API conventions.
- Data-access patterns.

### Coding Style
- Naming conventions.
- File organization.
- Function structure.
- Error handling.
- Logging.
- Validation.

### Engineering Patterns
- Authentication patterns.
- API response formats.
- Database access.
- State management.
- Configuration.
- Testing patterns.

### Repository Conventions
- Where new files belong.
- Which utilities should be reused.
- Which libraries are preferred.
- Which approaches are discouraged.
- Which abstractions already exist.

### Repository History
- Commit patterns.
- Historical architectural changes.
- Code ownership.
- Existing implementation decisions.
- Approved exceptions.

Repository DNA should not be treated as a fixed set of rules. It should evolve as the repository evolves.

---

## 5. Repository Understanding Engine

The system should understand more than the code's surface appearance.

### 5.1 Architecture Analysis
Identify:
- Layer boundaries.
- Dependency relationships.
- Module connections.
- API routes.
- Data-access paths.
- Existing architectural patterns.

### 5.2 Existing Code Reuse
Answer: *Did you reinvent something the repository already has?*

For example, a developer creates a new `CurrencyFormatter`, but the repository already contains a reusable formatter used by 42 files. The system should identify the existing utility and explain why reusing it may be preferable.

### 5.3 Pattern Matching
Compare new implementations with similar existing code:
```text
New Feature → Find Similar Existing Code → Compare Patterns → Identify Differences → Review Consistency
```

### 5.4 Git History
Use historical information to understand how the repository evolved.
Potential signals include:
- Commit history.
- Git blame.
- Pull requests.
- Code ownership.
- Historical refactoring.
- Repeated implementation decisions.

This helps answer: *Was this pattern intentional, or did it just happen once?*

### 5.5 Stable, Legacy and Experimental Code
Not all repository code should be treated equally. The system should distinguish, where evidence permits:
- Core architecture.
- Stable patterns.
- Legacy code.
- Experimental implementations.
- Deprecated approaches.

A pattern appearing in an old experimental module should not automatically become a recommended engineering standard.

---

## 6. Repository Rules and Engineering Constitution

Some conventions can be inferred from existing code. Others should be explicitly defined by repository owners or engineering teams.

Example:
```yaml
architecture:
  - controllers must not access repositories directly
  - business logic belongs in services
  - database queries must use the repository layer
```

Potential rule sources:
- Repository configuration.
- Explicit architecture rules.
- Team conventions.
- Existing implementation patterns.
- Approved exceptions.
- Code-owner decisions.

### Confidence-Based Rule Discovery
Each inferred rule should have a confidence level based on the available evidence.

Example:
> **Rule:** All API responses use `ApiResponse<T>`  
> **Evidence:** 127 files  
> **Confidence:** High

Another example:
> **Rule:** Functions should be under 50 lines  
> **Evidence:** 8 files  
> **Confidence:** Low

The second observation should not become an aggressive repository rule without further validation. The system must not confuse frequent patterns with mandatory engineering standards.

### Approved Exceptions
Different teams may have valid reasons to deviate from repository-wide patterns. The system should eventually support:
- Repository rules.
- Team rules.
- Approved exceptions.
- Rule ownership.
- Rule confidence.
- Rule history.

---

## 7. Diff-Based Code Review

The primary review target should be a Git diff. Instead of repeatedly analysing an entire repository for every review, the system should combine repository context with the changed files.

```text
Repository Context + Changed Files + Git Diff
                     │
                     ▼
         Relevant Pattern Retrieval
                     │
                     ▼
             Engineering Review
                     │
                     ▼
             Findings + Roast
```

Example:
```diff
+ const user = await db.users.findOne(id)
```

The system may identify that database access should use `UserRepository`. An appropriate finding could be:

```text
🔥 ARCHITECTURE VIOLATION
My brother in software, why are you going directly to the database? We literally have a Repository layer.

Severity: High
Category: Architecture
Evidence:
  - 14 existing modules use UserRepository.
  - Existing controllers use UserService.
  - No comparable controller directly accesses the database.
Suggested fix: UserRepository.findById(id)
```

The exact finding must depend on actual repository evidence.

---

## 8. Evidence-Based Review and Explainability

Every important finding should answer five questions:
**What? Why? Evidence? Impact? Suggested Fix?**

Example:
```text
WHY THIS IS A PROBLEM:
You added business logic inside the Controller. This repository keeps business logic inside Services.

Evidence: 17 existing controllers contain no business logic.
Impact: The new implementation breaks the established separation of responsibilities.
Recommendation: Move the validation and calculation into OrderService.
```

The system should distinguish:
- Confirmed violations.
- Strongly supported inconsistencies.
- Potential problems.
- Subjective improvements.
- Uncertain findings.

It must never invent repository rules to make a roast more entertaining.

---

## 9. Roast Personality and Intensity Engine

This is a defining product feature. Roast My Repo should offer different personalities and levels of intensity.

### Roast Intensity
- **Mild:** Witty, sarcastic and technically honest.
- **Savage:** Aggressive humour, sharp criticism and strong language.
- **Unhinged:** Absurd, chaotic, internet-native and brutally funny.
- **No Mercy:** Maximum roast intensity. Minimal unnecessary politeness.

The user should control the selected intensity.

### Reviewer Personalities
Explore configurable reviewer personalities rather than locking the product into a fixed list. Potential directions include:
- The Brutal Senior Engineer.
- The Sarcastic Architect.
- The Chaotic Internet Developer.
- The Perfectionist Reviewer.
- The Production-Hardened Engineer.
- The No-Nonsense Security Reviewer.

These are exploratory examples, not finalized personas. Different personalities may emphasize different aspects of the same findings. For example, a Security Reviewer should focus on security implications, while an Architect should emphasize structural and dependency problems. The underlying technical findings should remain consistent across personalities.

### Personality Consistency
The system should maintain a recognizable tone without allowing humour to distort severity, confidence or evidence. A Critical security issue must not be downgraded because the selected personality is playful.

### Customization
Explore:
- Custom reviewer personalities.
- Roast intensity settings.
- Language preferences.
- Humor styles.
- Team-specific reviewer profiles.
- Personalized feedback experiences.

---

## 10. Neural-Network Research and Neuron-Level Intelligence

An advanced research direction for Roast My Repo is exploring neural-network internals and neuron-level behaviour.

The purpose is to investigate whether model behaviour, reasoning tendencies and personality expression can be better understood or influenced through more sophisticated techniques.

This is not a replacement for repository intelligence or code review. It is a research layer that may eventually improve how the system reasons, expresses feedback or adapts to different reviewer personalities.

### 10.1 Neuron Activation
Explore how individual neurons or groups of neurons activate in response to different inputs.
Potential research questions:
- What patterns of activation correspond to particular model behaviours?
- Can particular features or behaviours be associated with identifiable activation patterns?
- How do activations differ across different prompts and code-review tasks?

### 10.2 Neuron Steering
Explore whether selected internal representations can influence specific model behaviours.
Potential directions include investigating:
- Tone.
- Communication style.
- Reasoning patterns.
- Specific response characteristics.
- Personality-related behaviour.

The goal is to investigate whether model-level steering can complement ordinary prompt-based personality selection.

### 10.3 Zero Ablation
Explore zero ablation and related interpretability experiments. Conceptually, this involves suppressing selected neuron activations during inference while leaving the trained model weights unchanged.
Investigate:
- Changes in model behaviour.
- Effects on output quality.
- Changes in reasoning characteristics.
- Whether particular behaviours become less or more prominent.
- The reproducibility of observed effects.

### 10.4 Neuron Exploration and Visualization
Explore tools that allow researchers to inspect:
- Layer-level activation.
- Neuron-level activation.
- Activation patterns.
- Model behaviour under controlled inputs.
- Differences between baseline and modified inference.

### 10.5 Research Reference
The Instagram Reel shared during the project discussion demonstrated neuron-level exploration, steering and zero ablation using Qwen 3.5-4B as an example. Treat this as inspiration for further investigation, not as a confirmed implementation choice. The model, architecture, methods and tooling must be independently evaluated.

### 10.6 Research Discipline
- Do not assume that a particular neuron has a simple, stable or exclusive meaning.
- Do not assume that neuron steering automatically produces reliable personality control.
- Evaluate experiments through:
  - Reproducibility.
  - Baseline comparisons.
  - Behavioural testing.
  - Output quality.
  - Safety and reliability.
  - Computational cost.
- Keep neural-network experimentation separate from the core repository-analysis pipeline until its practical value is demonstrated.

---

## 11. Review Categories and Severity

### Possible review categories:

| Category | What it evaluates |
| :--- | :--- |
| **Architecture** | Does the change respect project architecture? |
| **Consistency** | Does it follow existing repository patterns? |
| **Reuse** | Could existing utilities be reused? |
| **Maintainability** | Does it make future maintenance harder? |
| **Security** | Does it introduce security concerns? |
| **Performance** | Does it introduce avoidable performance problems? |
| **Testing** | Does it follow testing conventions? |
| **Complexity** | Is the implementation unnecessarily complicated? |
| **Correctness** | Does the implementation behave as expected? |
| **Dependencies** | Does it introduce problematic dependencies? |

### Severity levels:
- **Critical:** Serious correctness or security problem.
- **High:** Significant architectural or engineering issue.
- **Medium:** Meaningful inconsistency or maintainability concern.
- **Low:** Minor improvement or style issue.
- **Nit:** Optional small refinement.

*The roast intensity must not change the technical severity.*

---

## 12. Explain This Repository

Roast My Repo should also help developers understand repositories before they write code.

Example questions:
- Where does authentication happen?
- How are API routes structured?
- Where should I add business logic?
- How are database transactions handled?

The system should answer using actual repository evidence.

Example:
```text
Authentication is primarily handled in: src/auth/

Request flow:
Middleware → AuthService → TokenService

Relevant files:
- src/auth/auth.middleware.ts
- src/auth/auth.service.ts
- src/auth/token.service.ts
```

This makes the product useful during onboarding and everyday development, not only during pull-request review.

---

## 13. How Would This Repository Do It?

Another important capability is repository-aware implementation guidance.

A developer asks:
> *"How should I implement file uploads here?"*

The system searches existing implementations and may respond:
```text
This repository already handles uploads in: src/modules/documents/

Recommended approach:
1. Use UploadService.
2. Validate through FileValidator.
3. Store through StorageProvider.
4. Return DocumentDTO.

Based on 11 existing implementations.
```

The system should provide references to actual code rather than generic instructions.

---

## 14. Architecture Drift and Repository Observability

Over time, the system could monitor whether a repository is drifting away from its established architecture.

Example:
```text
Month 1:  Controllers → Services → Repositories
Month 6:  Controllers → Services → Repositories
                 │
                 └──► Direct Database Access
Month 12: Controllers → Database Services → Database Utilities → Database
```

Potential capabilities:
- Architecture drift detection.
- Pattern consistency monitoring.
- Dependency changes.
- New direct dependencies.
- Historical architecture comparison.
- Emerging engineering conventions.
- Repository health trends.

This could evolve Roast My Repo from a code-review assistant into a repository observability tool.

---

## 15. GitHub and Pull Request Integration

A future version could connect directly with GitHub.

Potential workflow:
```text
Developer Opens Pull Request
            │
            ▼
   Analyse Changed Files
            │
            ▼
    Load Repository DNA
            │
            ▼
  Repository-Aware Review
            │
            ▼
Findings + Evidence + Roast
            │
            ▼
   Pull Request Comments
```

Potential capabilities:
- GitHub repository connection.
- Pull-request analysis.
- Inline review comments.
- Review history.
- Custom repository rules.
- Severity configuration.
- Code-owner awareness.
- Approved exceptions.
- CI/CD integration.

*Any write operation on GitHub should be permission-controlled.*

---

## 16. Conceptual Technical Architecture

The following is a conceptual representation, not a finalized implementation specification.

```text
                       GIT REPOSITORY
                             │
            ┌────────────────┼────────────────┐
            ▼                ▼                ▼
       Source Code      Git History         Docs
            │                │                │
            └────────────────┼────────────────┘
                             ▼
                    REPOSITORY ANALYSER
                             │
            ┌────────────────┼────────────────┐
            ▼                ▼                ▼
       AST Analysis      Embeddings      Git Analysis
            │                │                │
            └────────────────┼────────────────┘
                             ▼
                       REPOSITORY DNA
                             │
            ┌────────────────┼────────────────┐
            ▼                ▼                ▼
       Architecture        Rules        Knowledge Base
            │                │                │
            └────────────────┼────────────────┘
                             ▼
                       REVIEW ENGINE
                             │
            ┌────────────────┼────────────────┐
            ▼                ▼                ▼
      Diff Analysis     Rule Engine    Pattern Matching
            │                │                │
            └────────────────┼────────────────┘
                             ▼
                        AI REASONING
                             │
                             ▼
                    FINDINGS + EVIDENCE
                             │
                             ▼
                     PERSONALITY ENGINE
                             │
                             ▼
                      ROAST EXPERIENCE
```

Advanced neural-network research should be explored separately:

```text
                  NEURAL NETWORK RESEARCH
                             │
            ┌────────────────┼────────────────┐
            ▼                ▼                ▼
        Activation        Steering         Ablation
            │                │                │
            └────────────────┼────────────────┘
                             ▼
                   Controlled Experiments
                             │
                             ▼
                    Behaviour Evaluation
                             │
                             ▼
               Potential Personality Integration
```

The two research areas may eventually connect, but no specific architecture or implementation method should be assumed.

---

## 17. Combining Different Intelligence Techniques

Roast My Repo should not rely exclusively on an LLM. A sophisticated implementation could combine:
- **Static Analysis:** What is technically wrong?
- **AST Analysis:** What is the code structurally doing?
- **Git Analysis:** How has this repository historically implemented similar functionality?
- **Dependency Graph:** What could this change affect?
- **Semantic Search and RAG:** Which existing examples are relevant?
- **Rule Engine:** Does the change violate an explicit or inferred engineering rule?
- **LLM Reasoning:** Given all the available context, does the change make sense?
- **Personality Engine:** How should the findings be communicated?
- **Neural-Network Research:** Can model internals provide useful additional control or understanding of behaviour?

Each component serves a different purpose.

---

## 18. Example: The Roast Experience

A developer submits:
```diff
+ const user = await database.query(...)
+ return res.json(user)
```

Roast My Repo might respond:

```text
🔥 ROAST MODE: NO MERCY

BROTHER. You bypassed three architectural layers in two lines.

The repository has an established flow:
Controller → UserService → UserRepository → Database

Your implementation:
Controller → Database 💀

Severity: HIGH
Category: Architecture

Evidence:
- 31 existing controllers use UserService.
- 14 repository methods already expose user queries.
- No comparable controller directly accesses the database.

Suggested fix:
Use UserService.getUser().

Final verdict:
The database didn't need a direct message from you.
```

The example illustrates the intended experience. Actual findings must always be based on real repository evidence.

---

## 19. Proposed MVP Direction

The existing product concept suggests a focused first milestone:
**Review a Git diff using the repository as context.**

Potential MVP workflow:
```text
Connect Repository → Analyse Repository → Build Basic Repository Model → Submit Git Diff → Retrieve Existing Patterns → Review Changes → Generate Evidence-Based Findings → Apply Selected Roast Personality → Display Review
```

### Potential input:
- A Git repository.
- A Git diff or changed files.

### Potential processing:
- Scan supported repository files.
- Identify basic patterns.
- Build a searchable index.
- Analyse changed files.
- Retrieve similar implementations.
- Evaluate repository-specific conventions.
- Generate findings and evidence.

### Potential output:
Finding | Severity | Category | Reason | Repository Evidence | Confidence | Suggested Fix | Roast

*This is a proposed direction, not an approved implementation commitment.*

---

## 20. Possible Future Development

### Expanded Review
- GitHub integration.
- Pull-request comments.
- Custom repository rules.
- Team rules.
- Severity configuration.
- Review history.
- Approved exceptions.
- Code-owner awareness.

### Repository Intelligence
- Architecture visualization.
- Dependency analysis.
- Architecture drift detection.
- Repository onboarding assistant.
- Historical pattern analysis.
- Automated rule discovery.
- Repository health monitoring.

### Personality and Experience
- Custom reviewer personalities.
- User-controlled roast intensity.
- Team-specific personalities.
- Personalized feedback.
- Different communication styles.
- Review personality experimentation.

### Advanced Model Research
- Neuron activation exploration.
- Neuron steering.
- Zero ablation.
- Activation visualization.
- Model behaviour experiments.
- Personality-related model research.

These are future possibilities. Their priority and feasibility remain open.

---

## 21. Research Questions and Open Decisions

### Repository Intelligence
- How should Repository DNA be represented?
- How can inferred conventions be distinguished from accidental patterns?
- How should confidence be calculated?
- How should large repositories be indexed?
- How should repository changes update the knowledge base?
- How can legacy and experimental code be identified reliably?

### Code Review
- How should findings be ranked?
- How can false positives be reduced?
- How can architectural violations be distinguished from valid exceptions?
- How should reviewers explain uncertainty?
- How should the system avoid repetitive or noisy feedback?

### Personality
- What personality profiles are genuinely useful?
- How should roast intensity be controlled?
- Can personality preferences be learned?
- How can the same technical findings be expressed differently without changing their meaning?

### Neural Networks
- Which models expose useful activation-level research interfaces?
- Which activation-steering and ablation methods are practical?
- How should experiments be evaluated?
- Can neuron-level research meaningfully improve personality control?
- What computational resources would be required?
- How can results be reproduced and independently validated?

### Platform
- What repository permissions are necessary?
- How should private repository data be protected?
- What should run locally versus remotely?
- How should GitHub integration be secured?
- What should the first implementation milestone include?

*Do not resolve these questions through assumptions. Preserve them as open research decisions until investigated.*

---

## 22. Product Principles

- **Repository-Aware:** Understand the actual codebase.
- **Evidence-Based:** Support important findings with real examples.
- **Uncensored:** Allow an expressive, irreverent and configurable personality.
- **Technically Accountable:** Never sacrifice accuracy for humour.
- **Opinionated:** Identify engineering decisions that do not fit the repository.
- **Explainable:** Show why a finding matters.
- **Adaptable:** Support repository rules, team conventions and approved exceptions.
- **Memorable:** Make feedback engaging enough that developers actually remember it.
- **Research-Driven:** Explore advanced techniques without presenting experiments as proven capabilities.

---

## 23. Long-Term Vision

Roast My Repo could become an AI engineering intelligence system that understands how a specific codebase works, remembers its conventions, observes architectural evolution and helps developers write code that actually belongs there.

It should be able to:
- Understand a repository.
- Explain its architecture.
- Identify existing patterns.
- Review new changes.
- Detect architectural violations.
- Find duplicated functionality.
- Understand historical decisions.
- Monitor architecture drift.
- Guide developers through unfamiliar codebases.
- Deliver feedback through configurable, genuinely uncensored personalities.

Advanced neural-network research may eventually add another dimension to how the system understands and controls its own behaviour.

> **The ultimate ambition:** A technically intelligent engineering reviewer with absolutely no obligation to spare your feelings about your code.

---

## 24. One-Line Definition

> **Roast My Repo is an uncensored, repository-aware AI engineering reviewer that learns how a codebase works, identifies when new code doesn't belong, and delivers evidence-backed engineering feedback through brutally honest, customizable personalities.**

---

## Project Information

- **Project:** Roast My Repo
- **Catalog Number:** 4
- **Category:** AI / Developer Tools
- **Status:** Concept

This folder documents the project vision and research direction. No implementation should be assumed unless verified in the actual repository.

[← Back to the master project list](../README.md)
