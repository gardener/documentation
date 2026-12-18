---
description: Find infrastructure providers, networking, operating-system, runtime, and service integrations.
persona: Operators
title: Integrations
weight: 70
prev: false
next: false
---
<!-- BANNER:LOCAL -->

# Integrations

Gardener uses extensions to connect a landscape to infrastructure providers and optional services. Which integrations you can use depends on what the landscape operator has installed and configured.

## Infrastructure and cluster foundations

- [Infrastructure providers](/docs/integrations/extensions/infrastructure-extensions/) integrate cloud and infrastructure platforms.
- [Networking extensions](/docs/integrations/extensions/network-extensions/) provide cluster networking implementations.
- [Operating-system extensions](/docs/integrations/extensions/os-extensions/) provide node operating systems.
- [Container-runtime extensions](/docs/integrations/extensions/container-runtime-extensions/) provide supported runtimes.

## Optional services

Browse [other extensions](/docs/integrations/extensions/others/) for DNS, certificates, auditing, registry caching, and additional Shoot services.

For the API contracts used to develop an integration, see [Internals: Extensions](/docs/internals/extensions/). To request an integration in an existing landscape, contact its operator.
