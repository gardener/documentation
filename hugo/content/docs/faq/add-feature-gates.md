---
title: How do you add Kubernetes feature gates to a shoot cluster?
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


# How do you add Kubernetes feature gates to a shoot cluster?

## Adding a Feature Gate

In order to add a feature gate, add it as `enabled` to the appropriate section of the `shoot.yaml` file:

```yaml
spec:
  kubernetes:
    kubelet:
      featureGates:
        SomeKubernetesFeature: true
```

Use the section for the component whose feature gate you want to set: `kubelet`, `kubeAPIServer`, `kubeControllerManager`, `kubeScheduler`, or `kubeProxy` under `.spec.kubernetes`.

For more details, see [the example shoot.yaml file](https://github.com/gardener/gardener/blob/master/example/90-shoot.yaml).

## What is the expected downtime when updating the `shoot.yaml`?

Changing most fields does not by itself restart your workloads. Some changes do trigger a rolling update, though: changing `.spec.kubernetes.version` or kubelet settings such as feature gates replaces the worker nodes one by one. Plan such changes for a maintenance window and make sure your workloads tolerate a node drain.
