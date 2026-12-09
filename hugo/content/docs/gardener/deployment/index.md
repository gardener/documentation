---
local: true
description: Deployment and configuration guidance for Gardener platform operators. End users should start with the Getting Started journey.
persona: Operators
title: Deployment for Operators
weight: 20
editLink: false
prev: false
next: false
---
<!-- BANNER:LOCAL -->
<!--
   █▀█ █▄▀
   █ █ █▀▄
   ▀▀▀ ▀ ▀

   ┌────────────────────────────────────────────────┐
   │  LOCAL FILE — maintained in gardener/          │
   │                                                │
   │  Go ahead and edit this file directly.         │
   │  Changes here are the source of truth.         │
   └────────────────────────────────────────────────┘
-->

# Deployment for Operators

This section is for people setting up or operating a Gardener landscape. **If you are trying Gardener as a cluster user, you do not need to deploy Gardener.** Start with the [Getting Started journey](/docs/getting-started/) to learn the concepts, create a project and Shoot in an existing landscape, and connect to the cluster.

## Choose your path

<CardGrid :cards="[
{
title: 'I want to use Gardener',
details: 'Follow the user journey to create a Shoot in a landscape that is already available to you.',
link: '/docs/getting-started/'
},
{
title: 'I operate a Gardener landscape',
details: 'Review the landscape setup building blocks and prerequisites. This is not a complete installation runbook.',
link: '/docs/deploy/operator-reference/setup_gardener/'
},
{
title: 'I am developing Gardener',
details: 'Run a local development setup from the Gardener source code. This is not a production deployment.',
link: '/docs/deploy/operator-reference/getting_started_locally/'
}
]"/>

## Operator reference

### Deploy Gardenlets

Deploy and manage Gardenlets with the [overview](/docs/deploy/operator-reference/deploy_gardenlet/), or choose a method: [automatically](/docs/deploy/operator-reference/deploy_gardenlet_automatically/), [manually](/docs/deploy/operator-reference/deploy_gardenlet_manually/), or [via Gardener Operator](/docs/deploy/operator-reference/deploy_gardenlet_via_operator/).

### Configure and secure a landscape

- [Authentication for the Gardener control plane](/docs/deploy/operator-reference/authentication_gardener_control_plane/).
- [Scoped API access for Gardenlets and extensions](/docs/deploy/operator-reference/gardenlet_api_access/).
- [Configure logging](/docs/deploy/operator-reference/configuring_logging/).
- [Feature gates](/docs/deploy/operator-reference/feature_gates/).
- [Image vector](/docs/deploy/operator-reference/image_vector/).
- [Secret Binding Provider Controller](/docs/deploy/operator-reference/secret_binding_provider_controller/).

### Upgrade and compatibility

- [Version skew policy](/docs/deploy/operator-reference/version_skew_policy/).
- [Migration from Gardener v0 to v1](/docs/deploy/operator-reference/migration_v0_to_v1_source_file/).

