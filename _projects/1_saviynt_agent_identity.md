---
layout: page
title: Identity and Access for AI Agents
description: Saviynt · Software Engineer Intern · Summer 2026. Workload identity, mTLS, and token lifecycle for an AI agent security SDK.
importance: 1
category: Research & Engineering
---

**Saviynt** · Software Engineer Intern · May – Aug. 2026 · Los Angeles, CA

### The problem

When an AI agent calls a tool or an enterprise API, the system on the other end has to answer three questions: who is this, how do I know, and what is it allowed to do right now? For people, we answer those with logins and roles. Agents and other workloads have no password to type, they run unattended, and their access needs can change from one task to the next.

### What I worked on

I worked on the identity and access side of an SDK for securing AI agents. The flow has three parts:

1. **Provisioning an identity.** The agent receives a verifiable workload identity rather than a shared secret. I used [SPIFFE/SPIRE](https://spiffe.io/), an open standard for issuing identities to software, backed by X.509 certificates.
2. **Authenticating.** The agent proves that identity over mutual TLS (mTLS), where both sides of a connection present certificates.
3. **Issuing tokens.** Once authenticated, the agent receives short-lived tokens that grant access to specific resources.

I designed the token lifecycle and certificate rotation so an agent re-authenticates automatically before its credentials expire, without stale credentials lingering or rotations racing each other. I also defined service boundaries, authentication, and failure handling for a runtime authorization integration, along with its production readiness review (PRR).

I was named a co-inventor on a filed patent application for technology developed as part of Saviynt's AI security platform.

<p class="text-muted small">Details are limited to public standards and my own role; implementation specifics are confidential.</p>
