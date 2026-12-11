---
description: Run Gardener locally for development and evaluation.
persona: Developers
title: Deploy Gardener Locally
weight: 10
prev: false
next: false
---
<!-- BANNER:LOCAL -->

# Deploy Gardener Locally

This path deploys Gardener on a local Kubernetes-in-Docker cluster. It is for development and evaluation, not for creating a production Gardener landscape or for a quick end-user trial.

## Prerequisites

- Docker with at least 8 CPUs, 16 GiB memory, and 120 GiB disk available.
- The Gardener source code and its development tools.
- Familiarity with Kubernetes and `kubectl`.

Running additional Shoot clusters requires more resources. On macOS, the local environment uses Docker Desktop.

## Follow the deployment steps

Use the [detailed local deployment guide](/docs/deploy/operator-reference/getting_started_locally/) for the supported KinD, Garden, Seed, and Shoot setup steps.

If you want to create a Kubernetes cluster on a cloud provider through an existing Gardener landscape, follow [Get Started with Cloud Infrastructure](/docs/getting-started/cloud/) instead. To deploy and operate a shared Gardener landscape, see [Deploy Gardener](/docs/deploy/). For the broader development environment and contribution workflow, see the [Developer Starter Kit](/contribute/developer-starter-kit/).
