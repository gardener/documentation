---
description: Define, create, and connect to your first Shoot cluster on your own Gardener landscape.
persona: Users
title: Create Your First Shoot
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

# Create Your First Shoot

A **Shoot** is a Kubernetes cluster that Gardener creates and manages end to end. By now you have an installed landscape, a ready Seed, and at least one `CloudProfile`. Let's create the first cluster.

## 1. Check the prerequisites

With your virtual-Garden kubeconfig:

```bash
kubectl get seeds                  # at least one with STATUS Ready
kubectl get cloudprofiles          # at least one, matching your Seed's provider
```

## 2. Prepare a project namespace

Shoots live in **projects** — namespaces in the virtual Garden that group clusters and manage access to them. (Projects also drive user access and quotas when the landscape uses the Garden API with real users — see [Projects](/docs/capabilities/projects/).) Create one:

```yaml
apiVersion: v1
kind: Namespace
metadata:
  name: garden-myteam
  labels:
    gardener.cloud/role: project
    project.gardener.cloud/name: myteam
```

## 3. Provide infrastructure credentials for the Shoot

The Shoot needs credentials to create its own infrastructure (VPC, nodes, load balancers). Create a secret with the provider credentials and a `CredentialsBinding` that references it — in the project namespace. For AWS (the other providers follow the same pattern, see each provider's usage docs):

> [!NOTE]
> **How to read the examples.** The YAML block is a template, not a ready-to-apply manifest: `base64(<value>)` must be replaced with the base64 encoding of your credential value — `echo -n '<value>' | base64`.

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: aws-credentials
  namespace: garden-myteam
type: Opaque
data:
  accessKeyID: base64(<access-key-id>)
  secretAccessKey: base64(<secret-access-key>)
---
apiVersion: security.gardener.cloud/v1alpha1
kind: CredentialsBinding
metadata:
  name: aws-credentials-binding
  namespace: garden-myteam
spec:
  type: aws
  secretRef:
    name: aws-credentials
```

## 4. Create the Shoot

A `Shoot` is an ordinary resource of the Gardener API. Start from your provider's example manifest and adapt it — the per-provider usage documentation contains complete, validated examples (AWS: [one zone](/docs/integrations/extensions/infrastructure-extensions/gardener-extension-provider-aws/usage/#example-shoot-manifest-one-availability-zone), GCP, OpenStack, and Azure equivalents). A trimmed example for AWS:

```yaml
apiVersion: core.gardener.cloud/v1beta1
kind: Shoot
metadata:
  name: my-shoot
  namespace: garden-myteam
spec:
  cloudProfileName: aws
  credentialsBindingName: aws-credentials-binding
  region: eu-central-1
  kubernetes:
    version: 1.33.4
  provider:
    type: aws
    region: eu-central-1
    workers:
    - name: workers
      minimum: 2
      maximum: 4
      machine: m5.large
      volume:
        type: gp2
        size: 50
      zones:
      - eu-central-1a
      - eu-central-1b
  networking:
    type: calico
    pods: 100.97.0.0/16
    services: 100.98.0.0/16
    nodes: 100.96.0.0/16
  maintenance:
    timeWindows:
    - day: Wednesday
      startTime: "02:00"
      endTime: "06:00"
```

> [!NOTE]
> Values above (machine type, CIDRs, image version) must match what your `CloudProfile` offers. The admission webhooks reject anything else and explain what is wrong.

```bash
kubectl -n garden-myteam apply -f shoot.yaml
```

## 5. Wait until it is healthy

Creating a first Shoot takes roughly 10–30 minutes (infrastructure, control plane, workers, DNS):

```bash
kubectl -n garden-myteam get shoot
# NAME      CLOUDPROFILE   PROVIDER   REGION        K8S VERSION   LAST OPERATION              STATUS    AGE
# my-shoot  aws            aws        eu-central-1  1.33.4        Create Succeeded (100%)     healthy   15m
```

`STATUS healthy` and a `100%` last operation mean the cluster is up.

## 6. Get the kubeconfig

**Option A — gardenctl (easiest):**

```bash
gardenctl target --garden my-garden --project myteam --shoot my-shoot
eval "$(gardenctl kubectl-env bash)"
```

**Option B — the `shoots/adminkubeconfig` subresource.** This generates a temporary `kubeconfig` with `cluster-admin` privileges (short-lived client certificate; re-request when it expires):

```bash
export NAMESPACE=garden-myteam
export SHOOT_NAME=my-shoot
kubectl create \
  -f <(printf '{"spec":{"expirationSeconds":3600}}') \
  --raw /apis/core.gardener.cloud/v1beta1/namespaces/${NAMESPACE}/shoots/${SHOOT_NAME}/adminkubeconfig | \
  jq -r ".status.kubeconfig" | base64 -d > my-shoot.kubeconfig
```

See [Accessing Shoot Clusters](/docs/capabilities/shoots/shoot_access/) for the viewer variant and structured authentication.

## 7. Verify

```bash
KUBECONFIG=my-shoot.kubeconfig kubectl get nodes
KUBECONFIG=my-shoot.kubeconfig kubectl get pods -A
```

If that works — congratulations, you are running a Gardener-managed Kubernetes cluster.

## Where to go next

- [Manage your Shoot](/docs/getting-started/manage/) — updates, scaling, maintenance, troubleshooting.
- [Shoot configuration reference](/docs/capabilities/shoots/) — everything a `Shoot` spec can do.
- [Cluster Capabilities](/docs/capabilities/) — networking, autoscaling, security, observability.
