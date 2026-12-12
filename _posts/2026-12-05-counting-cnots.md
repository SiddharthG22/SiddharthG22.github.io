---
layout: post
title: "Counting CNOTs: what a quantum compiler is actually optimizing"
date: 2026-12-05
description: Notes from working on circuit synthesis in BQSKit, and why one two-qubit gate gets so much attention.
categories: quantum
tags: quantum-computing compilers bqskit
---

For a little over a year I worked on [BQSKit](https://github.com/BQSKit/bqskit), the Berkeley Quantum Synthesis Toolkit, an open-source quantum compiler maintained at Lawrence Berkeley National Laboratory. People sometimes ask what a quantum compiler does, and the most honest short answer I have is that it counts CNOTs and tries to make the number smaller. This post is the longer answer.

### The input is a matrix

A quantum program on $$n$$ qubits can be described by a single unitary matrix of size $$2^n \times 2^n$$. Hardware can't run a matrix. It runs a small menu of native gates: arbitrary rotations on one qubit, plus one or two kinds of entangling gate on pairs of qubits. Synthesis is the problem of turning the matrix into a circuit built only from that menu.

Any unitary can be built this way. The question is how expensive the result is, and on current machines the expense is dominated by two-qubit gates. They are slower and noisier than single-qubit gates, roughly an order of magnitude worse on current hardware ([Krol & Al-Ars, 2024](https://arxiv.org/abs/2403.13692)). In the noisy, pre-error-correction regime that [Preskill (2018)](https://arxiv.org/abs/1801.00862) named NISQ, every extra CNOT is another chance for the computation to go wrong. So "fewer CNOTs" is a reasonable stand-in for "more likely to produce the right answer."

### How bad can it get?

For a generic unitary the CNOT count grows like $$4^n$$, and there's no way around that. A counting argument gives a lower bound of about $$\frac{1}{4}(4^n - 3n - 1)$$ CNOTs for an arbitrary $$n$$-qubit gate ([Shende, Bullock & Markov, 2006](https://arxiv.org/abs/quant-ph/0406176)). For four qubits that bound is 61.

The classic constructive method is the **quantum Shannon decomposition** (QSD) from the same paper. It works recursively, much like the Shannon expansion of a Boolean function:

1. Split the $$n$$-qubit unitary into operations on $$n-1$$ qubits that are _multiplexed_ (selected) by the remaining qubit.
2. The multiplexors decompose into ordinary $$(n-1)$$-qubit unitaries plus _multiplexed rotations_: single-qubit rotations whose angle depends on the state of the other qubits.
3. Recurse until you reach two-qubit blocks, which are known to need at most three CNOTs.

With optimizations, QSD uses $$\frac{23}{48}4^n - \frac{3}{2}2^n + \frac{4}{3}$$ CNOTs: 20 for three qubits and 100 for four. That is within a factor of two of the lower bound, and for almost two decades it was the best known exact method.

### Block ZXZ

In 2024, Krol and Al-Ars published a recursive construction based on the **block-ZXZ decomposition**, which factors a unitary into block-diagonal pieces sandwiched between Hadamards on one qubit ([Krol & Al-Ars, 2024](https://arxiv.org/abs/2403.13692)). With their optimizations it needs $$\frac{22}{48}4^n - \frac{3}{2}2^n + \frac{5}{3}$$ CNOTs: 19 for three qubits and 95 for four.

That improvement is small in the leading coefficient, but this is a field where a single CNOT matters, and the method is cleanly recursive, which makes it a good fit for a compiler pass. Much of my work was implementing a pass in this style in BQSKit, including the recursive decomposition of multiplexed rotation gates and the extraction of diagonal factors.

Diagonal extraction is my favorite trick in this area. Some of the pieces a decomposition produces are diagonal matrices. A diagonal gate can often be pushed through a neighboring gate and absorbed into it, so instead of synthesizing it you fold it into something you were going to synthesize anyway. Each absorbed diagonal saves CNOTs. Most of the savings in these methods come from bookkeeping like this, not from new physics.

### What the numbers did and didn't show

On one four-qubit example, the configuration I was testing brought the circuit from 107 CNOTs down to 95, which matches what the block-ZXZ formula predicts for a generic four-qubit unitary. On the benchmarks I ran, the pass produced about 17% fewer CNOTs than IBM's Qiskit.

I try to be careful about what those numbers mean. They depend on the configuration, the circuit family, and what the comparison tool was asked to do. A pass that wins on random unitaries can lose on structured circuits, where a different method can exploit the structure. And exact decomposition is only one strategy. BQSKit is also known for numerical synthesis, which searches for short circuits directly and can beat analytic formulas on small blocks ([BQSKit](https://bqskit.lbl.gov/)). A real compiler mixes these approaches: it partitions a big circuit into small blocks and picks whichever method does best on each one.

### Why I still think about this

Working on synthesis changed how I read claims about quantum computers. Headlines tend to report qubit counts. But whether an algorithm can actually run usually comes down to gate counts, depth, and error rates, and those come out of a compiler. When someone estimates what it would take to break RSA with a quantum computer, a large part of that estimate is exactly this kind of accounting. I wrote more about that in [a post on post-quantum cryptography]({{ '/blog/2026/harvest-now-decrypt-later/' | relative_url }}).

It also made compilers feel less like magic. A compiler pass is a careful argument that two things are equal, plus an argument that one of them is cheaper. Most of the craft is in the second part.

### References

- A. M. Krol and Z. Al-Ars. [Beyond Quantum Shannon Decomposition: Circuit Construction for n-qubit Gates Based on Block-ZXZ Decomposition](https://arxiv.org/abs/2403.13692). 2024.
- J. Preskill. [Quantum Computing in the NISQ era and beyond](https://arxiv.org/abs/1801.00862). _Quantum_ 2, 79 (2018).
- V. V. Shende, S. S. Bullock, and I. L. Markov. [Synthesis of Quantum Logic Circuits](https://arxiv.org/abs/quant-ph/0406176). _IEEE Trans. on CAD_ 25(6), 2006.
- [BQSKit: Berkeley Quantum Synthesis Toolkit](https://bqskit.lbl.gov/), Lawrence Berkeley National Laboratory.
