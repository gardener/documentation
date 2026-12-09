---
description: Advanced deployment and operation guidance for Gardener platform operators.
persona: Operators
title: Deploy
weight: 30
prev: false
next: false
---
<!-- BANNER:LOCAL -->

# Deploy Gardener

This section is for platform operators who deploy and maintain a Gardener landscape. If you want to create a Shoot in an existing landscape, follow [Get Started in the Cloud](/docs/getting-started/cloud/) instead.

> [!TIP]
> New to Gardener? Follow the end-to-end [Get Started journey](/docs/getting-started/) — it installs Gardener with the [Operator runbook](/docs/getting-started/install/operator/), walks through the first [Seed](/docs/getting-started/seed/), and takes you to your first [Shoot](/docs/getting-started/first-shoot/). This section is the deeper operator reference.

## Set up a landscape

Start with [Set Up a Gardener Landscape](/docs/deploy/operator-reference/setup_gardener/). It describes the building blocks and prerequisites in depth; the [Operator runbook](/docs/getting-started/install/operator/) is the step-by-step version.

## Deploy and configure components

- [Deploy Gardenlet](/docs/deploy/operator-reference/deploy_gardenlet/) to connect Seed clusters to the landscape.
- Choose a Gardenlet deployment method: [automatic](/docs/deploy/operator-reference/deploy_gardenlet_automatically/), [manual](/docs/deploy/operator-reference/deploy_gardenlet_manually/), or [through Gardener Operator](/docs/deploy/operator-reference/deploy_gardenlet_via_operator/).
- Configure [control-plane authentication](/docs/deploy/operator-reference/authentication_gardener_control_plane/), [scoped API access](/docs/deploy/operator-reference/gardenlet_api_access/), [logging](/docs/deploy/operator-reference/configuring_logging/), and [feature gates](/docs/deploy/operator-reference/feature_gates/).

## Operate and upgrade

See [Gardener monitoring](/docs/capabilities/observability/operator-reference/), [security guidance](/docs/capabilities/security/), and the [Version Skew Policy](/docs/deploy/operator-reference/version_skew_policy/). For historical v0-to-v1 upgrades, use the [migration guide](/docs/deploy/operator-reference/migration_v0_to_v1_source_file/).

## Deeper operational topics

The [Gardener reference](/docs/deploy/gardener-reference/) covers in-depth operational topics such as [managed Seeds](/docs/deploy/gardener-reference/managed_seed/), [Seed settings](/docs/deploy/gardener-reference/seed_settings/), [Garden disaster recovery](/docs/deploy/gardener-reference/disaster_recovery_garden/), and [upgrading Gardener](/docs/deploy/gardener-reference/upgrade-gardener/).

The full [deployment reference](/docs/deploy/operator-reference/) includes image configuration and other advanced topics.
