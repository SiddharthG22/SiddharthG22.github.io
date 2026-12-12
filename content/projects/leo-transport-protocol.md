---
icon: satellite
title: Transport Protocol for LEO Satellites
org: Internet Architecture & Protocols
role: Course project
period: Fall 2026
kind: course
status: In progress
stack:
- Python
- ns-3
order: 1
featured: true
summary: Reliable transport for low Earth orbit satellite links that keep dropping
  out.
old: 6_leo_transport_protocol
core:
  - Protocol design for unreliable links
  - Separating loss from congestion
  - Experimental design and simulation
---

### The problem

Low Earth orbit (LEO) satellites move fast, so a ground station's connection keeps handing over from one satellite to the next. Links drop out, round-trip times jump, and packets are lost in bursts. TCP was designed for wired networks and tends to read these events as congestion, slowing down exactly when it should be recovering.

### What I'm building

A reliable transport protocol designed for those conditions:

- a paced sliding window, so data is sent at a steady rate rather than in bursts;
- selective acknowledgments (SACK), so only the packets that were actually lost get resent;
- retransmission timers that adapt to the measured round-trip time;
- congestion control informed by RTT, so a handover isn't mistaken for congestion.

### Evaluating it

I've defined simulation benchmarks in ns-3 that measure reliability, throughput, deadline compliance, and protocol overhead across randomized satellite handover scenarios. The project is ongoing, so there are no final results yet.

<p class="text-muted small">Code isn't public, per course policy.</p>
