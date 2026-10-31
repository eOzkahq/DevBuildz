# AMR-SHIELD

### AMR Detection, Surveillance & Veterinary Clinical Decision-Support Platform for Livestock

**Project 44 | DevBuildz**

## 1. About the Project

AMR-SHIELD is a technology-development initiative focused on antimicrobial resistance (AMR) detection, surveillance, veterinary clinical decision support and intervention in livestock.

The platform connects early risk signals, validated laboratory and antimicrobial susceptibility evidence, veterinary interpretation, digital treatment records and sector-specific intervention workflows.

The dairy and milk-procurement sector is the initial pilot environment. The underlying platform is designed to support expansion into additional livestock sectors.

## 2. The Problem

Antimicrobial use and treatment decisions in livestock can occur outside formal veterinary workflows. Treatment records may be incomplete or maintained on paper, while laboratory resistance and residue evidence may arrive after treatment or milk collection has already occurred.

Withdrawal-period compliance and traceability are additional challenges, particularly where farmers face financial losses from discarding milk during withdrawal periods.

AMR-SHIELD aims to connect animal health, veterinary stewardship, laboratory evidence and food-chain controls through a shared, auditable platform.

## 3. Core Platform Architecture

AMR-SHIELD is organized around three connected layers.

### A. AMR Detection & Surveillance

A sector-neutral surveillance engine that correlates:

- Edge-derived behavioural and operational risk signals.
- Animal identity and clinical history.
- Antimicrobial-use records.
- Laboratory, culture and antimicrobial susceptibility testing (AST) evidence.
- Traceable surveillance events with source, timestamp and confidence information.

Edge AI provides early-warning signals. It does not independently diagnose antimicrobial resistance.

### B. Veterinary Clinical Decision Support

A veterinary-focused clinical workflow that enables:

- Review of surveillance alerts and supporting evidence.
- Registered veterinary practitioner oversight.
- Digital antimicrobial treatment and stewardship records.
- Withdrawal-period recording and tracking.
- Follow-up and auditable treatment history.
- Traceability of decisions, overrides and responsible users.

Veterinary practitioners remain the clinical decision authority.

### C. Sector Integration & Intervention

A sector-integration layer that connects the shared AMR record to operational workflows.

The initial dairy-sector integration explores:

- Milk collection-point withdrawal verification.
- GREEN / ORANGE / RED compliance states.
- Residue-screening workflows.
- Collection-point decisions.
- Cooperative incentive and premium workflows.

Dairy is the initial implementation vertical, not the boundary of the platform.

## 4. Initial Dairy-Sector Pilot

The initial pilot targets:

- At least 2 village dairy cooperative societies.
- 50+ smallholder dairy farms.
- 250+ cattle.
- At least 10 registered veterinary practitioners.

The exact pilot geography is to be finalized with partner dairy cooperatives.

### Proposed Workflow

1. Register farms and animals.
2. Collect relevant behavioural, operational and clinical information.
3. Generate potential risk and surveillance events.
4. Correlate available evidence, including validated laboratory results.
5. Route relevant cases for veterinary review.
6. Record treatment and antimicrobial-use decisions.
7. Maintain digital withdrawal records.
8. Verify withdrawal compliance at milk collection points.
9. Connect applicable residue-screening and cooperative workflows.

## 5. Technology Direction

The proposal identifies the following technology direction:

| Area | Proposed Technology |
|---|---|
| Edge computing | Raspberry Pi 5 |
| AI acceleration | Coral / Hailo accelerators |
| Mobile applications | Kotlin / Jetpack Compose |
| Backend | Rust / Go |
| Database | PostgreSQL / TimescaleDB |
| Dairy terminal integration | RS-232 / MQTT |
| Edge deployment | Solar + LiFePO4 backup |
| Field enclosure | IP67 |

The technology stack represents the proposed engineering direction and may be refined during implementation.

## 6. Implementation Roadmap

The proposed project duration is 24 months across five phases.

| Phase | Timeline | Focus |
|---|---|---|
| Phase I | Months 1–2 | AMR evidence model and governance foundation |
| Phase II | Months 3–5 | AMR Detection & Surveillance MVP |
| Phase III | Months 6–8 | Veterinary CDSS and field validation |
| Phase IV | Months 9–12 | Initial dairy-sector integration |
| Phase V | Months 13–24 | Multi-sector expansion |

## 7. Validation and Performance Objectives

The proposal identifies the following pilot targets and validation objectives:

- At least 10 registered veterinary practitioners actively using the CDSS.
- At least 50 farms and 250 cattle registered across at least 2 cooperatives.
- Edge AI sensitivity, specificity and 36–48-hour lead-time evaluated against veterinarian-labelled ground truth.
- A proposed false-positive target below 5% for residue-screening sampling, subject to statistical validation.
- 100% of high-risk alerts and antimicrobial prescriptions retained under veterinary review.
- Full audit-trail coverage of state transitions and overrides.

These are proposed targets, not established results or guaranteed performance.

## 8. Governance, Security and Evidence Integrity

The platform is intended to maintain:

- Traceable evidence provenance.
- Veterinary credential and clinical governance controls.
- Auditable treatment and withdrawal records.
- Time-stamped state transitions and overrides.
- Security and access controls.
- Laboratory and clinical validation workflows.
- Data-protection and policy-alignment documentation.

No individual behavioural signal should be treated as proof of antimicrobial resistance.

## 9. Expected Outcomes

The proposed outcomes include:

- A functional AMR Detection & Surveillance Engine.
- A Veterinary Clinical Decision Support and Digital Treatment Record system.
- Validated laboratory/AST evidence ingestion.
- A dairy-sector withdrawal-compliance verification adapter.
- A field-tested Edge AI early-warning module.
- Improved traceability of antimicrobial treatment and withdrawal records.
- A foundation for One Health-aligned livestock AMR surveillance and multi-sector expansion.

## 10. Budget and Sustainability

The proposal identifies a **₹20 lakh pilot development and validation budget** covering Phases I–IV.

The proposed budget includes:

- Edge AI prototype hardware: ₹4 lakh.
- Project staff: ₹6 lakh.
- Technical and validation contingency: ₹2 lakh.
- Travel, installation, training and field support: ₹2 lakh.
- Laboratory validation, AI dataset/model validation and cloud/security/QA: ₹6 lakh.

Phase V is excluded from this pilot budget. The proposed sustainability direction is a hybrid recurring and non-recurring commercial model, with shared platform costs across deployment sites and sectors.

## 11. Stakeholders and Responsibilities

The project involves:

- Principal Investigator and program leadership.
- Veterinary clinical lead and registered practitioners.
- Technical and engineering team.
- Dairy cooperatives and Village Milk Collection Centre operators.
- Clinical microbiology and laboratory/AST partners.
- Farmers and supervised field personnel.
- Relevant animal-health, food-safety and public-health stakeholders.

## 12. Current Project Understanding

AMR-SHIELD is a proposed technology-development and field-pilot initiative.

Its central objective is to connect AMR surveillance evidence, veterinary stewardship and sector-level intervention through a traceable platform.

The initial application is dairy and milk procurement, with a longer-term direction towards multi-sector livestock AMR surveillance.

This README documents the project vision and proposal. It does not claim that the proposed platform, integrations, pilots or performance targets have already been implemented or achieved.

---

[← Back to the master project list](../README.md)
