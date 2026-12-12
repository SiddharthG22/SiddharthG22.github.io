---
icon: board
title: Solving Games at GamesCrafters
org: GamesCrafters, UC Berkeley EECS
role: Computational Game Theory Researcher
period: Sep 2023 – Present
kind: work
status: Ongoing
stack:
- Python
- C
- Swift
- ARKit
order: 4
link: https://gamescrafters.berkeley.edu/
summary: Game solvers, an AR client, and real-time multiplayer infrastructure.
old: 3_gamescrafters
core:
  - Reasoning about state-space size
  - Correctness through exhaustive search
  - End-to-end ownership, from solver to app
  - Real-time state synchronization
---

GamesCrafters is a long-running research group that "strongly solves" games: for every reachable position, it computes whether the player to move will win, lose, or tie with perfect play. I joined in my first year and have worked on several layers of the system since.

### Solvers

A solver works backward from final positions (retrograde analysis) until every position in the game is classified. The hard part is the state space. Each position needs a compact, collision-free number (a hash) so results fit in memory and can be looked up fast.

- **Hashi (GamesmanPy):** I implemented the Hashi bridge-building puzzle on 4×4 and 5×5 boards. Bridges can't cross each other, so the rules about which moves are legal shape how quickly the state space grows.
- **Dino Dodgem:** a solver written in C.

### GamesmanAR

I built GamesmanAR, an iOS app that uses ARKit and SceneKit to recognize a physical game board through the camera and overlay the solver's analysis on it: which moves win, lose, or tie. I've also explored bringing the experience to Apple Vision Pro.

### In progress: multiplayer

I'm developing a real-time multiplayer service so people can play each other online. It validates moves on the server, keeps game state synchronized between players, manages turns, and handles reconnects. It hasn't launched yet.
