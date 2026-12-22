---
title: How do you configure Multi-AZ worker pools for different extensions?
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


# How do you configure Multi-AZ worker pools for different extensions?

Configuration of Multi-AZ worker pools depends on the infrastructure.

The zone distribution for the worker pools can be configured generically across all infrastructures. You can find provider-specific details in the `InfrastructureConfig` section of each extension provider repository:

* [AWS](/docs/integrations/extensions/infrastructure-extensions/gardener-extension-provider-aws/usage/#infrastructureconfig) (a VPC with a subnet is required in each zone you want to support)
* [GCP](/docs/integrations/extensions/infrastructure-extensions/gardener-extension-provider-gcp/usage/#infrastructureconfig)
* [Azure](/docs/integrations/extensions/infrastructure-extensions/gardener-extension-provider-azure/usage/#infrastructureconfig)
* [AliCloud](/docs/integrations/extensions/infrastructure-extensions/gardener-extension-provider-alicloud/usage/#infrastructureconfig)
* [OpenStack](/docs/integrations/extensions/infrastructure-extensions/gardener-extension-provider-openstack/usage/#infrastructureconfig)
