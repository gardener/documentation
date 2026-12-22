---
description: Deploy the GCP provider extension and register a Seed on GCP so your landscape can host GCP Shoots.
persona: Operators
title: Set Up a Seed on GCP
weight: 20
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

# Set Up a Seed on GCP

This guide turns a running Gardener landscape into one that can host Shoots on **Google Cloud**: the GCP provider extension, the GCP `CloudProfile`, and a Seed on GCP. The same three-part pattern applies to the other providers — see the [Seed overview](/docs/getting-started/seed/) for the generic steps.

> [!NOTE]
> **How to read the examples.** The YAML blocks in this guide are templates, not ready-to-apply manifests: every value in `<angle brackets>` — including the `base64(<value>)` entries in the credentials `Secret` — must be replaced with a value from your own environment before you apply the block. Shell commands can be run as written, except where they refer to `virtual-garden.kubeconfig`, which must be the kubeconfig of your virtual Garden cluster.
>
> - `base64(<value>)` — replace with the base64 encoding of your value: `echo -n '<value>' | base64`.
> - `<extension-version>` — the version tag of the extension chart you are deploying. See the [Version Skew Policy](/docs/deploy/operator-reference/version_skew_policy/#supported-gardener-extension-versions) for which versions are supported by your Gardener release, and use one consistent release for the operator and the extensions.

## What you need

- A GCP project with the **IAM API** and the **Cloud Resource Manager API** enabled.
- A **GCP service account** (with a JSON key) for the Seed's infrastructure. Grant at least the following IAM roles:
  - Service Account Admin
  - Service Account Token Creator
  - Service Account User
  - Compute Admin
- A Kubernetes cluster that becomes the Seed (on GCP or elsewhere), or an existing landscape.
- A DNS zone for the Seed's domains (GCP Cloud DNS or another provider).
- A GCS bucket account for the Seed's backup bucket.

### Seed credentials

Create this `Secret` in the `garden` namespace of the **virtual Garden cluster**:

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: gcp-seed-credentials
  namespace: garden
type: Opaque
data:
  serviceaccount.json: base64(<service-account-json-key>)
```

For the Seed's **backup** bucket, the service account additionally needs the `Storage Admin` role at the project level (or at least `resourcemanager.projects.get` plus storage permissions) — see the [GCP backup secret example](https://github.com/gardener/gardener-extension-provider-gcp/blob/master/example/30-etcd-backup-secret.yaml).

## Step 1: Deploy the GCP extension

Apply an `Extension` resource to the **runtime cluster** (the pattern is described in [Install — Step 2](/docs/getting-started/install/operator/#step-2-register-the-extensions)):

```yaml
apiVersion: operator.gardener.cloud/v1alpha1
kind: Extension
metadata:
  name: provider-gcp
spec:
  deployment:
    admission:
      runtimeCluster:
        helm:
          ociRepository:
            repository: europe-docker.pkg.dev/gardener-project/releases/charts/gardener/extensions/admission-gcp-runtime
            tag: <extension-version>
      virtualCluster:
        helm:
          ociRepository:
            repository: europe-docker.pkg.dev/gardener-project/releases/charts/gardener/extensions/admission-gcp-application
            tag: <extension-version>
    extension:
      helm:
        ociRepository:
          repository: europe-docker.pkg.dev/gardener-project/releases/charts/gardener/extensions/provider-gcp
          tag: <extension-version>
      injectGardenKubeconfig: true
  resources:
  - kind: BackupBucket
    type: gcp
  - kind: BackupEntry
    type: gcp
  - kind: ControlPlane
    type: gcp
  - kind: Infrastructure
    type: gcp
  - kind: Worker
    type: gcp
  - kind: DNSRecord
    type: google-clouddns
```

Verify the extension is registered in the virtual Garden:

```bash
kubectl --kubeconfig virtual-garden.kubeconfig get controllerregistration provider-gcp
```

## Step 2: Create the GCP CloudProfile

The GCP-specific part is the `providerConfig` — a `CloudProfileConfig` that maps every machine-image version to a real **image URL** in GCP:

```yaml
apiVersion: core.gardener.cloud/v1beta1
kind: CloudProfile
metadata:
  name: gcp
  namespace: garden
spec:
  type: gcp
  kubernetes:
    versions:
    - version: 1.37.4
  machineImages:
  - name: gardenlinux
    versions:
    - version: 1877.5.0
      architectures: [amd64, arm64]
  machineTypes:
  - name: n1-standard-4
    cpu: "4"
    gpu: "0"
    memory: 15Gi
    usable: true
  volumeTypes:
  - name: pd-standard
    class: standard
    usable: true
  - name: pd-ssd
    class: premium
    usable: true
  regions:
  - name: europe-west1
    zones: [europe-west1-b, europe-west1-c, europe-west1-d]
  providerConfig:
    apiVersion: gcp.provider.extensions.gardener.cloud/v1alpha1
    kind: CloudProfileConfig
    machineImages:
    - name: gardenlinux
      versions:
      - version: 1877.5.0
        image: projects/sap-se-gcp-gardenlinux/global/images/gardenlinux-f03494b5e33cba13-1877-5-7a907e4e
```

Notes:

- To allow Shoots with **local SSD** worker volumes, add a volume type named `SCRATCH`.
- For the newer `machineCapabilities`/`capabilityFlavors` format, see the [GCP operations documentation](/docs/integrations/extensions/infrastructure-extensions/gardener-extension-provider-gcp/operations/).

## Step 3: Register the Seed

Follow [Set Up Your First Seed](/docs/getting-started/seed/#register-the-first-seed-gardenlet-resource) and use these GCP-specific values in the `seedConfig`:

```yaml
spec:
  provider:
    type: gcp
    region: europe-west1
    zones: [europe-west1-b, europe-west1-c, europe-west1-d]
  backup:
    provider: gcp            # GCS bucket for control-plane etcd backups
    region: europe-west1     # defaults to the seed region if omitted
    credentialsRef:
      name: gcp-seed-credentials
      namespace: garden
```

The GCP extension does not support any further provider configuration on the `Seed` (no `spec.provider.providerConfig`).

## Verify

```bash
kubectl get seed my-seed          # STATUS Ready
kubectl --kubeconfig virtual-garden.kubeconfig get cloudprofile gcp
```

## Next: create a Shoot on GCP

Complete example `Shoot` manifests for GCP and the GCP-specific `Shoot` fields live in the [GCP usage documentation](/docs/integrations/extensions/infrastructure-extensions/gardener-extension-provider-gcp/usage/). Continue with [Create your first Shoot](/docs/getting-started/first-shoot/).
