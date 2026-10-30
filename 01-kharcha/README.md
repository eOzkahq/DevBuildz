# Kharcha

> Understand your money. Bring your financial life together.

- **Category:** AI / FinTech / Personal Finance
- **Status:** Concept / Exploration

---

## 1. About the Project

Kharcha is a personal finance project exploring how scattered financial information can be brought together to create a clearer understanding of an individual's financial life.

People interact with money through multiple bank accounts, UPI applications, credit cards, digital wallets, cash transactions and payment services. Each source contains only part of the picture.

Kharcha explores the possibility of turning these disconnected financial records into a unified, understandable and useful personal financial experience.

The original idea was a local-first personal finance application for the Indian ecosystem, with transaction SMS detection as an important starting point.

As research progressed, the concept expanded to include bank statement processing, transaction normalization, categorization and broader financial intelligence.

The ambition is to explore more than expense tracking: helping individuals understand their income, spending, financial habits and money movement.

---

## 2. The Problem and Vision

Personal financial information is fragmented across different platforms and records.

This creates several challenges:
- No consolidated view of financial activity.
- Manual effort required to track expenses.
- Different transaction formats across banks and services.
- Difficulty identifying merchants and categorizing transactions.
- Limited visibility into recurring payments and subscriptions.
- Difficulty understanding long-term spending patterns.
- Transfers, refunds and actual expenses can be confused.

### Vision

Explore a unified personal financial platform that can collect, interpret, organize and analyze financial activity from different sources.

Potential objectives include:
- Bring financial records together.
- Reduce manual transaction entry.
- Convert raw financial information into structured records.
- Make transaction categorization more understandable.
- Provide meaningful spending and income analysis.
- Help users recognize recurring financial activity.
- Explore personalized financial insights.
- Keep privacy and user control central to the product's direction.

---

## 3. Original Concept and Development Thinking

### The SMS-first idea

The original concept focused on transaction messages received from banks and payment services.

These messages can contain information about:
- Money received and spent.
- UPI transactions.
- ATM withdrawals.
- Card payments.
- Bank transfers.
- Refunds.
- EMI payments.
- Bank charges.

The idea was to identify relevant messages, extract transaction information and organize it without requiring users to manually record every transaction.

Local-first processing and user control over financial information were important parts of this original thinking.

### Exploring bank statement processing

Research into the reference project introduced another interesting direction: extracting transactions from uploaded bank and credit card statements.

**Reference repository:**  
https://github.com/adi-g15/kharcha

Some useful concepts identified during this exploration:

- **Statement parsing:** Different financial institutions provide transaction information in different formats. Separate parsing approaches can help extract the information.
- **Intermediate Representation (IR):** A common transaction structure can provide a consistent format for information extracted from different sources.
- **Categorization:** Structured transactions can be classified into meaningful categories.
- **Reporting:** Normalized transaction information can support financial summaries and analysis.

These are research findings and inspiration, not decisions to copy the reference project's architecture.

### A broader possibility

SMS ingestion and statement uploads could potentially become complementary ways of collecting financial information.

Other possibilities include manual entries, credit card data and additional financial sources.

How these sources should work together remains an open area of exploration.

---

## 4. How Kharcha Could Work

One conceptual flow is:

```text
Financial Sources → Data Extraction → Transaction Normalization → Classification → Categorization → Financial Records → Analysis → Insights
```

### Possible stages:
- **Collection:** Obtain financial information from available sources.
- **Extraction:** Identify transaction details such as amount, date, merchant, description and account reference.
- **Normalization:** Convert different source formats into a common transaction representation.
- **Classification:** Identify whether a transaction represents income, expense, transfer, withdrawal, refund or another type.
- **Categorization:** Organize transactions into meaningful financial categories.
- **Review:** Allow users to correct uncertain or incorrectly identified information.
- **Analysis:** Generate spending summaries, cash-flow information and financial patterns.

This is a conceptual model, not a finalized technical workflow.

---

## 5. Features and Possibilities

The following are areas worth exploring as the project develops.

### Financial Data Collection
- Bank statement uploads.
- Credit card statement uploads.
- Transaction SMS detection.
- UPI-related information.
- Manual transaction entry.
- Other financial data sources.

### Transaction Intelligence
- Transaction extraction and normalization.
- Common transaction representation.
- Merchant identification and normalization.
- Expense and income classification.
- Transfer and refund identification.
- Duplicate transaction handling.
- User corrections and classification improvements.

### Personal Finance Management
- Income and expense summaries.
- Category-wise spending.
- Account-wise activity.
- Monthly and yearly reports.
- Recurring expense identification.
- Subscription tracking.
- Budgeting possibilities.
- Cash-flow analysis.

### Financial Intelligence
- Spending pattern analysis.
- Unusual transaction identification.
- Month-over-month comparisons.
- Personalized financial summaries.
- AI-assisted financial insights.
- Natural-language questions about financial activity.

These capabilities are exploratory. Their priority, scope and implementation have not been decided.

---

## 6. Privacy and Product Philosophy

The original Kharcha concept emphasized local-first financial information handling.

Privacy and user control should remain important considerations as the product evolves.

Areas worth investigating include:
- Local storage and processing.
- Minimal collection of financial information.
- User-controlled data export.
- Encrypted backups.
- Optional synchronization.
- Transparent handling of financial information.

### Product Principles
- **Understandable:** Financial information should be easy to interpret.
- **Accurate:** Users should be able to review and correct transaction information.
- **Organized:** Different financial sources should contribute to a consistent view.
- **Flexible:** The project should remain open to different data sources and approaches.
- **India-aware:** Consider the Indian banking, UPI and payment ecosystem.

The actual privacy model and implementation remain undecided.

---

## 7. Future Exploration and Open Questions

### Product Direction
- Should Kharcha remain focused on expense management or explore broader personal financial intelligence?
- What should distinguish it from existing expense trackers?
- How far should the product extend beyond transaction tracking?

### Financial Data
- How should SMS ingestion and statement uploads work together?
- Which other sources could be useful?
- How should multiple bank accounts and credit cards be represented?
- How should transfers, refunds and reversals be handled?

### Intelligence
- What should the common transaction representation contain?
- How should merchant recognition work?
- What combination of predefined rules, machine learning and AI might be useful?
- How should the system learn from user corrections?

### Future Capabilities
- Should budgeting and financial planning be explored?
- Could the platform provide personalized financial assistance?
- What other financial insights could be useful?

### Technical and Product Decisions
- Which platforms should be considered?
- Which technology stack would be appropriate?
- What storage and processing approach should be explored?
- What would constitute a useful initial version?

### Expansion Opportunities

| Area | Possibility |
| :--- | :--- |
| Multiple Banks | Different bank statement formats |
| Credit Cards | Spending and bill analysis |
| SMS Integration | Automatic transaction identification |
| UPI | Better transaction recognition |
| Merchant Intelligence | Merchant identification and normalization |
| Smart Categorization | Rules-based and AI-assisted classification |
| Recurring Payments | Subscriptions and regular expenses |
| Budgeting | Category-wise financial planning |
| Cash Flow | Income and expense movement |
| Analytics | Financial trends and comparisons |
| Anomaly Detection | Unusual spending activity |
| AI Assistant | Natural-language financial queries |
| Data Portability | Export and backup |
| Privacy | Local-first and user-controlled data handling |

All these areas remain opportunities for exploration, not approved requirements.

---

## 8. Current Understanding

Kharcha is currently a concept under exploration.

It originated as a local-first personal finance application focused on understanding transactions through bank and payment messages.

Research introduced additional ideas around bank statement parsing, common transaction representation, categorization and reporting.

The project is now being explored as a potentially broader personal financial intelligence platform.

Its final direction, supported data sources, features, platform, architecture, technology stack and implementation priorities remain open.

This README records the current thinking, not a finalized product specification.

No functionality should be considered implemented merely because it appears in this document.

The document should evolve as research, discussions, experiments and development progress.

---

## Reference

- [Kharcha by adi-g15](https://github.com/adi-g15/kharcha)

---

*Kharcha — A developing exploration into making personal financial information more understandable, organized and useful.*

[← Back to the master project list](../README.md)
