---
description: Work with your Gardener landscape day to day — gardenctl, the Dashboard, and the Garden API.
persona: Operators
title: Operate Your Garden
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

# Operate Your Garden

Once Gardener is installed and at least one [Seed](/docs/getting-started/seed/) is registered, the virtual Garden cluster is where day-to-day landscape work happens: creating Seeds, `CloudProfile`s, and `Shoot`s, and watching the system's health. You have three ways to interact with it.

## gardenctl — the CLI (recommended)

[gardenctl](/docs/guides/gardenctl/) is the command-line client for operating one or many landscapes: target a garden, seed, or shoot, fetch kubeconfigs, configure cloud-provider CLIs, and SSH to nodes.

```bash
# install (Homebrew; pulls gardenlogin, the kubectl auth plugin, with it)
brew trust --formula gardener/tap/gardenlogin
brew install gardener/tap/gardenctl-v2

# register your garden (identity from the cluster-identity configmap of the virtual garden)
export KUBECONFIG=virtual-garden.kubeconfig
cluster_identity=$(kubectl -n kube-system get configmap cluster-identity -ojsonpath={.data.cluster-identity})
gardenctl config set-garden "$cluster_identity" --kubeconfig "$KUBECONFIG"

# target a shoot and point kubectl at it
gardenctl target --garden my-garden --project my-team --shoot my-shoot
eval "$(gardenctl kubectl-env bash)"
kubectl get nodes
```

Add `source <(gardenctl rc bash)` to your shell profile for completions and convenience aliases. The full command reference is in the [gardenctl documentation](/docs/guides/gardenctl/).

## The Gardener Dashboard

The [Dashboard](/docs/dashboard/) is a web UI for projects, Shoots, and Seeds: create clusters, watch their status, inspect logs, and open a terminal. It is deployed with your landscape when enabled in the `Garden` resource (`.spec.virtualCluster.gardener.gardenerDashboard`).

## kubectl against the Garden API

The `gardener-apiserver` is registered with the virtual Garden's kube-apiserver through an APIService, so plain `kubectl` (with the virtual-Garden kubeconfig) works for most Gardener resources:

```bash
kubectl get shoots
kubectl get seeds
kubectl get projects
kubectl -n garden-myteam get shoot my-shoot -o yaml
```

Field-level details are in the [Gardener API Reference](/docs/internals/api-reference/).

## Watch the landscape

The operator deploys a monitoring stack into the `garden` namespace of the runtime cluster: Prometheus (short- and long-term), [Plutono](https://github.com/credativ/plutono) for dashboards, Vali for logs, and Alertmanager. Operator-oriented alerting and monitoring is documented in [Landscape Monitoring](/docs/capabilities/observability/operator-reference/).

## Key resources at a glance

| Resource | Where | Purpose |
| --- | --- | --- |
| `Garden` | runtime cluster (cluster-scoped) | The landscape itself (operator configuration) |
| `Extension` | runtime cluster | Which extensions are deployed and registered |
| `Seed` | virtual garden | A cluster that hosts Shoot control planes |
| `CloudProfile` | virtual garden | What Shoots may use: versions, machine images, machine types, regions |
| `Shoot` | virtual garden, in a project namespace | A Kubernetes cluster |
| `Project` | virtual garden | Groups Shoots and manages access — see [Projects](/docs/capabilities/projects/) |
| `Gardenlet` / `ManagedSeed` | virtual garden, `garden` ns | Unmanaged / managed Seed registration |

## Where things go wrong

- `Garden` stuck reconciling: `kubectl describe garden garden` plus operator logs (`kubectl -n garden logs deploy/gardener-operator`).
- `Seed` not ready: check the `Gardenlet`/`ManagedSeed` status and the gardenlet logs in the seed cluster.
- `Shoot` stuck: its `status.lastOperation` names the failing sub-operation — see [Manage your Shoot](/docs/getting-started/manage/#fix-it).
