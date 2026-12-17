---
title: 'GEP-0080: Introduce `GardenState` resource for `Garden` restoration'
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



# GEP-0080: Introduce `GardenState` resource for `Garden` restoration

- 📌 **GEP Tracking Issue:** https://github.com/gardener/enhancements/issues/80
- 📖 **GEP Link:** https://github.com/gardener/enhancements/pull/88
- ✍🏻 **Author(s):** [@LucaBernstein](https://github.com/LucaBernstein) (Luca Bernstein)
- 🗓️ **Presentations:** 2026-12-17, 10:00 - 11:00 Europe/Berlin
- 🎥 **Recording:** https://youtu.be/xa_9uADMDZU
- 👨‍⚖️ **Decisions:**
  - Agreed to deduplicate resources that appear under multiple keys (e.g., via `status.resources` and the persist label or garden references), preferably at save time, where the UID is available to confirm they are the same object.
  - Agreed to add a UID status field to the `Garden`, similar to the one on `Shoot` status. It is set when the operator starts reconciling the garden, and the backup bucket component reads it instead of `metadata.uid`. The field is restored together with the restore operation and credentials rotation status. No special bucket-name handling or bucket-name status field is needed.
  - Agreed to introduce the UID status field right away, before the feature gate graduates, so that existing gardens already have it set.
  - Agreed to add a constraint, for both `Shoot` and `Garden`, that is set only when the state-sync controller fails. Nothing is written on success or when the controller is disabled.
  - Agreed to add a `Migrate` operation on the `Garden` that gracefully shuts down components, takes a controlled etcd snapshot, and performs a final state recomputation. This supports planned migrations of the garden runtime. Pause/resume is out of scope; the old cluster can be restored from the state if needed.
  - Agreed to document which components must be stopped or blocked on the source landscape before a restore (for example, by blocking access or credentials), since a general guideline for ungraceful disaster scenarios is not feasible.
  - Agreed that dry-run restores and restoring into a new landscape without affecting the source are out of scope for this GEP. The GEP states that landscape operators should run disaster recovery drills on dedicated non-productive or staging landscapes.
- 💬 **Key Discussion Points:**
  - Tim Ebert raised that `status.resources` entries may duplicate resources persisted via the persist label or garden references. The API field docs and the control plane migration docs contradict each other on whether referenced resources belong there.
  - Whether to default the bucket name in the spec was discussed and dropped, because the UID is not available in mutating admission on creation. A UID status field was chosen instead.
  - Tim Ebert noted that failed state sync is currently observable only via events and metrics, unlike conditions and constraints. Plamen Kokanov favored a constraint, and Rafael Franzke agreed it fits the purpose of constraints.
  - Johannes Scheerer questioned whether the proposal covers testing a restore of a productive landscape without affecting the source (DNS, backups, etcd backups). Luca Bernstein viewed dry-run restores as out of scope, and Rafael Franzke warned that deferred work rarely gets done.
  - Tim Ebert asked how a planned migration between runtimes would work. The group discussed a graceful shutdown with snapshot as an automated alternative to a manual guide, and Luca Bernstein noted it may be rarely used and would need continuous testing.
  - Vladimir Nachev noted that owner references are not preserved and that some controllers behave differently depending on them. Restoring them directly would risk garbage collection, so he suggested recreating resources and then setting owner references with the new UIDs.
  - Johannes Scheerer pointed out that in real disasters, such as partial availability zone outages, deleting the old cluster may not be possible.
- ➡️ **Next Steps:**
  - Luca Bernstein (GEP author) to update the GEP with the UID status field, the failure constraint, the `Migrate` operation, and documentation of the source-shutdown steps.
  - Luca Bernstein to address Vladimir Nachev's owner-reference concern in the GEP (recreate resources, then set owner references with the new UIDs).
  - All to refine the GEP document until all feedback is addressed, then merge it and start implementation.