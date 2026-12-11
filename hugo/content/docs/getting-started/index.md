---
description: Create a Shoot on an existing Gardener landscape, or build and operate your own — starting with the concepts.
persona: Users
title: Get Started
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

# Get Started

Gardener is a Kubernetes-native platform for creating and operating Kubernetes clusters — called **Shoots** — on any supported infrastructure. If you want to run a cluster, the fastest route is an existing Gardener landscape: you get access to a project and create your first Shoot without operating any of Gardener's components yourself. Running your own landscape is the [Operator Quickstart](#operator-quickstart) journey.

- **Your organization already runs a landscape** — the primary path: [Using a Gardener landscape](/docs/getting-started/cloud/): get a Garden kubeconfig, join a project, and create clusters there.
- **You want to understand what Gardener does** — start with [Gardener concepts](/docs/getting-started/introduction/): the Garden, Seed, and Shoot model in about 10 minutes, no setup required.
- **You want to operate a landscape yourself** — [Operator Quickstart](#operator-quickstart): install Gardener, register a Seed, and run your own environment, on real clusters or a [local Docker setup](/docs/getting-started/local/setup/).

![Gardener setup](/docs/gardener/deployment/content/gardener-setup.png)

## Your first Shoot on an existing landscape

| Step | What you do | You end up with |
| --- | --- | --- |
| 1. [Gardener concepts](/docs/getting-started/introduction/) | Learn the Garden, Seed, and Shoot model | ~10 minutes of context, no setup needed |
| 2. [Get access to a project](/docs/getting-started/cloud/project/) | Create or join a project in the [Dashboard](/docs/dashboard/working-with-projects/) | A project with permission to create Shoots |
| 3. [Create a Shoot](/docs/getting-started/cloud/create-shoot/) | Define and create a cluster in your project | A Shoot being deployed |
| 4. [Get the kubeconfig](/docs/getting-started/cloud/get-kubeconfig/) | Connect and verify with `kubectl get nodes` | A running Kubernetes cluster you can use |

Every step is self-contained in [Using a Gardener landscape](/docs/getting-started/cloud/).

<a id="operate-a-landscape"></a>

## Operator Quickstart

For platform operators: build and run a landscape yourself, from an empty Kubernetes cluster (or a [local Docker setup](/docs/getting-started/local/setup/)) to a running environment.

| Step | What you do | You end up with |
| --- | --- | --- |
| 1. [Install Gardener](/docs/getting-started/install/) | Deploy the Gardener Operator into your own cluster — or run everything locally | A virtual Garden cluster (the management plane) |
| 2. [Set up your first Seed](/docs/getting-started/seed/) | Register a cluster as a Seed on AWS, GCP, OpenStack, or Azure | A landscape that can host control planes |
| 3. [Operate your Garden](/docs/getting-started/garden/) | Work with gardenctl, the Dashboard, and the Garden API | Day-to-day control over the landscape |
| 4. [Create your first Shoot](/docs/getting-started/first-shoot/) | Define a cluster, create it, connect to it | Your first Kubernetes cluster |
| 5. [Manage your Shoot](/docs/getting-started/manage/) | Updates, scaling, maintenance, troubleshooting | A cluster that keeps working |

## What you need

To use an existing landscape (the primary path), you need:

- Access to a Gardener landscape — a Garden kubeconfig or Dashboard login from your landscape operator.
- A project with permission to create Shoots — see [Get access to a project](/docs/getting-started/cloud/project/).
- `kubectl`; for convenient Shoot access, `gardenctl` and `gardenlogin`.

If you operate your own landscape, you will need:

- A Kubernetes cluster to run Gardener on (the *runtime cluster*) — or a machine with Docker for the [local setup](/docs/getting-started/local/setup/).
- A DNS zone you (or your operator) can manage.
- An object-storage account (S3, GCS, Swift, Blob, ...) for control-plane backups.
- A cloud account on the infrastructure where your clusters should run.

Each step above lists its own detailed prerequisites.
