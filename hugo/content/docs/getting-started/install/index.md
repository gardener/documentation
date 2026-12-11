---
description: Deploy Gardener into your own Kubernetes cluster with the Gardener Operator, or run it locally with Docker.
persona: Operators
title: Install Gardener
weight: 10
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

# Install Gardener

Gardener runs inside a regular Kubernetes cluster (the **runtime cluster**) and manages the rest for you: it hosts the *virtual Garden* cluster — the management plane where `Shoot` and `Seed` resources live — and connects the Seed clusters that provide capacity for your clusters.

There are two ways to get a running Gardener:

| Path | When to use it | Guide |
| --- | --- | --- |
| **Your own cluster (recommended)** | You have a Kubernetes cluster — managed (EKS, GKE, OpenShift, ...) or self-managed — where Gardener can run. This is the production-oriented path. | [Install with the Gardener Operator](/docs/getting-started/install/operator/) |
| **Local, on your machine** | You want to evaluate or develop against Gardener on your laptop. Everything runs in Docker (KinD). Needs roughly 8 CPUs, 16 GiB memory, and 120 GiB of disk. | [Run Gardener locally](/docs/getting-started/local/setup/) |

Both paths follow the same logical steps:

1. Deploy the **Gardener Operator** into the runtime cluster.
2. Register the **extensions** Gardener needs — your infrastructure provider, an operating system, a network plugin.
3. Create a **`Garden`** resource — the operator then bootstraps the virtual Garden cluster (etcd, kube-apiserver, gardener-apiserver).
4. **Connect** to the virtual Garden and register your first [Seed](/docs/getting-started/seed/).

## Prerequisites

Before you start, make sure you have:

- **A runtime cluster.** An existing Kubernetes cluster you can administer. A handful of nodes, ideally spread over at least three availability zones, is a good target for a highly available setup.
- **A DNS zone.** The Garden API is exposed through a load balancer and discovered via DNS. You need a domain (for example `garden.example.com`) where `A` records can be created — ideally one that Gardener can manage automatically through a DNS provider extension.
- **Object storage for backups.** The virtual Garden's etcd is continuously backed up (via [etcd-druid](https://github.com/gardener/etcd-druid)). Pick a bucket on your infrastructure (S3, GCS, Swift, Blob, ...). Strongly recommended for anything beyond a toy setup.
- **TLS certificates.** The Garden API needs a trusted certificate. The recommended way is the [certificate service extension](https://github.com/gardener/gardener-extension-shoot-cert-service), which automates issuance and renewal; you can also bring your own certificates.
- **Your provider extension.** One per cloud or infrastructure you want to use — the per-provider [Seed guides](/docs/getting-started/seed/) include the ready-to-adapt manifests.

> [!TIP]
> The operator does the heavy lifting: it deploys etcd, the virtual Garden control plane, the Istio ingress gateway, the VPA, and the observability stack for you. Your job is to describe the target state in a few resources — that is exactly what the [runbook](/docs/getting-started/install/operator/) walks you through.

## What the operator deploys

For orientation, this is what you get once the `Garden` resource is reconciled:

- `virtual-garden-kube-apiserver` + `virtual-garden-kube-controller-manager` — the nodeless virtual Garden cluster
- `virtual-garden-etcd-main` / `virtual-garden-etcd-events` — managed by etcd-druid, with continuous backups
- `gardener-apiserver`, `gardener-controller-manager`, `gardener-scheduler`, `gardener-admission-controller`
- An Istio ingress gateway that exposes the Garden API, plus the observability stack (Prometheus, Plutono, Vali, ...)

The full component reference lives in the [Gardener Operator documentation](/docs/internals/concepts/operator/).

## After installing

- [Set up your first Seed](/docs/getting-started/seed/) — until a Seed is registered, the landscape cannot host any cluster.
- [Operate your Garden](/docs/getting-started/garden/) — how to work with the landscape day to day.
