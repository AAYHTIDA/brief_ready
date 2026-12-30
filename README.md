# BriefReady

**From vague requests to clear project briefs.**

Freelancers and small teams often receive project requests like _"build us a modern website ASAP"_ — with no deadline, no page list, no budget. BriefReady takes that raw message and breaks it down into confirmed requirements, flags what's missing, and generates a structured brief you can actually work from.

No AI APIs. No backend. Everything runs in the browser.

---

## What it does

Paste a client request. Click Analyze. You get:

- **Confirmed requirements** — things explicitly stated, with the exact quote from the original message as evidence
- **Unclear items** — things mentioned but too vague to act on (e.g. "ASAP" with no date)
- **Missing information** — standard project info that wasn't mentioned at all
- **Readiness score** — a 0–100% score showing how well-defined the project is
- **Draft brief** — a structured document built only from confirmed facts
- **Deliverables checklist** — what's in scope, what's pending, what's blocked
- **Clarification questions** — grouped by category, with hints, answerable inline
- **Clarification loop** — answer the questions, hit Regenerate, the brief updates

Briefs can be saved locally, exported as Markdown, plain text, or JSON.

---

## How it works

The analysis engine is entirely rule-based — regex patterns, keyword matching, string position checks. No LLM, no paid API, no server.

The core rule: **nothing gets marked as confirmed unless there's a verbatim quote from the original text to back it up.** Ambiguous or missing details are always flagged, never assumed.

---

## Tech stack

- React 18 + TypeScript (strict mode)
- Vite
- Tailwind CSS
- Zustand
- Vitest

---

## Running locally

```bash
npm install
npm run dev
```

Tests:

```bash
npm test
```

Build:

```bash
npm run build
```

---

## Project structure

```
src/
├── components/         UI components
├── features/           Business logic (extraction, validation, gap analysis, brief generation, etc.)
├── pages/              Dashboard, Saved Briefs, About
└── tests/              Unit tests
```

---

## Team

Adithyaa S Kumar & Aswin Sureshkumar — Team Axiom
