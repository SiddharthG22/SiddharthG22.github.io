---
layout: page
title: Evaluation Tooling for AI Agents
description: ada CX · Software Engineer Intern · Summer 2025. Evaluation pipelines, red-teaming tools, and API support for customer-facing AI agents.
importance: 4
category: Research & Engineering
---

**ada CX** · Software Engineer Intern · May – Aug. 2025 · Toronto, ON

Ada builds AI agents that handle customer service conversations. I worked on the engineering around those agents: how they're tested, observed, and connected to customers' systems. This was product and infrastructure work, not model training.

### What I built

- **Evaluation pipelines.** I shipped dataset-splitting and observability tooling in [LangSmith](https://www.langchain.com/langsmith), so teams could build cleaner evaluation sets and trace what an agent did on each test case.
- **Red-teaming and QA.** I hardened internal tools for probing agents with adversarial inputs, improving hallucination detection and making failing traces easier to reproduce.
- **API support.** I added support for URL-form-encoded web actions in Python and TypeScript, an older request format many customer systems still expect. It was used in 5+ client launches.
- **Testing and migration.** I wrote unit and end-to-end tests that raised coverage by about 30%, and migrated 250+ client configurations in MongoDB.
