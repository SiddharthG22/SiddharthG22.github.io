---
icon: circuit
title: Quantum Circuit Synthesis in BQSKit
org: Lawrence Berkeley National Laboratory
role: Research Intern
period: May 2024 – Aug 2025
kind: work
status: Research
stack:
- Python
- BQSKit
- Qiskit
order: 3
featured: true
link: https://github.com/BQSKit/bqskit
summary: A recursive decomposition pass for an open-source quantum compiler.
old: 2_bqskit_quantum_compiler
core:
  - Algorithm design (recursive decomposition)
  - Benchmarking honestly and scoping claims
  - Contributing to a large open-source codebase
  - Parallelizing compute-heavy work
---

### Quantum compilation, briefly

A quantum program can be written as one large matrix (a unitary) describing what it does to its qubits. Real hardware can only run a small set of simple gates, so a compiler has to break that matrix down into a circuit of those gates. The gate that matters most is the CNOT, a two-qubit gate that is slow and error-prone on today's machines. Fewer CNOTs usually means a program that runs more reliably.

[BQSKit](https://github.com/BQSKit/bqskit), the Berkeley Quantum Synthesis Toolkit, is an open-source compiler built around this kind of synthesis.

### What I built

I extended BQSKit's synthesis pipeline to handle larger classes of circuits. The core of the work was a recursive decomposition pass based on Block ZXZ (a refinement of Shannon decomposition): it splits a large unitary into smaller blocks plus multiplexed rotation gates, decomposes those recursively, and pulls out diagonal factors that can be merged into neighboring gates. I implemented the pass, parallelized it, and built Python workflows to benchmark it.

### Results

- On a four-qubit example, one configuration reduced the circuit from 107 to 95 CNOTs, matching the best-known count for a generic four-qubit unitary.
- On the benchmarks I ran, the pass produced about 17% fewer CNOTs than IBM's Qiskit.

These numbers come from specific benchmarks and configurations; they don't mean every circuit improves by the same amount.
