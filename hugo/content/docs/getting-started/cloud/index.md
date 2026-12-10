---
description: Create and connect to a Gardener Shoot using a supported cloud infrastructure provider.
persona: Users
title: Use Gardener with Cloud Providers
weight: 10
prev: false
next: false
---
<!-- BANNER:LOCAL -->

# Get Started with Cloud Infrastructure

Gardener creates Kubernetes clusters called **Shoots** on supported infrastructure providers such as AWS, Azure, and Google Cloud. You need access to an existing Gardener landscape; an operator must configure the provider and grant you access to its Garden API.

> [!TIP]
> You don't have an existing landscape? The [Operate a Landscape](/docs/getting-started/#operate-a-landscape) journey installs Gardener on your own infrastructure and registers your first Seed.

## What you need

- A Garden kubeconfig and permission to create Shoots in a project.
- A provider, region, and infrastructure credential binding enabled by the landscape operator.
- `kubectl`; for convenient Shoot access, install `gardenctl` and `gardenlogin`.

The landscape operator can tell you which providers and regions are available. Gardener uses cloud provider extensions and configured profiles; the options are specific to that landscape.

## Create and connect

1. Learn the [Gardener concepts](/docs/getting-started/introduction/): Garden, Seed, and Shoot.
2. [Create a project](/docs/dashboard/working-with-projects/) if you do not already have access to one — the Dashboard tutorial walks through the flow; via CLI, a project is a [`Project` resource](/docs/getting-started/cloud/project/) that you apply with `kubectl`. If you have neither a project nor permission to create one, ask your landscape's owner — project membership is how access to a landscape is granted.
3. [Create a Shoot](/docs/getting-started/cloud/create-shoot/) in your project using the Gardener API.
4. Wait until the Shoot reports that it is healthy and ready.
5. [Get its kubeconfig](/docs/getting-started/cloud/get-kubeconfig/) and verify access with `kubectl get nodes`.

The **Garden kubeconfig** manages Gardener resources. The **Shoot kubeconfig** manages workloads in your Kubernetes cluster. Treat both as credentials.
