# Kharcha

> A personal finance project exploring how scattered financial activity can become a clear, understandable picture of an individual's money.

**Project Number:** 01  
**Category:** AI / FinTech / Personal Finance  
**Status:** Concept / Exploration

---

## 1. Project Overview

Kharcha is a personal finance project intended to explore how individuals can better understand, organize and analyze their financial activity.

For many people, financial information is distributed across multiple places: bank statements, transaction SMS messages, UPI notifications, credit card statements, wallets, payment applications and personal records.

Although these sources contain useful information, bringing them together into a meaningful picture of income, expenses, spending patterns and financial habits is not always straightforward.

Kharcha explores the possibility of creating a unified personal finance experience that can collect, interpret, organize and present this information in a way that is useful to the individual.

The broader idea is not simply to record expenses, but to help people understand where their money comes from, where it goes and how their financial behaviour changes over time.

## 2. The Original Idea

The initial concept behind Kharcha was a local-first personal finance application, particularly focused on the Indian financial ecosystem.

The original thinking was based on a simple observation:

A significant amount of financial activity is already communicated through transaction messages sent by banks and payment services.

These messages may contain information about:
- Money received.
- Money spent.
- UPI transactions.
- ATM withdrawals.
- Card payments.
- Bank transfers.
- Refunds.
- EMI payments.
- Bank charges and fees.

Instead of requiring users to manually enter every transaction, Kharcha could potentially identify relevant financial messages, extract transaction information and organize it into a personal financial record.

The original concept also emphasized privacy and keeping personal financial information under the user's control.

This remains an important part of the project's history, even as other possible data sources and approaches are explored.

## 3. Problem Statement

Personal financial information is often fragmented.

An individual may use:
- Multiple bank accounts.
- Debit and credit cards.
- UPI applications.
- Digital wallets.
- Cash transactions.
- Online shopping platforms.
- Subscription services.
- Different payment methods for bills and recurring expenses.

This creates several challenges:

1. **Fragmented information:** Transactions are spread across different platforms and records.
2. **Manual tracking:** Maintaining an accurate expense record can require continuous manual effort.
3. **Limited visibility:** Users may not have a consolidated view of their spending.
4. **Transaction identification:** Bank descriptions and transaction messages can be difficult to understand.
5. **Categorization:** Identifying the actual purpose of a transaction is not always straightforward.
6. **Recurring expenses:** Regular payments and subscriptions can be difficult to track consistently.
7. **Financial patterns:** Understanding spending behaviour over longer periods requires organized historical information.

Kharcha explores ways to address these challenges through a more unified and understandable financial record.

## 4. Vision and Objectives

The broader vision is to explore a personal financial intelligence platform that helps individuals understand their financial activity.

Potential objectives include:

- Bring financial transactions from different sources into one place.
- Reduce dependence on manual transaction entry.
- Convert raw financial records into understandable transaction information.
- Organize transactions into meaningful categories.
- Present income, expenses and financial trends.
- Identify recurring payments and spending patterns.
- Allow users to review and correct transaction information.
- Explore privacy-conscious approaches to personal financial data.
- Make financial information easier to understand and act upon.

These objectives describe the direction being explored, not a finalized product specification.

## 5. Proposed Functionality

The following areas have emerged from the original concept and subsequent exploration.

### 5.1 Transaction Collection

Explore different ways of bringing financial activity into Kharcha:

- Bank statement uploads.
- Credit card statement uploads.
- Transaction SMS detection.
- UPI-related transaction information.
- Manual transaction entry.
- Other financial data sources that may become relevant.

The appropriate sources and collection methods remain open for further consideration.

### 5.2 Transaction Extraction

Convert raw financial information into structured transaction records.

Possible information to identify includes:

- Transaction amount.
- Transaction date and time.
- Merchant or recipient.
- Transaction description.
- Transaction type.
- Account or card reference.
- Transaction reference number.
- Available balance, where provided.

Different banks and financial services may use different formats. The project should explore how these differences can be handled consistently.

### 5.3 Transaction Classification

Explore a common way to identify and represent financial transactions.

Possible transaction types include:

- Expense.
- Income.
- Bank transfer.
- ATM withdrawal.
- Refund.
- EMI payment.
- Subscription.
- Bank fee or charge.

An important consideration is distinguishing actual spending from movements of money between accounts.

### 5.4 Expense Categorization

Organize transactions into understandable categories.

Possible categories include:

- Food and Dining.
- Shopping.
- Transportation.
- Housing.
- Utilities and Bills.
- Healthcare.
- Entertainment.
- Education.
- Travel.
- Personal Care.
- Financial Payments.
- Other Expenses.

Subcategories and custom categories may also be explored.

### 5.5 Merchant Identification

Explore ways to recognize and standardize merchant names.

For example, the same merchant may appear under different transaction descriptions depending on the payment provider, bank or transaction channel.

Merchant normalization could make transaction searches, category assignment and spending analysis more consistent.

### 5.6 Financial Dashboard

A consolidated financial dashboard could eventually provide:

- Total income.
- Total expenses.
- Monthly spending.
- Category-wise spending.
- Account-wise activity.
- Transaction history.
- Income versus expense comparison.
- Spending trends.
- Cash-flow summaries.

### 5.7 User Review and Corrections

Automated extraction and categorization may not always be accurate.

Kharcha could allow users to:

- Correct transaction details.
- Change transaction categories.
- Identify unknown merchants.
- Mark transfers between their own accounts.
- Add missing information.
- Review uncertain classifications.

User corrections could also become useful input for improving future classification.

### 5.8 Financial Insights

Potential analytical capabilities include:

- Recurring expense identification.
- Subscription tracking.
- Unusual transaction detection.
- Spending pattern analysis.
- Month-over-month comparisons.
- Budget tracking.
- Cash-flow analysis.
- Personalized financial summaries.

AI-assisted insights and natural-language financial queries are also possible areas of exploration.

None of these capabilities should be considered implemented or finalized at this stage.

## 6. Conceptual Workflow

One possible conceptual flow for Kharcha is:

**Financial Sources → Data Extraction → Common Transaction Representation → Classification → Categorization → Transaction Storage → Financial Analysis → User Insights**

The project has also explored the following more detailed flow:

1. Obtain financial information from a supported source.
2. Identify the relevant transaction records.
3. Extract transaction details.
4. Convert the extracted information into a consistent representation.
5. Identify transaction type and category.
6. Store and organize the transaction.
7. Allow the user to review or correct information.
8. Generate summaries, reports and insights.

This is a conceptual model for discussion. The actual workflow and technical implementation remain open.

## 7. Reference and Inspiration

### Reference Project: Kharcha by adi-g15

Repository: https://github.com/adi-g15/kharcha

This project was identified as an important reference while exploring the development of our own version of Kharcha.

One particularly useful area of inspiration is its approach to financial statement processing.

The exploration highlighted several concepts worth considering:

**Bank Statement Parsing**

Different financial institutions may provide statements in different formats. Individual parsers can be explored to extract transaction information from these formats.

**Intermediate Representation (IR)**

A common transaction representation can act as a bridge between different financial data sources and the rest of the application.

Instead of building every downstream feature around a particular bank's format, extracted information could be converted into a consistent transaction structure.

**Categorization**

Once transactions have a common representation, they can be classified and organized into meaningful categories.

**Reporting and Analysis**

Structured transaction information can support expense analysis, summaries and financial reporting.

These concepts are useful research inputs for our project. They do not mean that Kharcha has adopted the reference project's architecture or implementation.

The intention is to understand what can be learned from existing work and explore how those ideas could contribute to our own direction.

## 8. Development Thinking

Several important areas have emerged during the initial exploration.

### 8.1 Multiple Financial Data Sources

Kharcha originally focused on transaction SMS messages.

The exploration of statement-processing projects introduced another possibility: collecting information from uploaded bank and credit card statements.

These approaches may complement one another, but their relationship and priority have not yet been decided.

### 8.2 Common Transaction Representation

A common transaction structure could help bring information from different sources into one consistent system.

This is an important concept to investigate further, particularly if the project eventually supports multiple financial institutions and transaction formats.

### 8.3 Automated and Explainable Categorization

Transaction categorization could involve a combination of predefined rules, merchant recognition, user corrections and potentially AI-assisted classification.

The appropriate balance between these approaches remains open.

### 8.4 Privacy and User Control

The original concept emphasized local-first financial data handling.

Possible areas to explore include local storage, local processing, controlled exports, encrypted backups and optional synchronization.

The actual privacy and data-management approach needs further research.

### 8.5 Financial Intelligence Beyond Expense Tracking

Kharcha could eventually move beyond basic expense recording.

There may be opportunities to explore financial behaviour, recurring obligations, cash flow, spending trends and personalized financial understanding.

This broader direction should remain open as the project develops.

## 9. Expansion Opportunities

The following areas represent possible future exploration. They are not commitments or approved development requirements.

| Area | Potential exploration |
|---|---|
| Multiple Banks | Support for different bank statement formats |
| Credit Cards | Credit card transaction tracking and bill analysis |
| SMS Integration | Automatic transaction detection from financial messages |
| UPI | Better identification of UPI transactions |
| Merchant Intelligence | Merchant identification and normalization |
| Smart Categorization | Rules-based and AI-assisted classification |
| Recurring Payments | Detection of subscriptions and regular expenses |
| Budgeting | Category-wise and monthly budgets |
| Cash Flow | Income, expenses and balance movement analysis |
| Financial Reports | Monthly, quarterly and yearly summaries |
| Multiple Accounts | Consolidated view across financial accounts |
| Transfer Intelligence | Recognition of transfers between owned accounts |
| Anomaly Detection | Identification of unusual spending activity |
| Financial Assistant | Natural-language questions about personal finances |
| Data Portability | Export and backup of personal financial information |
| Privacy | Local-first processing and user-controlled data management |

Additional opportunities may emerge through research and experimentation.

## 10. Product Principles Under Exploration

The original concept introduced several principles that may continue to influence the project:

- **Understandable:** Financial records should be easy to interpret.
- **Automated:** Reduce unnecessary manual transaction entry.
- **Accurate:** Allow users to verify and correct transaction information.
- **Organized:** Bring fragmented financial information into a consistent view.
- **Private:** Give users control over their financial information.
- **Flexible:** Explore different sources and approaches without unnecessary restrictions.
- **India-aware:** Consider the Indian banking, UPI and payment ecosystem.

These principles represent the current thinking and may evolve.

## 11. Open Questions

Several decisions are intentionally left open for future discussion.

### Product Direction
- Should Kharcha primarily focus on expense management or broader personal financial intelligence?
- How far should the product extend beyond transaction tracking?

### Data Sources
- Which financial data sources should be explored first?
- How should SMS-based transactions and statement-based transactions work together?
- What other sources could be useful?

### Transaction Processing
- What should the common transaction representation contain?
- How should transfers, refunds, reversals and duplicate transactions be handled?
- How should uncertain transaction descriptions be interpreted?

### Categorization and Intelligence
- How should categories and subcategories be organized?
- What role should rules, machine learning and AI play?
- How should the system learn from user corrections?

### Platform and Technology
- Which platform or platforms should be considered?
- Which technology stack would be appropriate?
- What storage and processing approaches should be explored?

### Privacy and Data Management
- How should local-first functionality be approached?
- Should optional cloud backup or synchronization be considered?
- How should financial information be protected and exported?

### Product Scope
- What should the initial usable version contain?
- Which features should remain optional or future possibilities?
- What should Kharcha deliberately avoid becoming?

These questions should be revisited as the project gains clarity. This README does not attempt to settle them.

## 12. Current Understanding

At this stage, Kharcha is a concept under exploration.

The original idea is a local-first personal finance application that uses financial transaction information, particularly SMS messages, to help users understand their spending.

Further research has introduced bank statement parsing, a common transaction representation, categorization and reporting as additional areas of inspiration.

The project is now being considered more broadly as a possible unified personal finance platform.

The exact product direction, supported data sources, platform, architecture, technology choices, feature priorities and implementation approach remain undecided.

**No functionality should be considered implemented merely because it appears in this document.**

This README records the project's thinking so far. It should evolve as research, discussions, experiments and development progress.

---

## 13. Project References

- Reference repository: https://github.com/adi-g15/kharcha
- Existing Kharcha project documentation: This repository's project folder and previous README.
- Additional research and references: To be added as the project exploration continues.

---

*Kharcha is a developing project idea. This document is intended to preserve its identity, background, explored concepts, possibilities and open questions so that development can be resumed with context at any time.*

[← Back to the master project list](../README.md)
