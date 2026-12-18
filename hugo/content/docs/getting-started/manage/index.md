---
description: Keep your Shoot healthy — updates, scaling, maintenance, networking, and troubleshooting.
persona: Users
title: Manage Your Shoot
weight: 30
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

# Manage Your Shoot

Your Shoot is up. This page is the map for everything you will do to keep it running: the deep content lives in [Cluster Capabilities](/docs/capabilities/) and [Manage & Troubleshoot Clusters](/docs/guides/); here is how it fits together.

## Keep it up to date

- [Shoot operations](/docs/capabilities/shoot-operations/) — Kubernetes version upgrades, worker-pool updates, in-place vs. rolling updates.
- [Supported versions](/docs/capabilities/shoot-operations/supported_k8s_versions/) — which Kubernetes and machine-image versions are supported.
- [Maintenance windows](/docs/capabilities/shoots/shoot_maintenance/) — Gardener performs updates automatically within the window you configured on the `Shoot`.

## Scale it

- [Autoscaling](/docs/capabilities/autoscaling/) — cluster autoscaler and VPA for workers, HPA for your workloads.
- Worker pools — add, remove, or resize pools in `spec.provider.workers`; changes are applied in-place where possible, otherwise via a rolling update.

## Configure it

- [Networking](/docs/capabilities/networking/) — DNS, exposure classes, and common network configurations.
- [Security and compliance](/docs/capabilities/security/) — hardening, access restrictions, compliance add-ons.
- [The full Shoot reference](/docs/capabilities/shoots/) — hibernation, limits, scheduling profiles, workerless mode, machine preservation.

## Watch it

- [Shoot status](/docs/capabilities/shoots/shoot_status/) — the conditions and last-operation fields to read when something moves.
- [Observability](/docs/capabilities/observability/) — per-Shoot logging, metrics, and dashboards.
- [Landscape monitoring](/docs/capabilities/observability/operator-reference/) — operator-level alerting and connectivity.

## Fix it

- [FAQ](/docs/guides/faq/) and [common pitfalls](/docs/guides/common-pitfalls/) — the most frequent "why is this failing" questions.
- [Monitor and troubleshoot](/docs/guides/monitoring-and-troubleshooting/) — where to look when a Shoot or its control plane misbehaves.
- [High availability](/docs/guides/high-availability/) — control-plane HA and failure tolerance, if your Shoot needs it.
