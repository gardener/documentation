---
description: Install Gardener on your own infrastructure, register a Seed, and create and manage your first Shoot.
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

Gardener is a Kubernetes-native platform for creating and operating Kubernetes clusters — called **Shoots** — on any supported infrastructure. This path takes you from an empty Kubernetes cluster to a running landscape where you create and manage clusters.

![Gardener setup](/docs/gardener/deployment/content/gardener-setup.png)

## The journey

| Step | What you do | You end up with |
| --- | --- | --- |
| 1. [Gardener concepts](/docs/getting-started/introduction/) | Learn the Garden, Seed, and Shoot model | ~10 minutes of context, no setup needed |
| 2. [Install Gardener](/docs/getting-started/install/) | Deploy the Gardener Operator into your own cluster — or run everything locally | A virtual Garden cluster (the management plane) |
| 3. [Set up your first Seed](/docs/getting-started/seed/) | Register a cluster as a Seed on AWS, GCP, OpenStack, or Azure | A landscape that can host control planes |
| 4. [Operate your Garden](/docs/getting-started/garden/) | Work with gardenctl, the Dashboard, and the Garden API | Day-to-day control over the landscape |
| 5. [Create your first Shoot](/docs/getting-started/first-shoot/) | Define a cluster, create it, connect to it | Your first Kubernetes cluster |
| 6. [Manage your Shoot](/docs/getting-started/manage/) | Updates, scaling, maintenance, troubleshooting | A cluster that keeps working |

## Alternative: use an existing landscape

If you don't want to operate Gardener yourself, someone in your organization may already run a landscape. In that case, skip straight to [using a Gardener landscape](/docs/getting-started/cloud/): you get a Garden kubeconfig and access to a project, and you create clusters there without running any of Gardener's components.

## What you need

- A Kubernetes cluster to run Gardener on (the *runtime cluster*) — or a machine with Docker for the [local setup](/docs/getting-started/local/).
- A DNS zone you (or your operator) can manage.
- An object-storage account (S3, GCS, Swift, Blob, ...) for control-plane backups.
- A cloud account on the infrastructure where your clusters should run.

Each step above lists its own detailed prerequisites.
