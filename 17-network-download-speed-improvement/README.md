# Adaptive Multipath Networking

## From Resumable Parallel Downloads to Intelligent Network Aggregation

- **Catalog number:** 17  
- **Category:** Networking  
- **Status:** Research / Proposed Development  
- **Origin:** Network Download Speed Improvement  
- **Consolidated project:** Network Download Tool (Project #42)  

---

## 1. About the Project

Adaptive Multipath Networking is a proposed networking platform that begins with a practical network download client and evolves toward combining multiple heterogeneous network connections into one logical connectivity resource.

The initial product focuses on resumable parallel downloads, progress reporting, retries, throughput measurement and reliable file reconstruction.

The broader platform aims to use available Wi-Fi, cellular, Ethernet and tethered connections intelligently, distributing workloads across multiple paths according to their measured conditions.

The long-term objective is to improve useful throughput, reliability and connectivity resilience through adaptive scheduling and cloud-assisted networking.

### Core idea

> **Start with a reliable parallel download client, then evolve it into a platform that intelligently combines multiple network connections.**

---

## 2. The Problem

Most download tools depend on a single connection or provide limited control over how download work is distributed.

Users need a reliable way to:

- Download large files efficiently.
- Resume interrupted downloads.
- Track progress and throughput.
- Recover from failed or unstable connections.
- Use multiple available network interfaces.
- Understand whether parallel downloading actually improves performance.

At a broader networking level, available connections may differ significantly in bandwidth, latency, packet loss, stability, cost and availability.

Simply dividing work equally across connections is not sufficient. A useful system must measure network conditions, allocate work intelligently and recover when paths fail.

---

## 3. Consolidated Product Vision

The project has two connected product layers.

### A. Network Download Client

The initial user-facing capability:

- Resumable downloads
- Parallel download workers
- Download progress and status
- Download speed and throughput measurement
- Pause and resume
- Retry and failure recovery
- Integrity validation
- Download history
- Single-path fallback
- Network performance reporting

### B. Adaptive Multipath Networking

The broader platform:

- Network interface discovery
- Multiple network path management
- Adaptive workload scheduling
- Path health monitoring
- Failure recovery and redistribution
- Cloud relay and control plane
- Network observability
- Cost-aware networking
- Android integration
- Predictive scheduling research
- Future generalized multipath tunnel

The download client is the first practical application of the platform. The two layers should share a coherent architecture and development direction.

---

## 4. Initial MVP — Resumable Parallel Downloading

The first milestone focuses on reliable application-level downloads.

A large downloadable object can be divided into independent byte ranges when the origin supports HTTP Range requests.

Different workers retrieve portions of the object, and the client reconstructs the final file in the correct order.

### Proposed workflow

1. Accept a download URL.
2. Inspect the origin's download capabilities.
3. Determine whether byte-range retrieval is supported.
4. Retrieve file metadata where available.
5. Divide the object into independent work units.
6. Assign work to download workers.
7. Display real-time progress and throughput.
8. Retry incomplete or failed work units.
9. Support pause, resume and recovery.
10. Reassemble and validate the downloaded file.

If the origin does not support the required range behaviour, the client should fall back to a conventional single-path download.

Correctness is more important than speed. The system must not silently produce incomplete, duplicated or corrupted files.

---

## 5. Download Management and User Experience

The client should explore a clear download-management experience.

Potential capabilities include:

- Active downloads dashboard
- File name, size and destination
- Overall download progress
- Current download speed
- Average throughput
- Estimated remaining time
- Worker-level status
- Retry and failure indicators
- Pause and resume controls
- Completed and failed download history
- Integrity verification status

These are proposed product capabilities, not claims of existing implementation.

---

## 6. Multipath Management

The broader platform should discover and manage available network interfaces.

Potential network paths include:

- Wi-Fi
- Cellular
- Ethernet
- USB tethering
- Other supported network interfaces

Each path should be evaluated using:

- Recent throughput
- Round-trip time (RTT)
- Packet loss and retries
- Stability
- Availability
- Data usage cost
- Energy consumption

Network-bound workers should be able to use eligible paths without assuming that all connections have equal performance.

---

## 7. Adaptive Scheduling

The scheduler should decide how much work to allocate to each eligible network path.

The initial scheduler should use deterministic rules based on measured network conditions.

Potential inputs include:

- Recent throughput
- Latency
- Packet loss
- Queue depth
- Path stability
- Relay and network cost

Predictive scheduling and machine learning are later research extensions. They should only be introduced after a deterministic baseline exists and experiments show measurable improvement.

---

## 8. Failure Recovery

The system should handle interrupted downloads and network changes.

Potential behaviours:

- Detect a failed or degraded path.
- Stop assigning new work to it.
- Preserve completed work.
- Requeue incomplete work units.
- Redistribute work across remaining paths.
- Resume a path when it becomes healthy.
- Validate the final reconstructed file.

The path lifecycle should distinguish discovered, probing, active, degraded and failed states.

---

## 9. Cloud Relay and Control Plane

A cloud-assisted architecture may be required to support multipath operation across different network environments.

Potential responsibilities:

- Authenticated relay sessions
- Device and session registration
- Relay discovery and selection
- Relay health monitoring
- Centralized policies
- Session management
- Fleet telemetry
- Usage accounting

The initial deployment could use a single Linux relay. Regional relay infrastructure should only be introduced when justified by measured workloads.

---

## 10. Android and Mobile Integration

Android is an important target because mobile devices may have Wi-Fi, cellular and tethered connections.

Proposed technology direction:

- Kotlin
- Android ConnectivityManager
- Network-bound requests and workers
- Controlled multipath experiments
- Background download lifecycle management

Android VpnService and generalized TUN-based tunnelling belong to a later stage. They are not requirements for the initial download client.

---

## 11. Future Multipath Tunnel

The long-term direction includes a generalized user-space multipath tunnel that could extend multipath connectivity beyond downloads.

Potential areas of research:

- Packet framing
- Session identifiers
- Sequence numbers
- Path identifiers
- Integrity metadata
- Packet scheduling
- Reassembly
- Loss handling

This stage should only proceed after application-level multipath behaviour has demonstrated correctness, performance and resilience.

---

## 12. Observability and Performance Evaluation

The project must measure results rather than assume that parallel or multipath networking is always faster.

Important metrics:

- Download completion time
- Aggregate goodput
- Per-path throughput
- Path utilization
- RTT and packet loss
- Retry overhead
- Recovery time
- CPU and memory utilization
- Scheduler decisions
- Cost per successful relay GB

Experiments should compare:

- Single-path and parallel downloads
- Single-path and multipath downloads
- Static and adaptive scheduling
- Equal and unequal network speeds
- Stable and impaired network conditions
- Normal operation and mid-transfer failures
- Reactive and predictive scheduling

Tests should be repeatable and use controlled network impairment wherever possible.

---

## 13. Predictive Networking and Machine Learning

Machine learning may be explored to predict near-future throughput, latency or path degradation.

The proposed research sequence:

1. Collect timestamped network traces.
2. Establish deterministic statistical baselines.
3. Evaluate candidate predictive models.
4. Test on held-out traces.
5. Compare against reactive scheduling.
6. Retain predictive scheduling only if it produces measurable benefit.

No performance advantage should be claimed without reproducible evidence.

---

## 14. Security, Privacy and Reliability

The platform may handle network sessions, device identities, relay infrastructure and operational metadata.

Important principles:

- Authenticated device identity
- Secure transport using audited protocols
- Short-lived session authorization
- Replay protection
- Credential revocation
- Least-privilege access
- Relay quotas and admission control
- Rate limiting and abuse detection
- Data minimization
- Secure secret management
- Auditable usage accounting

Customer payloads should not be retained by default. Operational telemetry should have defined retention and access policies.

---

## 15. Usage Accounting and Financial Model

Managed relay traffic creates operating costs.

The proposed architecture should separate network telemetry from billable usage records.

Potential financial capabilities:

- Relay traffic measurement
- Usage events
- Immutable usage ledger
- Infrastructure cost allocation
- Subscription plans
- Usage-based overage
- Invoices and payments
- Cost per GB
- Budget limits and quotas

Any proposed subscription prices and financial projections remain illustrative until validated through provider quotations, measured infrastructure costs and customer research.

---

## 16. Technology Direction

| Area | Proposed Technology |
| :--- | :--- |
| **Android client** | Kotlin, ConnectivityManager |
| **Networking core** | Rust |
| **Prototype UI** | TypeScript / React |
| **Backend** | Rust / Go |
| **Database** | PostgreSQL |
| **Queue / Eventing** | Redis Streams or SQS |
| **Metrics** | Prometheus + Grafana |
| **Cloud** | AWS Lightsail initially; EC2 or container platform later |
| **Billing** | Internal ledger + Stripe or equivalent |
| **Future tunnel** | Android VpnService / TUN |

These are proposed engineering choices, not permanent commitments.

---

## 17. Development Roadmap

| Phase | Focus |
| :---: | :--- |
| **0** | Network laboratory and baseline tests |
| **1** | Resumable single-path download client |
| **2** | HTTP Range parallel download workers |
| **3** | Progress reporting, retries and integrity validation |
| **4** | Network telemetry and performance dashboard |
| **5** | Multipath interface management |
| **6** | Deterministic adaptive scheduling |
| **7** | Cloud relay and authenticated sessions |
| **8** | Android integration |
| **9** | Predictive scheduling experiments |
| **10** | TUN-based tunnel research |
| **11** | Security hardening and operational readiness |
| **12** | Commercial pilot and financial controls |

Each phase should have measurable exit criteria.

---

## 18. Key Engineering Risks

The project must account for:

- Origins that do not support HTTP Range retrieval.
- Incorrect or changing file metadata.
- Duplicate or missing byte ranges.
- Unequal network speeds and latency.
- Frequent mobile network changes.
- Cloud relay capacity limitations.
- Tunnel security vulnerabilities.
- Machine learning complexity without measurable benefit.
- Uncontrolled relay bandwidth expenditure.
- Incorrect usage metering and billing.
- Free-tier abuse.
- Excessive telemetry collection.

The system should prioritize correctness, observability, security and staged complexity.

---

## 19. Current Understanding

Adaptive Multipath Networking begins as a practical network download client supporting resumable parallel downloads, progress reporting, retries, throughput measurement and integrity validation.

It then evolves into a multipath networking platform capable of intelligently distributing workloads across multiple heterogeneous network connections.

The project should establish a reliable download baseline, measure it, introduce multipath capabilities and validate the results before progressing toward predictive scheduling or generalized packet transport.

> **One-line definition:**  
> Adaptive Multipath Networking is a networking platform that starts with reliable resumable parallel downloads and evolves into intelligent aggregation of multiple network connections through adaptive scheduling, resilience and cost-aware path management.

---

## Project Information

This folder documents the idea and its engineering direction. The detailed implementation plan, experiments, architecture, and validation strategy are maintained in the project's engineering documentation.

[← Back to the master project list](../README.md)
