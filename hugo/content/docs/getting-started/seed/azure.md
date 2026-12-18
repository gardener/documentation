---
description: Deploy the Azure provider extension and register a Seed on Azure so your landscape can host Azure Shoots.
persona: Operators
title: Set Up a Seed on Azure
weight: 40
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

# Set Up a Seed on Azure

This guide turns a running Gardener landscape into one that can host Shoots on **Azure**: the Azure provider extension, the Azure `CloudProfile`, and a Seed on Azure. The same three-part pattern applies to the other providers — see the [Seed overview](/docs/getting-started/seed/) for the generic steps.

> [!NOTE]
> **How to read the examples.** The YAML blocks in this guide are templates, not ready-to-apply manifests: every value in `<angle brackets>` — including the `base64(<value>)` entries in the credentials `Secret` — must be replaced with a value from your own environment before you apply the block. Shell commands can be run as written, except where they refer to `virtual-garden.kubeconfig`, which must be the kubeconfig of your virtual Garden cluster.
>
> - `base64(<value>)` — replace with the base64 encoding of your value: `echo -n '<value>' | base64`.
> - `<extension-version>` — the version tag of the extension chart you are deploying. See the [Version Skew Policy](/docs/deploy/operator-reference/version_skew_policy/#supported-gardener-extension-versions) for which versions are supported by your Gardener release, and use one consistent release for the operator and the extensions.

## What you need

- An Azure subscription and an **Azure service principal** (application + client secret) — see [Creating a service principal](https://docs.microsoft.com/en-us/azure/active-directory/develop/howto-create-service-principal-portal).
- A Kubernetes cluster that becomes the Seed (in Azure or elsewhere), or an existing landscape.
- A DNS zone for the Seed's domains (Azure DNS or another provider).
- An Azure Blob storage account for the Seed's backup bucket.

### Seed credentials

Create this `Secret` in the `garden` namespace of the **virtual Garden cluster**:

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: azure-seed-credentials
  namespace: garden
type: Opaque
data:
  clientID: base64(<client-id>)
  clientSecret: base64(<client-secret>)
  subscriptionID: base64(<subscription-id>)
  tenantID: base64(<tenant-id>)
```

## Step 1: Deploy the Azure extension

Apply an `Extension` resource to the **runtime cluster** (the pattern is described in [Install — Step 2](/docs/getting-started/install/operator/#step-2-register-the-extensions)):

```yaml
apiVersion: operator.gardener.cloud/v1alpha1
kind: Extension
metadata:
  name: provider-azure
spec:
  deployment:
    admission:
      runtimeCluster:
        helm:
          ociRepository:
            repository: europe-docker.pkg.dev/gardener-project/releases/charts/gardener/extensions/admission-azure-runtime
            tag: <extension-version>
      virtualCluster:
        helm:
          ociRepository:
            repository: europe-docker.pkg.dev/gardener-project/releases/charts/gardener/extensions/admission-azure-application
            tag: <extension-version>
    extension:
      helm:
        ociRepository:
          repository: europe-docker.pkg.dev/gardener-project/releases/charts/gardener/extensions/provider-azure
          tag: <extension-version>
      injectGardenKubeconfig: true
  resources:
  - kind: BackupBucket
    type: azure
  - kind: BackupEntry
    type: azure
  - kind: ControlPlane
    type: azure
  - kind: Infrastructure
    type: azure
  - kind: Worker
    type: azure
  - kind: DNSRecord
    type: azure-dns
```

Verify the extension is registered in the virtual Garden:

```bash
kubectl --kubeconfig virtual-garden.kubeconfig get controllerregistration provider-azure
```

## Step 2: Create the Azure CloudProfile

The Azure-specific part is the `providerConfig` — a `CloudProfileConfig` that maps machine-image versions to real **VM images** (Marketplace `urn`, shared gallery, or community gallery), declares per-region **update/fault domain counts**, and marks machine types with **accelerated networking** support:

```yaml
apiVersion: core.gardener.cloud/v1beta1
kind: CloudProfile
metadata:
  name: azure
  namespace: garden
spec:
  type: azure
  kubernetes:
    versions:
    - version: 1.37.4
  machineImages:
  - name: coreos
    versions:
    - version: 2135.6.0
  machineTypes:
  - name: Standard_D3_v2
    cpu: "4"
    gpu: "0"
    memory: 14Gi
    usable: true
  volumeTypes:
  - name: Standard_LRS
    class: standard
    usable: true
  - name: Premium_LRS
    class: premium
    usable: true
  regions:
  - name: westeurope
  providerConfig:
    apiVersion: azure.provider.extensions.gardener.cloud/v1alpha1
    kind: CloudProfileConfig
    machineTypes:
    - name: Standard_D3_v2
      acceleratedNetworking: true
    countUpdateDomains:
    - region: westeurope
      count: 5
    countFaultDomains:
    - region: westeurope
      count: 3
    machineImages:
    - name: coreos
      versions:
      - version: 2135.6.0
        urn: "CoreOS:CoreOS:Stable:2135.6.0"
```

Notes:

- For **Garden Linux on Azure**, use the community/shared gallery image IDs from the [Garden Linux release notes](https://github.com/gardenlinux/gardenlinux/releases) (`communityGalleryImageID` or `sharedGalleryImageID`).
- Valid `volumeTypes[].name` values are `Standard_LRS`, `StandardSSD_LRS`, and `Premium_LRS` (`UltraSSD_LRS` is not supported as an OS disk).
- For the newer `machineCapabilities` format (for example the `azure-networking` capability), see the [Azure operations documentation](/docs/integrations/extensions/infrastructure-extensions/gardener-extension-provider-azure/operations/).

## Step 3: Register the Seed

Follow [Set Up Your First Seed](/docs/getting-started/seed/#register-the-first-seed-gardenlet-resource) and use these Azure-specific values in the `seedConfig`:

```yaml
spec:
  provider:
    type: azure
    region: westeurope
    zones: ["1", "2", "3"]
  backup:
    provider: azure           # Blob storage for control-plane etcd backups
    region: westeurope        # defaults to the seed region if omitted
    credentialsRef:
      name: azure-seed-credentials
      namespace: garden
```

## Verify

```bash
kubectl get seed my-seed          # STATUS Ready
kubectl --kubeconfig virtual-garden.kubeconfig get cloudprofile azure
```

## Next: create a Shoot on Azure

Complete example `Shoot` manifests for Azure and the Azure-specific `Shoot` fields live in the [Azure usage documentation](/docs/integrations/extensions/infrastructure-extensions/gardener-extension-provider-azure/usage/). Continue with [Create your first Shoot](/docs/getting-started/first-shoot/).
