---
title: Relocating etcd Backup Buckets to a New Provider or Region
linkTitle: Relocating etcd Backup Buckets to a New Provider or Region
newsSubtitle: 'December 09, 2026'
publishdate: 2026-12-09T00:00:00.000Z
authors:
  - avatar: 'https://avatars.githubusercontent.com/jan-meis'
    login: jan-meis
    name: Jan Meis
tags:
  - feature-announcement
  - storage
  - etcd
aliases:
  - /blog/2026/12/09/relocating-etcd-backup-buckets-to-a-new-provider-or-region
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


# Relocating etcd Backup Buckets to a New Provider or Region

Every `Seed` and every virtual garden can back up its etcd data to a `BackupBucket`. Until now, the backup configuration was effectively fixed once chosen: the provider and region of a `BackupBucket` are immutable, and so was the backup configuration of the `Seed` or `Garden` itself. Operators who wanted to move their etcd backups — for example to a different region for data residency reasons, or to a different infrastructure provider altogether — had no straightforward way to do so.

With Gardener `v1.156`, the backup target of a `Seed`, a virtual `Garden`, or a self-hosted `Shoot` can now be relocated.

## How It Works

The `BackupBucket` resource itself stays immutable. Instead of changing an existing bucket, relocation creates a **new** `BackupBucket` alongside the old one. To trigger it, an operator changes the `backup` configuration:

- The `bucketName` field **must** be changed — it is what distinguishes the new bucket from the old one. Note that some providers require bucket names to be globally unique, e.g. a UUID.
- The `provider` and `region` fields can optionally be changed on top of that.

Because moving backups is not something that should happen by accident, the change has to be confirmed explicitly with an annotation:

```yaml
confirmation.gardener.cloud/change-backup: "true"
```

Without it, the update is rejected because the field is immutable.

## Where to Make the Change

Where the backup configuration and the annotation live depends on how the cluster is managed. For seeds, what matters is where gardenlet's configuration is managed.

| Scenario | Resource or configuration to update | Backup configuration path | Confirmation annotation path |
| --- | --- | --- | --- |
| Seed managed through a `ManagedSeed` | `ManagedSeed` | `.spec.gardenlet.config.seedConfig.spec.backup` | `.spec.gardenlet.config.seedConfig.metadata.annotations` |
| Seed managed through a `Gardenlet` resource | `Gardenlet` | `.spec.config.seedConfig.spec.backup` | `.spec.config.seedConfig.metadata.annotations` |
| Seed with a manually deployed gardenlet without self-upgrades | gardenlet Helm values | `.config.seedConfig.spec.backup` | `.config.seedConfig.metadata.annotations` |
| Virtual garden | `Garden` | `.spec.virtualCluster.etcd.main.backup` | `.metadata.annotations` |
| Self-hosted shoot | `Shoot` | `.spec.provider.workers[].controlPlane.backup` | `.metadata.annotations` |

Do not edit the configuration directly in the `Seed` resource — those changes would conflict with the configuration in the managing resource.

## Propagation of the Change

For a `Seed` managed through a `ManagedSeed` or `Gardenlet`, gardenlet picks up the updated configuration, updates the `Seed`, and reconciles the new `BackupBucket`. For a manually deployed gardenlet without self-upgrades, the Helm chart has to be redeployed with the updated values. For a virtual garden, `gardener-operator` reconciles the new backup target from the updated `Garden`.

The etcd instances switch to the new bucket on the next `Shoot` or `Garden` reconciliation. Changing the backup configuration of a seed does not trigger `Shoot` reconciliations automatically, while for a self-hosted `Shoot` the change itself triggers a reconciliation.

## Cleaning Up the Old Bucket

Old backups are **not** migrated to the new bucket, and the old bucket is not deleted automatically. Removing it is a deliberate operator decision. It is strongly advised to wait until all shoots of the seed have been reconciled successfully at least once and have written a new backup snapshot to the new bucket. Backup retention obligations may also require keeping the old bucket for a while — and buckets under a locked retention policy cannot be deleted before that period expires.

## Mind the Risks

Relocation rolls the etcd `Pod`. In the rare case that its data is corrupted in the process while the new backup location does not contain any snapshots yet, recovery could bootstrap an empty database. The risk is highest for standalone (non-HA) etcd; an HA etcd setup makes the operation considerably safer. The documentation describes how to recover by restoring the complete old backup configuration — it is worth reading before relocating production backups.

## Learn More

- [Documentation: Relocating a Backup Bucket](/docs/gardener/relocating-backup-buckets/)
- [Recording of the demo in the Gardener Review Meeting (`v1.156`)](https://youtu.be/Mxt93oAHImk?t=1264)
- [Pull request gardener/gardener#16127](https://github.com/gardener/gardener/pull/16127)
- [Issue gardener/gardener#13579](https://github.com/gardener/gardener/issues/13579)
- [2026 Review Meetings](https://gardener.cloud/community/review-meetings/2026-reviews/)
