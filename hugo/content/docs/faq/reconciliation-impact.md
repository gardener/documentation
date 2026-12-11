---
title: Reconciliation
prev: false
next: false
---
<!-- BANNER:LOCAL -->
<!--
   █▀█ █▄▀
   █ █ █▀▄
   ▀▀▀ ▀ ▀

   ┌────────────────────────────────────────────────┐
   │  LOCAL FILE — maintained in gardener/            │
   │  documentation.                                  │
   │                                                  │
   │  Go ahead and edit this file directly.           │
   │  Changes here are the source of truth.           │
   └────────────────────────────────────────────────┘
-->


# Reconciliation

## What happens during a reconciliation?

Gardener compares the `Shoot` specification with the actual state and runs the operations needed to converge. What that means for the cluster depends on what changed: control-plane components may restart, worker nodes may be rolled, and infrastructure or DNS records may be updated. Check the [Shoot status](/docs/capabilities/shoots/shoot_status/) for the current operation and conditions.

## How is a reconciliation triggered?

- Changing the `Shoot` specification starts a reconciliation immediately. If `.spec.maintenance.confineSpecUpdateRollout=true`, the change is applied during the next maintenance window instead.
- By default, `gardenlet` also performs regular reconciliations every `controllers.shoot.syncPeriod` (default `1h`). Operators can set `controllers.shoot.reconcileInMaintenanceOnly=true` to run these regular reconciliations only inside the maintenance window. See the [gardenlet configuration](/docs/internals/concepts/gardenlet/).
- Gardener runs one maintenance operation per day inside `.spec.maintenance.timeWindow`. It applies Kubernetes and machine-image updates, and it also performs the reconciliation when `reconcileInMaintenanceOnly` or `confineSpecUpdateRollout` is enabled.
- To trigger a reconciliation explicitly, use the `gardener.cloud/operation=reconcile` annotation. To learn how, see [Trigger shoot operations](/docs/capabilities/shoot-operations/shoot_operations/).
