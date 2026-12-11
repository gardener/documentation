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

## 2. Create a project

Shoots live in **projects** — the virtual Garden groups clusters and manages access through `Project` resources. (Projects also drive user access and quotas when the landscape uses the Garden API with real users — see [Projects](/docs/capabilities/projects/).) Create one — save the manifest as `project.yaml` and apply it:

```yaml
apiVersion: core.gardener.cloud/v1beta1
kind: Project
metadata:
  name: myteam
spec:
  namespace: garden-myteam   # optional; a generated namespace is named garden-myteam-<uid>
```

```bash
kubectl apply -f project.yaml
# project.core.gardener.cloud/myteam created
```

Applying the `Project` creates the project namespace `garden-myteam`.
If you pre-create that namespace labeled `gardener.cloud/role=project` and `project.gardener.cloud/name=myteam`, Gardener adopts it instead of creating it — the [Projects](/docs/capabilities/projects/) overview covers namespace adoption and project roles.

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
provider:
  type: aws
credentialsRef:
  apiVersion: v1
  kind: Secret
  name: aws-credentials
  namespace: garden-myteam
```

Save the block as `shoot-credentials.yaml` and apply it:

```bash
kubectl apply -f shoot-credentials.yaml
# secret/aws-credentials created
# credentialsbinding.security.gardener.cloud/aws-credentials-binding created
```

## 4. Create the Shoot

A `Shoot` is an ordinary resource of the Gardener API. The per-provider usage documentation contains complete, provider-specific examples (AWS: [one zone](/docs/integrations/extensions/infrastructure-extensions/gardener-extension-provider-aws/usage/#example-shoot-manifest-one-availability-zone); [GCP](/docs/integrations/extensions/infrastructure-extensions/gardener-extension-provider-gcp/usage/#example-shoot-manifest), [OpenStack](/docs/integrations/extensions/infrastructure-extensions/), and [Azure](/docs/integrations/extensions/infrastructure-extensions/gardener-extension-provider-azure/usage/#example-shoot-manifest-zoned) equivalents). A trimmed example for AWS, following the [upstream example manifest](https://github.com/gardener/gardener/blob/master/example/90-shoot.yaml):

```yaml
apiVersion: core.gardener.cloud/v1beta1
kind: Shoot
metadata:
  name: my-shoot
  namespace: garden-myteam
spec:
  cloudProfile:
    name: aws
  credentialsBindingName: aws-credentials-binding
  region: eu-central-1
  kubernetes:
    version: 1.37.4
  provider:
    type: aws
    workers:
    - name: workers
      minimum: 2
      maximum: 4
      machine:
        type: m5.large
      volume:
        type: gp2
        size: 50Gi
      zones:
      - eu-central-1a
      - eu-central-1b
  networking:
    type: calico
    pods: 100.97.0.0/16
    services: 100.98.0.0/16
    nodes: 100.96.0.0/16
  maintenance:
    timeWindow:
      begin: "020000+0000"
      end: "060000+0000"
```

> [!NOTE]
> The region, zones, machine types, and Kubernetes version must be offered by your `CloudProfile` — the admission webhooks reject anything else and explain what is wrong. `machine.image` is optional: if omitted, the latest version of the first machine image in the `CloudProfile` is used. `region` belongs at the top level of `spec` — there is no `provider.region`.

Save the manifest as `shoot.yaml` and apply it:

```bash
kubectl -n garden-myteam apply -f shoot.yaml
# shoot.gardener.cloud/my-shoot created
```

## 5. Wait until it is healthy

Creating a first Shoot takes roughly 10–30 minutes (infrastructure, control plane, workers, DNS):

```bash
kubectl -n garden-myteam get shoot
# NAME      CLOUDPROFILE   PROVIDER   REGION        K8S VERSION   HIBERNATION   LAST OPERATION              STATUS    AGE
# my-shoot  aws            aws        eu-central-1  1.37.4        Awake         Create Succeeded (100%)     healthy   15m
```

`STATUS healthy` and a `100%` last operation mean the cluster is up.

If the last operation gets stuck below `100%`, `kubectl -n garden-myteam describe shoot my-shoot` shows the failing step and the controller's error message. Common causes: credentials that lack permission to create the infrastructure (for AWS: IAM permissions for VPCs, subnets, and load balancers), region quota limits, or the DNS provider configuration. The error message names the failing step.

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

If you used **Option A (gardenctl)**, your shell already points at the Shoot:

```bash
kubectl get nodes
kubectl get pods -A
```

If you used **Option B (temporary kubeconfig)**, point `KUBECONFIG` at the file you created:

```bash
KUBECONFIG=my-shoot.kubeconfig kubectl get nodes
KUBECONFIG=my-shoot.kubeconfig kubectl get pods -A
```

If that works — congratulations, you are running a Gardener-managed Kubernetes cluster.

## Where to go next

- [Manage your Shoot](/docs/getting-started/manage/) — updates, scaling, maintenance, troubleshooting.
- [Shoot configuration reference](/docs/capabilities/shoots/) — everything a `Shoot` spec can do.
- [Cluster Capabilities](/docs/capabilities/) — networking, autoscaling, security, observability.
