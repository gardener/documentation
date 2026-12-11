---
description: Deploy the AWS provider extension and register a Seed on AWS so your landscape can host AWS Shoots.
persona: Operators
title: Set Up a Seed on AWS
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

# Set Up a Seed on AWS

This guide turns a running Gardener landscape into one that can host Shoots on **AWS**: the AWS provider extension, the AWS `CloudProfile`, and a Seed on AWS. The same three-part pattern applies to the other providers — see the [Seed overview](/docs/getting-started/seed/) for the generic steps.

> [!NOTE]
> **How to read the examples.** The YAML blocks in this guide are templates, not ready-to-apply manifests: every value in `<angle brackets>` — including the `base64(<value>)` entries in the credentials `Secret` — must be replaced with a value from your own environment before you apply the block. Shell commands can be run as written, except where they refer to `virtual-garden.kubeconfig`, which must be the kubeconfig of your virtual Garden cluster.
>
> - `base64(<value>)` — replace with the base64 encoding of your value: `echo -n '<value>' | base64`.
> - `<extension-version>` — the version tag of the extension chart you are deploying. See the [Version Skew Policy](/docs/deploy/operator-reference/version_skew_policy/#supported-gardener-extension-versions) for which versions are supported by your Gardener release, and use one consistent release for the operator and the extensions.

## What you need

- An AWS account and an **IAM user with programmatic access** (access key ID + secret access key) for the Seed's infrastructure — a dedicated user is recommended.
- A Kubernetes cluster that becomes the Seed (on AWS or elsewhere), or an existing landscape.
- An AWS **Route 53 hosted zone** (or another DNS provider you want the Seed to use).
- An S3 account for the Seed's backup bucket.

> [!NOTE]
> Credentials serve two distinct purposes: (1) the **Seed's** own DNS and backup bucket, and (2) each **Shoot's** infrastructure, created per Shoot from a `CredentialsBinding`. Use dedicated IAM users for both.

### Seed credentials

Create this `Secret` in the `garden` namespace of the **virtual Garden cluster** (the [example backup secret](https://github.com/gardener/gardener-extension-provider-aws/blob/master/example/30-etcd-backup-secret.yaml) in the extension repository shows the same format):

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: aws-seed-credentials
  namespace: garden
type: Opaque
data:
  accessKeyID: base64(<access-key-id>)
  secretAccessKey: base64(<secret-access-key>)
```

## Step 1: Deploy the AWS extension

Apply an `Extension` resource to the **runtime cluster** (the pattern is described in [Install — Step 2](/docs/getting-started/install/operator/#step-2-register-the-extensions)):

```yaml
apiVersion: operator.gardener.cloud/v1alpha1
kind: Extension
metadata:
  name: provider-aws
spec:
  deployment:
    admission:
      runtimeCluster:
        helm:
          ociRepository:
            repository: europe-docker.pkg.dev/gardener-project/releases/charts/gardener/extensions/admission-aws-runtime
            tag: <extension-version>
      virtualCluster:
        helm:
          ociRepository:
            repository: europe-docker.pkg.dev/gardener-project/releases/charts/gardener/extensions/admission-aws-application
            tag: <extension-version>
    extension:
      helm:
        ociRepository:
          repository: europe-docker.pkg.dev/gardener-project/releases/charts/gardener/extensions/provider-aws
          tag: <extension-version>
      injectGardenKubeconfig: true
  resources:
  - kind: BackupBucket
    type: aws
  - kind: BackupEntry
    type: aws
  - kind: Bastion
    type: aws
  - kind: ControlPlane
    type: aws
  - kind: Infrastructure
    type: aws
  - kind: Worker
    type: aws
  - kind: DNSRecord
    type: aws-route53
```

Verify the extension is registered in the virtual Garden:

```bash
kubectl --kubeconfig virtual-garden.kubeconfig get controllerregistration provider-aws
```

## Step 2: Create the AWS CloudProfile

The `CloudProfile` (virtual Garden cluster) declares what Shoots may use: Kubernetes versions, machine images, machine types, volume types, and regions. The AWS-specific part is the `providerConfig` — a `CloudProfileConfig` that maps every machine-image version to the real **AMI** per region:

```yaml
apiVersion: core.gardener.cloud/v1beta1
kind: CloudProfile
metadata:
  name: aws
  namespace: garden
spec:
  type: aws
  kubernetes:
    versions:
    - version: 1.37.4
  machineImages:
  - name: coreos
    versions:
    - version: 2135.6.0
  machineTypes:
  - name: m5.large
    cpu: "2"
    gpu: "0"
    memory: 8Gi
    usable: true
  volumeTypes:
  - name: gp2
    class: standard
    usable: true
  - name: io1
    class: premium
    usable: true
  regions:
  - name: eu-central-1
    zones: [eu-central-1a, eu-central-1b, eu-central-1c]
  providerConfig:
    apiVersion: aws.provider.extensions.gardener.cloud/v1alpha1
    kind: CloudProfileConfig
    machineImages:
    - name: coreos
      versions:
      - version: 2135.6.0
        regions:
        - name: eu-central-1
          ami: ami-034fd8c3f4026eb39
```

Notes:

- For **Garden Linux**, use the image IDs published in the [Garden Linux release notes](https://github.com/gardenlinux/gardenlinux/releases) (per region and architecture).
- List only the machine types and volume types you want to offer — they drive Shoot validation and the Dashboard.
- The full example, including the newer `machineCapabilities`/`capabilityFlavors` format, is in the [AWS operations documentation](/docs/integrations/extensions/infrastructure-extensions/gardener-extension-provider-aws/operations/).

## Step 3: Register the Seed

Follow [Set Up Your First Seed](/docs/getting-started/seed/#register-the-first-seed-gardenlet-resource) and use these AWS-specific values in the `seedConfig`:

```yaml
spec:
  provider:
    type: aws
    region: eu-central-1
    zones: [eu-central-1a, eu-central-1b, eu-central-1c]
  backup:
    provider: aws            # S3 bucket for control-plane etcd backups
    region: eu-central-1     # may differ from the seed region
    credentialsRef:
      name: aws-seed-credentials
      namespace: garden
```

The AWS extension does not support any further provider configuration on the `Seed` (no `spec.provider.providerConfig`). Backup-bucket details such as S3 object lock are described in the [AWS operations documentation](/docs/integrations/extensions/infrastructure-extensions/gardener-extension-provider-aws/operations/#backupbucket).

## Verify

```bash
kubectl get seed my-seed          # STATUS Ready
kubectl --kubeconfig virtual-garden.kubeconfig get cloudprofile aws
```

## Next: create a Shoot on AWS

Complete example `Shoot` manifests for AWS (one zone, three zones, IPv6) and the AWS-specific `Shoot` fields live in the [AWS usage documentation](/docs/integrations/extensions/infrastructure-extensions/gardener-extension-provider-aws/usage/). Continue with [Create your first Shoot](/docs/getting-started/first-shoot/).
