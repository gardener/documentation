---
description: Choose your entry point to Gardener — learn the concepts, use an existing landscape, or build your own environment — then create your first Shoot.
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

Gardener is a Kubernetes-native platform for creating and operating Kubernetes clusters — called **Shoots** — on any supported infrastructure. Depending on your situation, you have three entry points:

- **You want to understand what Gardener does** — start with [Gardener concepts](/docs/getting-started/introduction/): the Garden, Seed, and Shoot model in about 10 minutes, no setup required.
- **Your organization already runs a landscape** — the shortest path to your first Shoot is [Using a Gardener landscape](/docs/getting-started/cloud/): you get a Garden kubeconfig and access to a project, and you create clusters there without operating any of Gardener's components yourself.
- **You want to build an environment yourself** — follow [the journey](#the-journey) below, from an empty Kubernetes cluster (or a [local Docker setup](/docs/getting-started/local/)) to a running landscape where you create and manage clusters.

![Gardener setup](/docs/gardener/deployment/content/gardener-setup.png)

## The journey

| Step | What you do | You end up with |
| --- | --- | --- |
| 1. [Gardener concepts](/docs/getting-started/introduction/) | Learn the Garden, Seed, and Shoot model | ~10 minutes of context, no setup needed |
| 2. [Install Gardener](/docs/getting-started/install/) | Deploy the Gardener Operator into your own cluster — or run everything locally | A virtual Garden cluster (the management plane) |
| 3. [Set up your first Seed](/docs/getting-started/seed/) | Register a cluster as a Seed on AWS, GCP, OpenStack, or Azure | A landscape that can host control planes |
| 4. [Create your first Shoot](/docs/getting-started/first-shoot/) | Define a cluster, create it, connect to it | Your first Kubernetes cluster |
| 5. [Operate your Garden](/docs/getting-started/garden/) | Work with gardenctl, the Dashboard, and the Garden API | Day-to-day control over the landscape |
| 6. [Manage your Shoot](/docs/getting-started/manage/) | Updates, scaling, maintenance, troubleshooting | A cluster that keeps working |

## What you need

If you build your own environment, you will need:

- A Kubernetes cluster to run Gardener on (the *runtime cluster*) — or a machine with Docker for the [local setup](/docs/getting-started/local/).
- A DNS zone you (or your operator) can manage.
- An object-storage account (S3, GCS, Swift, Blob, ...) for control-plane backups.
- A cloud account on the infrastructure where your clusters should run.

Each step above lists its own detailed prerequisites.
