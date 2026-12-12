---
layout: post
title: "Harvest now, decrypt later: where post-quantum cryptography stands in December 2026"
date: 2026-12-10
description: A quantum compiler person's view of the last two years in post-quantum cryptography, including this month's news.
categories: quantum
tags: cryptography post-quantum security
---

The past two weeks have been unusually loud for cryptography, so I wanted to write down where things stand, partly to sort it out for myself. I'm coming at this from the quantum compiler side, not as a cryptographer, so I'll stick to what the sources say and flag where I'm interpreting.

### The threat, briefly

Most public-key cryptography in use today, RSA and elliptic-curve schemes, rests on factoring or discrete logarithms. [Shor's algorithm (1994)](https://arxiv.org/abs/quant-ph/9508027) solves both efficiently on a large enough quantum computer. No such computer exists yet. The reason to act anyway is **harvest now, decrypt later**: someone can record encrypted traffic today and decrypt it once the hardware arrives. For data that has to stay secret for ten or twenty years, the deadline is effectively now.

### What's been standardized

- **August 2024:** NIST finalized its first three post-quantum standards: ML-KEM (FIPS 203) for key establishment, and ML-DSA (FIPS 204) and SLH-DSA (FIPS 205) for signatures. ML-KEM and ML-DSA are built on _structured lattices_; SLH-DSA is built on hash functions.
- **March 2025:** NIST [selected HQC](https://www.nist.gov/news-events/news/2025/03/nist-selects-hqc-fifth-algorithm-post-quantum-encryption) as a backup key-establishment algorithm. HQC is based on error-correcting codes rather than lattices, so a weakness in lattices wouldn't take it down too. NIST said a draft standard would follow in about a year, with a final standard expected in 2027.
- **October 27, 2026:** NIST published the final version of [NIST IR 8547](https://doi.org/10.6028/NIST.IR.8547), its transition plan. Quantum-vulnerable public-key algorithms are deprecated after 2030 and disallowed after 2035. The notable change from the 2024 draft is that this now applies at every key size: RSA-3072, P-256, and Ed25519 no longer get extra time until 2035.

### The cost estimates keep falling

This is the part closest to my own work. In 2019, Gidney and Ekerå estimated that factoring a 2048-bit RSA integer would take about eight hours on a machine with 20 million noisy qubits ([Gidney & Ekerå, 2021](https://arxiv.org/abs/1905.09749)). In May 2025, Gidney revised that to under a week with **fewer than one million** noisy qubits, under the same hardware assumptions ([Gidney, 2025](https://arxiv.org/abs/2505.15917)).

That twentyfold drop came from algorithms and compilation, not from better hardware: fewer logical qubits through a newer factoring construction, a Toffoli count reduced by more than 100x, denser storage of idle qubits, and cheaper production of magic states. Estimates like this are, at heart, compiler work. You take an algorithm, lower it to fault-tolerant operations, and count. When I worked on circuit synthesis I was [counting CNOTs]({{ '/blog/2026/counting-cnots/' | relative_url }}); resource estimation counts Toffolis and surface-code cycles, but it's the same habit of mind. My takeaway is that the gap between today's machines and a cryptographically relevant one is shrinking from both ends.

### This month: AI enters the picture

On November 30, Anthropic released [four theoretical papers on lattice cryptography](https://github.com/anthropics/formal-math/tree/main/lattices), with results found by internal Claude models and formalized in Lean. The lead paper gives a quasi-polynomial quantum algorithm for certain module-lattice problems, the family of problems underneath ML-KEM and ML-DSA. The paper's own title calls the algorithms "galactic": the speedup is asymptotic, and the abstract states they are not practical for the parameter sets of ML-KEM and ML-DSA. Anthropic also said the companion papers _raise_ confidence in unstructured lattices, the kind used by schemes like FrodoKEM.

Two days later, the NSA told owners and vendors of national security systems to [immediately accelerate the move to post-quantum cryptography](https://thehackernews.com/2026/12/nsa-urges-immediate-post-quantum.html), citing discoveries that frontier AI companies had disclosed privately about some cryptography currently in use. A joint statement from the NSA, CISA, and ONCD said the advances do not present an immediate and widespread threat. The agencies haven't said which algorithms are affected, and it isn't confirmed that the warning refers to the lattice papers. Rumors that RSA-2048 had been broken turned out to be false.

### How I read it

I want to be careful here, because the details that matter aren't public. With that caveat, three things seem clear to me.

**Structure is a double-edged sword.** ML-KEM is fast partly because module lattices have algebraic structure. Structure is also what new attacks tend to exploit. A galactic algorithm isn't a break, but it's a reminder of why NIST standardized backups on different math: HQC on codes, SLH-DSA on hashes.

**Crypto agility matters more than which algorithm you pick.** The systems that will handle the next surprise best are the ones that can swap algorithms without a redesign. In practice that means hybrid key exchange (a classical and a post-quantum algorithm together, so an attacker has to break both), algorithm choices kept in configuration rather than hard-coded, and an inventory of where cryptography actually lives in a system.

**The migration is a systems problem.** Most of the work isn't choosing a lattice parameter. It's finding every certificate, every library, every hard-coded key size, and every protocol message that assumed public keys were 32 bytes. That's slow, unglamorous infrastructure work, and it's why the deadlines are set years out.

If you want one sentence: nothing you rely on broke this month, but the reasons to migrate quickly got stronger, and the case for designing systems that can change their cryptography got stronger still.

### References

- P. W. Shor. [Polynomial-Time Algorithms for Prime Factorization and Discrete Logarithms on a Quantum Computer](https://arxiv.org/abs/quant-ph/9508027). _SIAM J. Comput._ 26(5), 1997.
- NIST. [NIST Selects HQC as Fifth Algorithm for Post-Quantum Encryption](https://www.nist.gov/news-events/news/2025/03/nist-selects-hqc-fifth-algorithm-post-quantum-encryption). March 2025.
- D. Moody et al. [Transition to Post-Quantum Cryptography Standards](https://doi.org/10.6028/NIST.IR.8547) (NIST IR 8547). October 2026.
- C. Gidney and M. Ekerå. [How to factor 2048 bit RSA integers in 8 hours using 20 million noisy qubits](https://arxiv.org/abs/1905.09749). _Quantum_ 5, 433 (2021).
- C. Gidney. [How to factor 2048 bit RSA integers with less than a million noisy qubits](https://arxiv.org/abs/2505.15917). 2025.
- Anthropic. [Lattice cryptography papers and Lean formalization](https://github.com/anthropics/formal-math/tree/main/lattices). November 2026.
- S. Khandelwal. [NSA Urges Immediate Post-Quantum Migration After Undisclosed AI Cryptography Discoveries](https://thehackernews.com/2026/12/nsa-urges-immediate-post-quantum.html). _The Hacker News_, December 3, 2026.
