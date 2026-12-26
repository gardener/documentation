---
description: Understand Gardener's architecture, control-plane components, APIs, and supporting services.
persona: Developers
title: Internals
weight: 50
prev: false
next: false
---
<!-- BANNER:LOCAL -->

# Internals

Gardener is built around Kubernetes APIs and controllers. These references explain how its management plane and Shoot control planes fit together. For source code work, start with the [local development setup](/docs/getting-started/local/setup/).

## Architecture and components

- [Gardener architecture](/docs/internals/architecture/) explains the Garden, Seed, and Shoot hierarchy.
- [Control-plane components](/docs/internals/control-plane-components/) describes the components that run on a Seed.
- [Gardener concepts](/docs/internals/concepts/) covers core controllers and resources.

## APIs and supporting services

- Browse the [Gardener API reference](/docs/internals/api-reference/).
- Learn about [supporting components](/docs/internals/components/), including etcd-druid, Machine Controller Manager, and Dependency Watchdog.
- Explore [extension contracts](/contribute/build-extensions/) for the interfaces that connect provider and service implementations to Gardener.
- Work through [advanced topics](/docs/internals/advanced/) for control-plane endpoints, taints and tolerations, and Shoot cleanup.
