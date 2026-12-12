---
layout: post
title: "Revocation is a distributed systems problem"
date: 2026-12-09
description: Why taking access away is so much harder than granting it, from TLS certificates to encrypted file systems to tokens for AI agents.
categories: systems
tags: security distributed-systems pki identity
---

Granting access is a write to one place. Revoking it is a write that has to reach every place that has already cached the grant. That asymmetry is the whole problem, and once you see it, a lot of security engineering starts to look like cache invalidation with an adversary.

I've hit versions of this three times: in a Computer Security project where revocation had to hold against a malicious storage server, in thinking about how TLS handles compromised certificates, and in working on credential lifecycles for AI agents. This post is an attempt to put them in one frame.

### The model

Say an issuer $$I$$ grants a credential $$c$$ to a principal $$P$$ at time $$t_0$$, and relying parties $$R_1, \dots, R_k$$ accept $$c$$ as proof of authority. At time $$t_r$$, $$I$$ decides $$c$$ should no longer be honored. The question for each $$R_i$$ is: **what is the latest time $$t_i$$ at which $$R_i$$ might still accept $$c$$?** Call $$t_i - t_r$$ the _revocation lag_.

There are only three basic strategies for bounding it.

1. **Pull:** $$R_i$$ asks $$I$$ (or a delegate) about $$c$$ every time it's used.
2. **Push:** $$I$$ distributes revocation state to every $$R_i$$ proactively.
3. **Expire:** $$c$$ carries a short lifetime $$\Delta$$, so the lag is bounded by $$\Delta$$ no matter what, and $$P$$ has to keep re-proving itself.

Each one gives up something different. The web PKI has tried all three, which makes it a good case study.

### Pull: OCSP and the soft-fail trap

OCSP has a client ask the certificate authority's responder whether a certificate is still good. On paper, the revocation lag is roughly zero. In practice it fails in three ways.

- **Latency.** Every new TLS connection waits on an extra round trip to a third party.
- **Privacy.** The CA learns which sites you visit.
- **Availability.** If the responder is down, what do you do? _Hard-fail_ (reject the connection) turns the CA into a single point of failure for every site it serves. _Soft-fail_ (accept the connection) means an attacker who can block traffic to the responder, which is exactly the network attacker TLS defends against, can make revocation disappear.

Browsers mostly chose soft-fail, which means online checking provided little real protection. The ecosystem has largely moved on. Let's Encrypt, the largest CA, [removed OCSP URLs from its certificates in May 2025 and shut down its responders in August 2025](https://letsencrypt.org/2024/12/05/ending-ocsp/), relying on CRLs instead.

The lesson I take from this: **a security check that fails open under the attacker's control isn't a check.** In CAP terms, OCSP forced a choice between availability and consistency, and once browsers chose availability the check provided little security.

### Push: getting all the bits to everyone

Push avoids the per-connection dependency. The difficulty is volume. When [Larisch et al. (2017)](https://www.ieee-security.org/TC/SP2017/papers/567.pdf) studied this, the browser-maintained lists (Chrome's CRLSet and Firefox's OneCRL) contained 14,436 and 357 revocations, while there were over 12.7 million revoked but otherwise valid certificates from major CAs. Push systems were incomplete by design.

Their system, **CRLite**, closes the gap with a _filter cascade_: a sequence of Bloom filters in which each level corrects the false positives of the level before. Because the server knows the complete set of valid certificates from Certificate Transparency logs, it can build the cascade to have _no_ false positives or negatives over that set. They report an initial download of about 10 MB followed by daily updates of roughly 580 KB. Firefox has since built on this approach.

Push turns revocation into a replication problem. The revocation lag becomes the update interval plus propagation delay, and you need a story for clients whose copy is stale (in Firefox's deployment, falling back to other checks).

### Expire: make the problem smaller

The third strategy gives up on revoking things quickly and instead keeps credentials from living long. If a certificate is only valid for a few days, the worst-case exposure after a compromise is a few days, with no extra infrastructure at all.

This is where the web is heading. In April 2025 the CA/Browser Forum passed [Ballot SC-081v3](https://www.digicert.com/blog/tls-certificate-lifetimes-will-officially-reduce-to-47-days), which phases the maximum TLS certificate lifetime down from 398 days to 200 days (March 2026), 100 days (March 2027), and **47 days (March 2029)**. Let's Encrypt has also [announced short-lived certificates](https://letsencrypt.org/upcoming-features) that are valid briefly enough to need no revocation information at all.

The same idea drives workload identity systems like [SPIFFE](https://spiffe.io/docs/latest/spiffe-about/overview/), where services receive short-lived X.509 identities that are rotated automatically. And it's why OAuth access tokens are usually short-lived with a separate refresh step: a self-contained bearer token such as a JWT can't be recalled once issued without bringing back a stateful check, like an introspection endpoint ([RFC 7662](https://www.rfc-editor.org/rfc/rfc7662)).

### Short lifetimes move the hard part

Expiration doesn't make the problem go away. It turns revocation into _renewal_, and renewal is a concurrency problem that runs constantly instead of rarely. A few failure modes that come up once lifetimes get short:

- **Renewal storms.** If every client renews at exactly $$t_0 + 0.8\Delta$$, and many were issued at the same moment (after a deploy, say), the issuer gets a thundering herd. Add random jitter to the renewal time.
- **Clock skew.** Validity windows are compared against local clocks. Issue credentials with a small backdated `notBefore`, and don't set renewal margins tighter than the skew you can tolerate.
- **Overlap during rotation.** The new credential has to be valid before the old one is discarded, and relying parties have to accept both during the handoff. Otherwise in-flight requests fail.
- **Concurrent refresh.** If ten threads notice an expiring token at once, you want one refresh, not ten, and you want the other nine to wait for it instead of using the stale token. This is the classic _single-flight_ pattern.

A sketch of the client side:

```python
import random, threading, time

class IssuerUnavailable(Exception):
    pass

class Credential:
    def __init__(self, fetch, lifetime_fraction=0.7, jitter=0.1):
        self._fetch = fetch          # calls the issuer; returns (cred, not_after)
        self._lock = threading.Lock()
        self._cred, self._not_after = None, 0.0
        self._refresh_at = 0.0
        self._frac, self._jitter = lifetime_fraction, jitter

    def get(self):
        now = time.time()
        if now < self._refresh_at:
            return self._cred                    # fast path, no lock
        with self._lock:                         # single-flight
            if time.time() < self._refresh_at:   # someone else refreshed
                return self._cred
            try:
                cred, not_after = self._fetch()
            except IssuerUnavailable:
                if time.time() < self._not_after:
                    return self._cred            # degrade: still valid, retry soon
                raise                            # fail closed once expired
            issued = time.time()
            lifetime = not_after - issued
            frac = self._frac + random.uniform(-self._jitter, self._jitter)
            self._cred, self._not_after = cred, not_after
            self._refresh_at = issued + frac * lifetime
            return cred
```

The important choice is in the `except` branch. While the old credential is still valid, an issuer outage degrades gracefully. Once it expires, the client **fails closed**. Short lifetimes give you a bounded window in which availability and safety don't conflict. That's the real advantage over OCSP, where you had to pick one on every connection.

### Revoking access to data you already gave away

Storage adds a twist. In my Computer Security course project, a file-sharing system on an untrusted server, revoking a user meant re-encrypting the file under a new key and redistributing that key to everyone still authorized. But a revoked user may have already downloaded the old key or the plaintext. **You can only revoke access to future versions.**

[Plutus (Kallahalla et al., FAST 2003)](https://www.usenix.org/legacy/event/fast03/tech/kallahalla.html) faced the same issue and made a pragmatic choice: _lazy revocation_. Instead of re-encrypting everything immediately, files are re-encrypted under the new key the next time they're written. The revoked user can still read the data they could already read, which they could have copied anyway, but can't read anything written afterward. It trades a small, honest weakening of the guarantee for avoiding a huge burst of re-encryption work.

### The general shape

Across these cases the questions are the same:

1. **What's my bound on revocation lag, and what enforces it?** If the answer depends on a check succeeding, ask what happens when it can't.
2. **Where does the system fail closed?** Find the exact point where "can't verify" turns into "deny."
3. **What state can't be recalled?** Bearer tokens, cached keys, and plaintext already downloaded all outlive the revocation decision. Design around them instead of pretending they don't exist.

These questions matter more as software agents start holding credentials of their own. An agent that runs unattended, picks up new tools in the middle of a task, and may be compromised by its inputs is exactly the kind of principal whose access you need to be able to take away quickly. Short-lived, automatically rotated identities seem to me like the right default, and they make careful renewal logic part of every system's critical path.

### References

- J. Larisch, D. Choffnes, D. Levin, B. M. Maggs, A. Mislove, and C. Wilson. [CRLite: A Scalable System for Pushing All TLS Revocations to All Browsers](https://www.ieee-security.org/TC/SP2017/papers/567.pdf). IEEE S&P, 2017.
- J. Aas. [Ending OCSP Support in 2025](https://letsencrypt.org/2024/12/05/ending-ocsp/). Let's Encrypt, December 2024.
- DigiCert. [TLS Certificate Lifetimes Will Officially Reduce to 47 Days](https://www.digicert.com/blog/tls-certificate-lifetimes-will-officially-reduce-to-47-days). 2025.
- M. Kallahalla, E. Riedel, R. Swaminathan, Q. Wang, and K. Fu. [Plutus: Scalable Secure File Sharing on Untrusted Storage](https://www.usenix.org/legacy/event/fast03/tech/kallahalla.html). USENIX FAST, 2003.
- [SPIFFE overview](https://spiffe.io/docs/latest/spiffe-about/overview/).
- J. Richer. [OAuth 2.0 Token Introspection](https://www.rfc-editor.org/rfc/rfc7662) (RFC 7662). 2015.
