---
description: Register your first Seed cluster so your Gardener landscape can host Shoot control planes.
persona: Operators
title: Set Up Your First Seed
weight: 10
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

# Set Up Your First Seed

A **Seed** is a Kubernetes cluster that hosts the **control planes** of your Shoots. Until at least one Seed is registered, your landscape cannot run any workload cluster — this is the step after [installing Gardener](/docs/getting-started/install/).

## How Seeds get registered

There are two kinds of Seeds:

**Unmanaged Seed (your first one).** A regular Kubernetes cluster that you operate yourself — it can even be the same cluster that runs Gardener (the runtime cluster). You register it by creating a **`Gardenlet`** resource in the virtual Garden cluster:

1. `gardener-operator` deploys the `gardenlet` into that cluster (into its own cluster, or into a remote cluster via a kubeconfig secret).
2. The `gardenlet` starts and creates the corresponding **`Seed`** resource in the virtual Garden, populated from the `Gardenlet`'s `seedConfig`.
3. From then on the `gardenlet` manages and upgrades itself; the operator only performs the initial deployment.

**Managed Seed (scale-out).** Once your first Seed runs, you can add further Seeds that are **themselves Shoots** — registered via a **`ManagedSeed`** resource and fully managed by Gardener. Creating a new Seed then takes minutes. See [Managed Seeds](/docs/deploy/gardener-reference/managed_seed/) for the details.

A common pattern: keep the first (unmanaged) Seed *protected* — reserved for "infrastructure" Shoots that become managed Seeds — and let user Shoots run only on the managed Seeds. That keeps your base infrastructure stable and lets you scale capacity simply by creating more managed Seeds.

## Register the first Seed (Gardenlet resource)

Create the following resource in the **virtual Garden cluster** (`garden` namespace). The example registers the runtime cluster itself as a Seed — for a separate cluster, add a `kubeconfigSecretRef` as shown below:

```yaml
apiVersion: seedmanagement.gardener.cloud/v1alpha1
kind: Gardenlet
metadata:
  name: my-seed
  namespace: garden
spec:
  deployment:
    replicaCount: 1
    helm:
      ociRepository:
        ref: <gardenlet-chart-repository>:<gardenlet-version>
  config:
    apiVersion: gardenlet.config.gardener.cloud/v1alpha1
    kind: GardenletConfiguration
    seedConfig:
      apiVersion: core.gardener.cloud/v1beta1
      kind: Seed
      metadata:
        name: my-seed
      spec:
        provider:
          type: aws                 # infrastructure where your Shoots will run
          region: eu-central-1
          zones: [eu-central-1a, eu-central-1b, eu-central-1c]
        networks:
          nodes: 10.250.0.0/16
          pods: 10.251.0.0/16
          services: 10.252.0.0/16
          shootDefaults:
            pods: 100.97.0.0/16
            services: 100.98.0.0/16
        dns:
          provider:
            type: aws-route53
            credentialsRef: {name: aws-dns-credentials, namespace: garden}
          internal:
            type: aws-route53
            domain: internal.garden.example.com
            credentialsRef: {name: aws-dns-credentials, namespace: garden}
          defaults:
          - type: aws-route53
            domain: shoot.garden.example.com
            credentialsRef: {name: aws-dns-credentials, namespace: garden}
        backup:
          provider: aws
          region: eu-central-1
          credentialsRef: {name: aws-seed-credentials, namespace: garden}
        ingress:
          domain: ingress.seed.garden.example.com
        settings:
          verticalPodAutoscaler:
            enabled: true
```

> [!NOTE]
> Plan the `networks` CIDRs carefully: they must not overlap each other or with your runtime cluster, and `shootDefaults` is what new Shoots will use by default. A complete, ready-to-adapt example is in the [Gardener repository](https://github.com/gardener/gardener/blob/master/example/55-gardenlet.yaml).

To register a **different cluster** as the Seed, create a kubeconfig secret and reference it:

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: remote-cluster-kubeconfig
  namespace: garden
type: Opaque
data:
  kubeconfig: base64(kubeconfig-of-the-cluster-that-becomes-the-seed)
---
apiVersion: seedmanagement.gardener.cloud/v1alpha1
kind: Gardenlet
metadata:
  name: my-seed
  namespace: garden
spec:
  kubeconfigSecretRef:
    name: remote-cluster-kubeconfig
  # ... rest as above
```

> [!IMPORTANT]
> After a successful deployment the operator deletes the kubeconfig secret and clears `spec.kubeconfigSecretRef` — the `gardenlet` only needs it for the initial deployment and then uses in-cluster access.

Then verify that the Seed is up:

```bash
kubectl get seed my-seed
# NAME      STATUS   PROVIDER   REGION        AGE
# my-seed   Ready    aws        eu-central-1  2m
```

## What a Seed configuration contains

| Field | What it controls |
| --- | --- |
| `spec.provider` | Provider, region, and zones of the seed infrastructure — and of the Shoots that run on it |
| `spec.networks` | CIDR ranges for the seed and for new Shoots by default |
| `spec.dns` | Internal domain and default external domains for Shoots, plus DNS credentials |
| `spec.backup` | Object storage for the etcd backups of the control planes hosted here |
| `spec.ingress` | Domain under which Shoot control planes are exposed |
| `spec.settings` | Scheduling visibility, VPA, capacity reservation, load-balancer behavior — see [Seed Settings](/docs/deploy/gardener-reference/seed_settings/) |

## Choose your provider

`spec.provider.type` selects which extension provides the infrastructure for your Shoots. Each guide below covers the provider extension, the provider-specific `CloudProfile` (machine images, machine types, regions), and the provider-specific seed configuration:

- [Set up a Seed on AWS](/docs/getting-started/seed/aws/)
- [Set up a Seed on GCP](/docs/getting-started/seed/gcp/)
- [Set up a Seed on OpenStack](/docs/getting-started/seed/openstack/)
- [Set up a Seed on Azure](/docs/getting-started/seed/azure/)

## Scale out with Managed Seeds

When `my-seed` is ready, create a "seed" Shoot (with the provider extension and a matching `CloudProfile` in place) and register it:

```yaml
apiVersion: seedmanagement.gardener.cloud/v1alpha1
kind: ManagedSeed
metadata:
  name: my-managed-seed
  namespace: garden
spec:
  shoot:
    name: my-seed-shoot
```

Gardener deploys a `gardenlet` into that Shoot and registers the new `Seed` automatically. See [Managed Seeds](/docs/deploy/gardener-reference/managed_seed/) for configuration options and constraints.

## What to do next

- [Create your first Shoot](/docs/getting-started/first-shoot/)
- [Operate your Garden](/docs/getting-started/garden/) — day-to-day tools for the landscape
