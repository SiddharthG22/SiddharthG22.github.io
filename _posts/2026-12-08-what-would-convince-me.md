---
layout: post
title: "What would convince me a language model is conscious?"
date: 2026-12-08
description: Bats, Chinese rooms, an octopus under the sea, and why fluency is the wrong kind of evidence.
categories: minds
tags: philosophy consciousness ai linguistics
---

I don't think anyone knows whether current AI systems are conscious. I don't, either. What I can do is try to say what kind of evidence would move me, and why the most obvious evidence, the fact that these systems talk like us, is the kind I trust least. This post is me thinking out loud, with the readings that have shaped how I think.

### The question that won't go away

[Thomas Nagel (1974)](https://doi.org/10.2307/2183914) gave the standard definition: an organism is conscious if there is _something it is like_ to be that organism. A bat navigates by echolocation. We can describe the physics and the neurons in complete detail and still not know what that experience is like from the inside.

[David Chalmers (1995)](https://consc.net/papers/facing.pdf) sharpened this into the **hard problem**. The "easy" problems, like explaining how a system discriminates stimuli, integrates information, or reports on its own states, are hard in practice but are problems about function. The hard problem is why any of that functioning is accompanied by experience at all. Whatever you think of the distinction, it explains why AI consciousness is so slippery: we are getting very good at building systems that solve the easy problems.

### The Chinese room, revisited

[John Searle's (1980)](https://doi.org/10.1017/S0140525X00005756) thought experiment imagines a person in a room following a rulebook to answer questions written in Chinese, without understanding a word. From outside, the room appears to understand Chinese. Searle concluded that running the right program is not enough for understanding.

I've never found the argument fully convincing. The standard "systems reply," that the person doesn't understand but the room as a whole might, has always seemed to me at least as plausible as Searle's conclusion. What the argument does get right is the point I care about most: **behavior alone underdetermines what's going on inside.** Two systems can produce the same outputs for very different reasons.

### A linguist's worry: form is not meaning

This is where my Linguistics coursework comes in. [Bender and Koller (2020)](https://aclanthology.org/2020.acl-main.463/) argue that a system trained only on linguistic _form_ cannot, in principle, learn _meaning_, if meaning means the relation between expressions and the world or the communicative intent behind them. Their illustration is a hyper-intelligent octopus that taps an undersea cable between two islanders. It learns to predict their messages perfectly, until one of them asks for help fending off a bear, and the octopus has no idea what a bear is.

The paper is about understanding, not consciousness, and current models are trained on more than raw text. But its core lesson carries over. A model's fluency is evidence about the statistics of language, which we already know it has learned. It is weak evidence about anything beyond that. [Murray Shanahan (2024)](https://arxiv.org/abs/2212.03551) makes a related point: words like "believes" and "knows" carry a lot of assumptions when we apply them to a system that, at bottom, predicts the next token. That system may be part of a larger agent, but we should be careful what we mean.

So when a model says "I feel curious," I can't treat the sentence as a report, because the system was trained on billions of sentences written by beings who do have feelings. Producing that sentence is exactly what it was optimized to do.

### Looking inside instead of listening

If what a system says is weak evidence, the alternative is to look at how it works. [Butlin, Long, and colleagues (2023)](https://arxiv.org/abs/2308.08708) did this systematically. They took the leading scientific theories of consciousness, including global workspace theory, recurrent processing theory, and higher-order theories, and turned each one into **indicator properties** that can be checked against an AI system's architecture. Their conclusion was that no current system they assessed is a strong candidate for consciousness, but also that there are no obvious technical barriers to building systems that would satisfy the indicators.

I like this approach because it's falsifiable in a way that conversation isn't. It also forces you to state your assumption up front. The method assumes **computational functionalism**, the view that running the right computations is enough for consciousness. Biological naturalists reject that and hold that some property of living tissue matters; on their view, even a system that satisfied every indicator might not be conscious ([Butlin, 2026](https://oecs.mit.edu/pub/zf1nbs6d)). I don't know which side is right. I notice that my intuitions swing between them depending on what I read last, which tells me they aren't worth much.

[Chalmers (2023)](https://arxiv.org/abs/2303.07103) walks through the same terrain for language models specifically: the reasons people give for and against, such as self-reports, conversational ability, the lack of a body, and the lack of recurrence or a global workspace. He doesn't treat any one of them as decisive. That matches my sense that the question is open in both directions, and that it's unlikely to be settled by a clever argument.

### What would move me

Putting this together, here is roughly what would raise my credence that a system is conscious:

1. **Architectural evidence over behavioral evidence.** Structures that theories of consciousness actually predict, such as a limited-capacity workspace that broadcasts information to many specialized processes, found by looking at the system's internals rather than asked about.
2. **Self-reports that aren't just copied from people.** Reports about internal states that can be checked against what interpretability tools show is happening inside, and that wouldn't be predicted just from imitating human writing.
3. **Convergence.** Several theories, built on different assumptions, pointing the same way.

None of these would settle the hard problem. Nothing might. But they would be evidence of the right kind, and they would make me take the question more seriously than any eloquent paragraph a model could write about its inner life.

I find this question uncomfortable, and I think that's appropriate. Getting it wrong is costly in both directions: attributing minds where there are none distorts how we build and regulate these systems, and denying a mind where there is one would be a moral failure. The least we can do is be precise about what our evidence actually shows.

### References

- T. Nagel. [What Is It Like to Be a Bat?](https://doi.org/10.2307/2183914) _The Philosophical Review_ 83(4), 1974.
- D. J. Chalmers. [Facing Up to the Problem of Consciousness](https://consc.net/papers/facing.pdf). _Journal of Consciousness Studies_ 2(3), 1995.
- J. R. Searle. [Minds, Brains, and Programs](https://doi.org/10.1017/S0140525X00005756). _Behavioral and Brain Sciences_ 3(3), 1980.
- E. M. Bender and A. Koller. [Climbing towards NLU: On Meaning, Form, and Understanding in the Age of Data](https://aclanthology.org/2020.acl-main.463/). ACL 2020.
- M. Shanahan. [Talking About Large Language Models](https://arxiv.org/abs/2212.03551). _Communications of the ACM_ 67(2), 2024.
- P. Butlin, R. Long, et al. [Consciousness in Artificial Intelligence: Insights from the Science of Consciousness](https://arxiv.org/abs/2308.08708). 2023.
- D. J. Chalmers. [Could a Large Language Model be Conscious?](https://arxiv.org/abs/2303.07103) 2023.
- P. Butlin. [Consciousness and AI](https://oecs.mit.edu/pub/zf1nbs6d). _Open Encyclopedia of Cognitive Science_, MIT Press, 2026.
