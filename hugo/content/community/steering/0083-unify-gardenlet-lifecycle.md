---
title: 'GEP-0083: Unify `gardenlet` Lifecycle'
prev: false
next: false
---
<!-- BANNER:LOCAL -->
<!--
   █▀█ █▄▀
   █ █ █▀▄
   ▀▀▀ ▀ ▀

   ┌────────────────────────────────────────────────┐
   │  LOCAL FILE — maintained in gardener/          │
   │  documentation                                 │
   │                                                │
   │  Go ahead and edit this file directly.         │
   │  Changes here are the source of truth.         │
   └────────────────────────────────────────────────┘
-->



# GEP-0083: Unify `gardenlet` Lifecycle

- 📌 **GEP Tracking Issue:** https://github.com/gardener/enhancements/issues/83
- 📖 **GEP Link:** https://github.com/gardener/enhancements/pull/86
- ✍🏻 **Author(s):** [@rfranzke](https://github.com/rfranzke) (Rafael Franzke)
- 🗓️ **Presentations:** 2026-12-10, 10:00 - 11:00 Europe/Berlin
- 🎥 **Recording:** https://youtu.be/tT1-HcKFwFE
- 👨‍⚖️ **Decisions:**
  - Agreed in principle to drop the update handshake between `gardenlet` and the controller that updates the `Seed` spec. This is provisional: Rafael Franzke will change the proposal only if no one identifies a case that needs the handshake.
  - Agreed to drop the seed template from the `Gardenlet` resource and to drop `ManagedSeed`. `Gardenlet` and `Seed` stay separate objects and no orchestration between them is needed.
  - Agreed that operators are responsible for the update order, and this will be documented. They should wait for the `Gardenlet` to be rolled out and reconciled before applying `Seed` spec changes that depend on a new version.
  - Agreed to keep the direction of the owner reference as proposed, so that the `Gardenlet` is owned by the `Seed` or `Shoot`. Tim Ebert's concern about it was resolved because the seed template is no longer part of the `Gardenlet`.
  - Agreed to keep jittering for `Gardenlet` spec updates. The `Seed` spec is updated only after the `Gardenlet` has reported it is reconciled, and an immediate rollout can be triggered via an annotation.
- 💬 **Key Discussion Points:**
  - Tim Ebert questioned the indirection between the `Gardenlet` object and the `Seed` spec and proposed single-purpose objects. Each would be reconciled by exactly one controller, with `ManagedSeed` as a higher-level orchestrator reconciled by the Gardener Controller Manager (GCM).
  - Rafael Franzke and Johannes Scheerer pointed out that Tim's proposal would not give the same guarantee as today's handshake, because a new `gardenlet` could run against the old `Seed` spec.
  - The group discussed rollout edge cases: a crash-looping new `gardenlet` while the old one regains the lease, an old `gardenlet` running against a new `Seed` spec, and misbehavior from a buggy feature enabled together with a hotfix.
  - Rafael Franzke noted that the second direction of the handshake (the `gardenlet` waiting for GCM to confirm the `Seed` update) had been lost from the current proposal.
  - Vladimir Nachev raised an analogy to Kubernetes `Deployment`/`Pod` and Machine Controller Manager `MachineClass` patterns, with immutable seed templates bound to `gardenlet` versions. The group did not pursue this because the `Seed` object must remain a first-class API.
  - The group compared the situation to the existing `Project` and `Garden` flow, where the controller is rolled out before new API fields are used, and concluded that waiting for the `Gardenlet` to roll out before updating the `Seed` is the usual practice.
  - Rafael Franzke noted that the owner reference means the `Gardenlet` object remains until the `Seed` is fully deleted, so no finalizer is needed.
- ➡️ **Next Steps:**
  - All participants: brainstorm if cases exist that would still require the update handshake and report them to Rafael Franzke.
  - Rafael Franzke: update the GEP document (drop the seed template, `ManagedSeed` and the handshake, and add the documentation on update order and the accepted edge case) if no such case is found.
  - Rafael Franzke: schedule another review round (or an additional meeting, depending on feedback).