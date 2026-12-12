---
layout: post
title: "What it means to solve a game"
date: 2026-12-06
description: Strong solutions, retrograde analysis, and why the hard part is usually counting positions, not choosing moves.
categories: games
tags: game-theory algorithms gamescrafters
---

Since my first year at Berkeley I've been part of [GamesCrafters](https://gamescrafters.berkeley.edu/), a research group that Dan Garcia started in 2001 to solve abstract strategy games. People hear "we solve games" and imagine something like a chess engine. It's closer to the opposite. A chess engine searches cleverly to find a good move. We try to know the answer for _every_ position, so we never have to search at all.

### Three kinds of "solved"

Allis (1994) gives the standard vocabulary:

- **Ultra-weakly solved:** you know the result of the starting position with perfect play (a first-player win, a loss, or a draw), possibly without knowing how to achieve it. Strategy-stealing arguments sometimes give you this for free.
- **Weakly solved:** you have a strategy that achieves that result from the start against any opponent.
- **Strongly solved:** you know the result of _every_ legal position, so you can play perfectly from wherever the game happens to be.

The most famous result is checkers, which [Schaeffer et al. (2007)](https://doi.org/10.1126/science.1144079) weakly solved as a draw after nearly two decades of computation. GamesCrafters aims for strong solutions of games small enough to allow them, and over the years more than five hundred undergraduates have added dozens of games to the GAMESMAN system.

### Retrograde analysis

The core algorithm is simple. Every game we solve is finite, and the rules tell us the value of terminal positions directly. So we start at the end and work backward:

- A position is a **win** for the player to move if _some_ move leads to a position that is a loss for the opponent.
- It is a **loss** if _every_ move leads to a position that is a win for the opponent.
- It is a **tie** if no move wins but some move leads to a tie.

For games whose positions form a DAG (no repeated positions), this is just memoized recursion over the game graph:

```python
from functools import lru_cache

@lru_cache(maxsize=None)
def solve(pos):
    if is_terminal(pos):
        return terminal_value(pos)          # WIN, LOSE, or TIE for player to move
    children = [solve(do_move(pos, m)) for m in legal_moves(pos)]
    if LOSE in children:
        return WIN                          # move to a position that's lost for them
    if TIE in children:
        return TIE
    return LOSE                             # every move hands them a win
```

The real solvers also record _remoteness_, the number of moves until the game ends under perfect play, so that a winning player picks the fastest win and a losing player drags it out as long as possible. Games with cycles need a different approach: instead of recursion, you propagate values backward from known positions and count, for each unresolved position, how many of its children are still unknown. Positions that never resolve are draws.

### The real problem is counting

The recursion is the easy part. The hard part is that the number of positions explodes, and the solver needs to store a value for each one. You can't afford a hash table keyed by board objects. You need a **perfect hash**: a bijection between legal positions and the integers $$0 \dots N-1$$, so the whole solution fits in a flat array with a couple of bits per entry.

Building that bijection is a combinatorics exercise. For a board with $$s$$ squares holding $$x$$ pieces of one kind and $$o$$ of another, there are $$\binom{s}{x}\binom{s-x}{o}$$ arrangements, and you can rank and unrank them in combinatorial order. Many games also split naturally into **tiers**, for example by the number of pieces on the board, where moves only go from one tier to the next. Tiers let you solve one slice at a time and keep only a slice in memory. Exploiting symmetry (rotations and reflections of the board) can cut the state space by up to a factor of eight.

Much of my solver work has been on this side of the problem, and it's taught me to treat the size of the state space as a design constraint from the first line of code.

### Hashi: when the constraint is geometric

One game I implemented in GamesmanPy is **Hashi** (Hashiwokakero), a one-player puzzle: islands on a grid are labeled with numbers, and you have to connect them with horizontal and vertical bridges so that each island has exactly that many bridges, at most two bridges join any pair, bridges never cross, and everything ends up connected. Deciding whether a general Hashi instance has a solution is NP-complete ([Andersson, 2009](https://doi.org/10.1016/j.ipl.2009.07.017)), so there's no hope of a clever polynomial algorithm. On 4×4 and 5×5 boards, though, the state space is small enough to enumerate.

The interesting part was the non-crossing rule. It makes the legal moves depend on the geometry of bridges already placed, not just on counts. A move that's legal in one state is illegal in another that looks nearly identical, which complicates both move generation and state encoding. Getting the encoding compact while still being able to check crossings quickly was a good lesson in choosing representations.

### Making the solutions useful

A solved game is a giant table of values, and tables aren't much fun. Much of what GamesCrafters builds is about making those values visible. GAMESMAN color-codes every legal move by its value, so you can see at a glance which moves win, lose, or tie. I built **GamesmanAR**, an iOS app that uses ARKit and SceneKit to recognize a physical board through the camera and overlay that analysis onto the real pieces. Now I'm working on a real-time multiplayer service so people can play each other online with the solver behind them.

What I like about this field is that it's one of the few places in computer science where you can get a _complete_ answer. Almost everything else I work on involves tradeoffs, estimates, and heuristics. Here, if the state space fits, you get the truth for every position, and the engineering is all about making it fit.

### References

- L. V. Allis. _Searching for Solutions in Games and Artificial Intelligence_. PhD thesis, University of Limburg, 1994.
- J. Schaeffer et al. [Checkers Is Solved](https://doi.org/10.1126/science.1144079). _Science_ 317(5844), 2007.
- D. Andersson. [Hashiwokakero is NP-complete](https://doi.org/10.1016/j.ipl.2009.07.017). _Information Processing Letters_ 109(19), 2009.
- [GamesCrafters](https://gamescrafters.berkeley.edu/), UC Berkeley.
