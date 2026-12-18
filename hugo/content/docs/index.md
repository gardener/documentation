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

## Find your path

<CardGrid :cards="[
  {
    title: 'Evaluating Gardener',
    details: 'Start here: what Garden, Seed, and Shoot mean and how the pieces fit together — no setup required.',
    link: '/docs/getting-started/introduction/'
  },
  {
    title: 'Deploying your first environment',
    details: 'From an empty Kubernetes cluster to a running landscape: install Gardener, register a Seed, create a Shoot.',
    link: '/docs/getting-started/'
  },
  {
    title: 'Creating and operating clusters',
    details: 'Using an existing landscape: projects, Shoots, kubeconfigs, and day-to-day cluster management.',
    link: '/docs/getting-started/cloud/'
  },
  {
    title: 'Operating a Gardener landscape',
    details: 'Platform administration: deployment, configuration, Seeds, upgrades, and the operator reference.',
    link: '/docs/deploy/'
  },
  {
    title: 'Extending and contributing',
    details: 'Architecture, API reference, extension contracts, and local development.',
    link: '/docs/internals/'
  }
]"/>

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
