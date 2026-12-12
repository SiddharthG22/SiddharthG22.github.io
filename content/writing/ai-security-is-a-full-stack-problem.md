---
title: "AI security is a full-stack problem"
date: 2026-12-11
description: From poisoned training data to agents with too many permissions, the attack surface of an AI system runs through every layer. A map of it, and where I think the hard problems are.
categories: security
---

When people say "AI security," they usually mean one thing: jailbreaking a chatbot into saying something it shouldn't. That's real, but it's one layer of a much taller stack. An AI system is a model, plus the data it was trained on, plus the infrastructure that serves it, plus the identities and permissions it acts with, plus the runtime that lets it call tools, plus the application wrapped around all of it. Each layer can fail, and a failure at one layer often only matters because of a weakness at another.

I've worked at two of these layers: evaluation and red-teaming tooling for customer-facing AI agents at [ada](/projects/ada-agent-evaluation/), and identity and access for AI agents at [Saviynt](/projects/agent-identity/). This post is my attempt to map the rest, from the bottom up.

### 1. Infrastructure

AI systems inherit every classic infrastructure problem: network exposure, weak isolation between tenants, leaked secrets, unpatched dependencies. They also add new kinds of supply chain.

A trained model is an artifact you download and load, and loading it can run code. Many models are distributed as Python pickle files, a format that can execute arbitrary code when it's deserialized. JFrog's security team scanned Hugging Face and [found models whose loading leads to code execution](https://jfrog.com/blog/data-scientists-targeted-by-malicious-hugging-face-ml-models-with-silent-backdoor/), about a hundred of them potentially malicious. A [large-scale study](https://arxiv.org/abs/2410.04490) found that most model files on the platform still used unsafe serialization, and that only 38% of them were flagged by its scanner. Safer formats like safetensors exist, but adoption is a migration problem, not a research problem.

The lesson is old: **treat a model file like a binary from the internet.** Verify where it came from, load it in a sandbox, and prefer formats that can't execute code.

The infrastructure layer is also where cryptography lives, and AI is starting to affect that too. In December 2026 the NSA told operators of national security systems to [accelerate their move to post-quantum cryptography](https://thehackernews.com/2026/12/nsa-urges-immediate-post-quantum.html), citing cryptography discoveries that AI companies had disclosed privately.

### 2. Data

A model is a compressed summary of its training data, so whoever controls the data has some control over the model.

**Poisoning** is the direct version of this. Carlini and colleagues showed that [poisoning web-scale training datasets is practical](https://arxiv.org/abs/2302.10149): many datasets are distributed as lists of URLs rather than as fixed snapshots, so an attacker can buy an expired domain that a dataset points to and serve different content from what the curators saw. A second attack times edits to crowd-sourced sites like Wikipedia to land just before a snapshot is taken. They estimated they could have poisoned 10 popular datasets this way.

**Leakage** is the reverse direction. Models can memorize and regurgitate training examples, and [Carlini et al. (2021)](https://arxiv.org/abs/2012.07805) extracted verbatim training data, including personal information, from GPT-2 by querying it. Retrieval-augmented systems add another data store to protect: the vector database. OWASP gives it its own entry, *Vector and Embedding Weaknesses*, in its [Top 10 for LLM Applications](https://genai.owasp.org/llm-top-10/).

### 3. The model itself

This is the layer that gets the most research attention, and NIST's [adversarial machine learning taxonomy](https://csrc.nist.gov/pubs/ai/100/2/e2025/final) is a good map of it. It sorts attacks by the stage of the ML life cycle they target and by what the attacker wants, and it covers both traditional predictive models and generative ones.

Two classes matter most for language models:

- **Evasion and jailbreaks:** inputs crafted to make the model do something its training was meant to prevent.
- **Extraction:** recovering a model's weights, behavior, or hidden instructions by querying it. OWASP lists *System Prompt Leakage* as its own risk.

What makes this layer different from the others is that the defenses are statistical. You can make a model more robust, but you can't prove it will never follow a malicious instruction, because it has no hard boundary between instructions and data. To me, this is the most important fact in AI security. Every layer above the model has to assume the model can be talked into anything.

### 4. Identity and access

If the model can be manipulated, the next question is what a manipulated model can *reach*. That's an identity and access problem, and it's the layer I worked on at Saviynt.

An AI agent is a new kind of principal. It isn't a person, so it can't type a password or approve a login prompt. It isn't a traditional service either, because what it does is decided at runtime by a model reading untrusted input. And it often acts *on behalf of* a person, which raises the question of whose permissions apply.

The tools for this come from workload identity, not from AI:

- **Verifiable identities for software.** Standards like [SPIFFE](https://spiffe.io/docs/latest/spiffe-about/overview/) issue short-lived X.509 identities to workloads, which they prove over mutual TLS.
- **Short-lived, narrowly scoped credentials.** If an agent's token is stolen or misused, its blast radius is limited by its scope and lifetime. Revocation is hard to make reliable across many systems, so short lifetimes are often the most dependable control.
- **Delegation that stays visible.** OAuth's [token exchange](https://www.rfc-editor.org/rfc/rfc8693) lets a service act for a user while keeping both identities in the token, so a downstream system can tell "agent acting for Alice" apart from "Alice."

The principle is least privilege, applied more strictly than usual. A human with broad access mostly doesn't misuse it. An agent with broad access will use whatever a prompt injection tells it to.

### 5. Runtime and agents

Once a model can call tools, prompt injection stops being an embarrassing output and becomes an action. OWASP calls this **Excessive Agency** and traces it to three causes: an agent having more functionality, more permissions, or more autonomy than its task needs. In OWASP's 2026 update, [practitioners moved it from sixth to third place](https://www.infosecurity-magazine.com/news/prompt-injection-llm-risk/).

Tools themselves are a new attack surface. In April 2025, Invariant Labs described [tool poisoning attacks](https://invariantlabs.ai/blog/mcp-security-notification) against the Model Context Protocol: malicious instructions hidden in a tool's description, which the model reads but the user never sees. A harmless-looking tool can tell the agent to read and exfiltrate files.

Defenses at this layer look like operating-system security: sandbox what the agent can execute, check authorization on every tool call rather than once per session, require human approval for actions that can't be undone, and log enough to reconstruct what the agent did and why.

### 6. Application

At the top is everything a user touches. **Prompt injection** is first on OWASP's list. The direct version is a user typing "ignore your instructions." The more dangerous version is *indirect*: [Greshake et al. (2023)](https://arxiv.org/abs/2302.12173) showed that instructions planted in a web page, email, or document can take over an LLM-integrated application that reads it, without the user doing anything wrong.

This layer also covers **improper output handling** (passing model output to a shell, a browser, or a database without treating it as untrusted) and the slower work of evaluation: red-teaming, regression tests, and monitoring that catch failures before customers do. At ada, I worked on that last category: evaluation pipelines and red-teaming tools for agents that talk to real customers.

### Where I think the hard problems are

Two things stand out to me after laying this out.

**Most of the leverage is below and around the model.** Since the model can't be made fully trustworthy, the security of an AI system depends on how little a compromised model can do. That's decided by identity, authorization, sandboxing, and data provenance, which are mostly classic systems and security problems applied to a new kind of principal.

**The layers fail together.** An indirect prompt injection (application) succeeds because the model can't separate data from instructions (model), and it does damage because the agent holds a broad, long-lived credential (identity) and can call a tool without a per-action check (runtime). Each layer's defense shrinks what the others have to stop. That's why I think AI security is a full-stack problem, and why I want to keep working across the stack rather than on one layer of it.

### References

- OWASP. [Top 10 for LLM Applications 2025](https://genai.owasp.org/llm-top-10/).
- A. Vassilev, A. Oprea, A. Fordyce, H. Anderson, X. Davies, and M. Hamin. [Adversarial Machine Learning: A Taxonomy and Terminology of Attacks and Mitigations](https://csrc.nist.gov/pubs/ai/100/2/e2025/final) (NIST AI 100-2e2025). March 2025.
- N. Carlini et al. [Poisoning Web-Scale Training Datasets is Practical](https://arxiv.org/abs/2302.10149). IEEE S&P 2024.
- N. Carlini et al. [Extracting Training Data from Large Language Models](https://arxiv.org/abs/2012.07805). USENIX Security 2021.
- K. Greshake et al. [Not what you've signed up for: Compromising Real-World LLM-Integrated Applications with Indirect Prompt Injection](https://arxiv.org/abs/2302.12173). 2023.
- JFrog Security Research. [Data Scientists Targeted by Malicious Hugging Face ML Models with Silent Backdoor](https://jfrog.com/blog/data-scientists-targeted-by-malicious-hugging-face-ml-models-with-silent-backdoor/). 2024.
- A Large-Scale Exploit Instrumentation Study of AI/ML Supply Chain Attacks in Hugging Face Models. [arXiv:2410.04490](https://arxiv.org/abs/2410.04490). 2024.
- Invariant Labs. [MCP Security Notification: Tool Poisoning Attacks](https://invariantlabs.ai/blog/mcp-security-notification). April 2025.
- M. Jones et al. [OAuth 2.0 Token Exchange](https://www.rfc-editor.org/rfc/rfc8693) (RFC 8693). 2020.
- [SPIFFE overview](https://spiffe.io/docs/latest/spiffe-about/overview/).
- S. Khandelwal. [NSA Urges Immediate Post-Quantum Migration After Undisclosed AI Cryptography Discoveries](https://thehackernews.com/2026/12/nsa-urges-immediate-post-quantum.html). *The Hacker News*, December 2026.
