---
layout: post
title: "Why do languages carve up the world the way they do?"
date: 2026-12-07
description: Color terms, kinship terms, and the idea that word meanings are a compression problem.
categories: language
tags: linguistics information-theory cognition
---

English has eleven or so basic color words. Some languages have as few as two or three. Russian splits what English calls "blue" into two basic terms. Asked whether these differences are arbitrary, most people would guess yes: every culture invents its own words. It turns out the answer is closer to no, and the reason is one of my favorite ideas in all of cognitive science. It's also where my two majors turn out to be studying the same thing.

### A puzzle from 1969

In _Basic Color Terms_ (1969), Berlin and Kay argued that color vocabularies across languages aren't random. The same few category centers keep showing up, and languages seem to add terms in a fairly constrained order. That raised an obvious question: **why these partitions and not others?** Explanations ranged from human color perception to cultural history, and for decades the debate stayed mostly qualitative.

### Meaning as a tradeoff

The modern answer, developed largely by Terry Regier, Charles Kemp, and their collaborators, is that a vocabulary is a solution to a communication problem with two competing goals:

- **Informativeness.** A listener should be able to recover roughly what the speaker meant. More words, with finer distinctions, help.
- **Simplicity.** A vocabulary has to be learned and remembered. Fewer, simpler categories help.

You can't maximize both. So the hypothesis is that real languages sit close to the _optimal frontier_ of this tradeoff, each one choosing a different point along it.

[Regier, Kay, and Khetarpal (2007)](https://doi.org/10.1073/pnas.0610341104) tested this for color. They modeled color space using perceptual similarity, computed which ways of partitioning it into $$k$$ categories were optimal for communication, and found that the optimal partitions closely resembled the color systems of real languages.

[Kemp and Regier (2012)](https://doi.org/10.1126/science.1218811) then showed the same thing for something with no perceptual basis at all: **kinship terms**. Languages differ wildly here. Some have separate words for an older brother versus a younger one, or for your mother's brother versus your father's brother, and some don't. Across a large sample of languages, the attested systems were nearly optimal tradeoffs between how complex the system is and how precisely it lets you pick out a relative. Possible systems that would be strictly worse on both counts basically don't occur.

### It's an information-theory problem

This is where it clicked for me as a CS student. A word is a lossy code. When I say "blue," I compress a precise point in color space into one of a handful of symbols, and you decompress it into a rough guess. That is a rate–distortion problem.

[Zaslavsky, Kemp, Regier, and Tishby (2018)](https://doi.org/10.1073/pnas.1800521115) made this exact using the **information bottleneck**, a framework from [Tishby, Pereira, and Bialek](https://arxiv.org/abs/physics/0004057) for finding the best compression of one variable that preserves information about another. They found that color naming systems across languages lie near the theoretical efficiency frontier. Their model also gives a natural account of how systems change over time: as the tradeoff shifts toward precision, categories split in a sequence that resembles the evolutionary order Berlin and Kay had described.

What I like about this result is that it doesn't ask you to choose between "universal" and "cultural." The pressure toward efficiency is universal, and each language's position on the frontier reflects its own needs.

### Need shapes the code

Efficient coding depends on what gets communicated, not just on perception. [Gibson and colleagues (2017)](https://doi.org/10.1073/pnas.1619666114) found that across languages, warm colors are communicated more efficiently than cool ones, and they linked this to what people talk about: the objects people tend to single out in a scene are more often warm-colored, while backgrounds tend to be cool. A compression scheme should spend its bits where the messages are, and languages seem to do the same.

The broader program now covers many domains, including numerals, spatial terms, and container names. [Kemp, Xu, and Regier (2018)](https://doi.org/10.1146/annurev-linguistics-011817-045406) review it, and [Gibson et al. (2019)](https://doi.org/10.1016/j.tics.2019.02.003) survey efficiency arguments across much of language, from word lengths to syntax.

### Questions I keep coming back to

I've been involved with Berkeley's [Language and Cognition Lab](https://terry-regier.github.io/lclab/research.html) for about a year, and this line of work is a big part of why. A few questions I find myself returning to:

- **How optimal is "near-optimal"?** Every model needs a cost for complexity and a measure of informativeness, and the conclusions depend on those choices. I'd like to understand how sensitive the results are.
- **What about machines?** Language models learn from text with no direct access to color or family trees. Do their internal categories land near the same frontier? If they do, is that because the structure is already present in the text?
- **Is this the whole story?** Efficiency explains which systems are possible. It explains less about why a particular language ended up at a particular point. History, contact between languages, and chance still matter.

What I find exciting is that a question as humanistic as "why does this language have this word?" turns out to have a precise answer, and it's an answer an engineer would recognize: good codes are shaped by their constraints.

### References

- B. Berlin and P. Kay. _Basic Color Terms: Their Universality and Evolution_. University of California Press, 1969.
- T. Regier, P. Kay, and N. Khetarpal. [Color naming reflects optimal partitions of color space](https://doi.org/10.1073/pnas.0610341104). _PNAS_ 104(4), 2007.
- C. Kemp and T. Regier. [Kinship categories across languages reflect general communicative principles](https://doi.org/10.1126/science.1218811). _Science_ 336(6084), 2012.
- N. Zaslavsky, C. Kemp, T. Regier, and N. Tishby. [Efficient compression in color naming and its evolution](https://doi.org/10.1073/pnas.1800521115). _PNAS_ 115(31), 2018.
- N. Tishby, F. C. Pereira, and W. Bialek. [The information bottleneck method](https://arxiv.org/abs/physics/0004057). 1999.
- E. Gibson et al. [Color naming across languages reflects color use](https://doi.org/10.1073/pnas.1619666114). _PNAS_ 114(40), 2017.
- C. Kemp, Y. Xu, and T. Regier. [Semantic typology and efficient communication](https://doi.org/10.1146/annurev-linguistics-011817-045406). _Annual Review of Linguistics_ 4, 2018.
- E. Gibson et al. [How efficiency shapes human language](https://doi.org/10.1016/j.tics.2019.02.003). _Trends in Cognitive Sciences_ 23(5), 2019.
