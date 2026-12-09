---
aliases:
  - docs/
description: Create, connect to, and manage Kubernetes clusters with Gardener.
title: Gardener Documentation
prev: false
next: false
---
<!-- BANNER:LOCAL -->

# Gardener Documentation

Create and manage Kubernetes clusters on your organization's Gardener landscape. Gardener calls each workload cluster a **Shoot**.

## Get started

If you already have Gardener access, follow these steps to create and connect to your first cluster.

<CardGrid :cards="[
  {
    title: 'Set up your project',
    details: 'Learn how projects organize cluster access, permissions, and infrastructure credentials.',
    link: '/docs/getting-started/cloud/project/'
  },
  {
    title: 'Create a Shoot cluster',
    details: 'Choose your infrastructure settings and create a cluster in your project.',
    link: '/docs/getting-started/cloud/create-shoot/'
  },
  {
    title: 'Connect with kubectl',
    details: 'Get the Shoot kubeconfig and verify access to your cluster.',
    link: '/docs/getting-started/cloud/get-kubeconfig/'
  }
]"/>

See the [quickstart prerequisites](/docs/getting-started/cloud/) if you need to check what access and tools to have ready.

## Manage and troubleshoot clusters

<CardGrid :cards="[
  {
    title: 'Manage cluster settings',
    details: 'Find guides for maintenance, Kubernetes upgrades, networking, and scaling.',
    link: '/docs/guides/'
  },
  {
    title: 'Monitor and troubleshoot',
    details: 'Investigate cluster health, inspect logs, and diagnose common problems.',
    link: '/docs/guides/monitoring-and-troubleshooting/'
  },
  {
    title: 'Use the Gardener Dashboard',
    details: 'Manage projects and clusters in the web interface or follow its kubectl setup guides.',
    link: '/docs/dashboard/'
  }
]"/>

Find quick answers in the [FAQ](/docs/guides/faq/) and look up unfamiliar terms in the [glossary](/docs/guides/glossary/).

## Platform and development

- [For platform operators](/docs/deploy/). Deploy and configure Gardener, manage Seed clusters, and plan upgrades.
- [For developers](/docs/internals/). Explore the architecture, API reference, extension contracts, and local development setup.
