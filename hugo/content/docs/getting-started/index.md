---
description: Create and connect to your first Kubernetes cluster on an existing Gardener landscape.
persona: Users
title: Get Started
weight: 10
prev: false
next: false
---
<!-- BANNER:LOCAL -->

# Get Started

There are two ways to get going: use an existing Gardener landscape (best for end users who create clusters), or run Gardener locally (best for development and evaluation).

## Before you start

- [Gardener concepts](/docs/getting-started/introduction/): why Gardener exists and how Garden, Seed, and Shoot work together.
- [Podrick and the Infinite Garden](/docs/getting-started/podrick-and-the-infinite-garden/): an illustrated walkthrough of how Gardener works.

## Option 1: Use a Gardener landscape

You need access to your organization's Gardener landscape to create a Kubernetes cluster, called a **Shoot**. If you need access, ask your landscape operator for the Garden API endpoint, a kubeconfig, and permission to use a project.

1. Check the [quickstart prerequisites](/docs/getting-started/cloud/) for access, infrastructure credentials, and tools.
2. [Set up your project](/docs/getting-started/cloud/project/) or use one your organization has already assigned to you.
3. [Create a Shoot cluster](/docs/getting-started/cloud/create-shoot/) using your project's infrastructure settings.
4. [Get the Shoot kubeconfig](/docs/getting-started/cloud/get-kubeconfig/) and connect with `kubectl`.

You can also work with projects and clusters in the [Gardener Dashboard](/docs/dashboard/). For ongoing tasks, see [Manage and troubleshoot clusters](/docs/guides/).

## Option 2: Run Gardener locally

Prefer to try Gardener on your own machine? [Get started locally](/docs/getting-started/local/) runs Gardener on a local Kubernetes-in-Docker cluster for development and evaluation. It requires the Gardener source code, Docker, and a machine with at least 8 CPUs, 16 GiB memory, and 120 GiB disk.

If you are responsible for running a shared landscape, see [Deploy Gardener](/docs/deploy/). For work on Gardener's source code, see the [Developer Starter Kit](/contribute/developer-starter-kit/).
