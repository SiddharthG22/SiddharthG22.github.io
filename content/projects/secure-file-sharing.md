---
icon: file-lock
title: Secure File-Sharing System
org: Computer Security
role: Course project
period: Spring 2025
kind: course
status: Course project
stack:
- Go
- Authenticated encryption
- Argon2
order: 2
featured: true
summary: End-to-end encrypted file sharing on an untrusted server, with revocable
  access.
old: 5_secure_file_sharing
core:
  - Threat modeling against a malicious server
  - Composing cryptographic primitives safely
  - Designing revocation
  - Adversarial testing
---

### The problem

Build a file-sharing system where the storage server is untrusted. It can read, modify, or delete anything it holds, so the client alone has to guarantee that files stay confidential, that tampering is detected, and that a user whose access is revoked actually loses it.

### What I built

- **Encryption and integrity.** Every file and piece of metadata is encrypted with authenticated encryption and checked with an HMAC, so any tampering is detected rather than silently accepted. Storage locations are derived as deterministic UUIDs.
- **Authentication.** Users log in with keys derived from their password using Argon2, and each user gets their own derived keys.
- **Sharing and revocation.** Files are shared using public-key encryption and digital signatures. Revocation works through hybrid encryption and key rotation: when access is revoked, the file is re-keyed so the revoked user's old keys no longer open it.

I tested the design against tampered ciphertexts, corrupted metadata, and concurrent edits.

### Connection to my other work

Who gets access, how they prove it, and how access is taken away are the same questions I later worked on for AI agents at [Saviynt](/projects/agent-identity/).

<p class="text-muted small">Code isn't public, per course policy.</p>
