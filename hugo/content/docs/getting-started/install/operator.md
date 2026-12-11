---
description: Step-by-step installation of Gardener on an existing Kubernetes cluster using the Gardener Operator.
persona: Operators
title: Install Gardener with the Operator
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

# Install Gardener with the Operator

This runbook installs Gardener on an existing Kubernetes cluster (the **runtime cluster**) using the [Gardener Operator](/docs/internals/concepts/operator/). When it is done you have a virtual Garden cluster you can connect to — and you can start [registering Seeds](/docs/getting-started/seed/).

The operator does most of the work: it deploys etcd, the virtual Garden control plane, the Istio ingress, the VPA, and the observability stack. You describe the target state with a few resources:

1. The operator itself (one `helm install`)
2. **`Extension`** resources — which extensions the landscape uses
3. A **`Garden`** resource — the landscape configuration
4. A kubeconfig for the virtual Garden

**Time estimate:** 30–60 minutes, depending on DNS and cloud setup.

## Prerequisites

- A runtime cluster you can administer with `kubectl`.
- A base domain (for example `garden.example.com`) and a DNS provider you can manage — or the willingness to create DNS records by hand.
- Credentials for object storage (etcd backups).
- A [Garden Linux](https://github.com/gardener/gardener-extension-os-gardenlinux) or other OS extension, and the [provider extension](/docs/getting-started/seed/) for your infrastructure.

See [Install Gardener — Prerequisites](/docs/getting-started/install/#prerequisites) for details. The example below uses AWS; the same steps apply to the other providers.

## Step 1: Install the Gardener Operator

The operator is published as a Helm chart (OCI artifact) with every Gardener release. Pick the [latest release](https://github.com/gardener/gardener/releases) and install it. The chart version matches the Gardener release tag, so pin it together with the operator image:

```bash
GARDENER_VERSION=v1.155.1   # or the latest release

helm install gardener-operator \
  oci://europe-docker.pkg.dev/gardener-project/releases/charts/gardener/operator \
  --version "${GARDENER_VERSION}" \
  --namespace garden --create-namespace \
  --set image.tag=${GARDENER_VERSION} \
  --set replicaCount=2
```

Without `--version`, Helm installs the newest chart, which may not match the operator image you selected.

Alternatively, render the chart from the [Gardener repository](https://github.com/gardener/gardener/tree/master/charts/gardener/operator):

```bash
helm template ./charts/gardener/operator \
  --namespace garden \
  --set image.tag=${GARDENER_VERSION} --set replicaCount=2 \
  | kubectl apply -f -
```

Verify the operator is running:

```bash
kubectl -n garden get pods
# gardener-operator-7d9f8b6c4-abcde   1/1   Running
# gardener-operator-7d9f8b6c4-fghij   1/1   Running
```

## Step 2: Register the extensions

Gardener is provider-agnostic and relies on **extensions**. Every landscape needs:

- At least one **infrastructure provider** (AWS, GCP, OpenStack, Azure, ...)
- At least one **operating system** (Garden Linux is the recommended default)
- At least one **network plugin (CNI)** (Calico is the common choice)
- The **shoot DNS service** (advertises Shoot API servers via DNS)
- Optionally the **certificate service** (issues and renews TLS certificates)

Extensions are described with `Extension` resources in the **runtime cluster**; the operator deploys them into the runtime cluster and registers them with the virtual Garden. The Gardener repository ships [example `Extension` and `Garden` manifests](https://github.com/gardener/gardener/tree/master/example/operator) you can start from. A minimal AWS extension looks like this (see the per-provider [Seed guides](/docs/getting-started/seed/) for the matching manifest):

> [!NOTE]
> **How to read the examples.** The YAML block is a template, not a ready-to-apply manifest: replace every value in `<angle brackets>` with a value from your own environment. `<extension-version>` is the version tag of the extension chart you are deploying — see the [Version Skew Policy](/docs/deploy/operator-reference/version_skew_policy/#supported-gardener-extension-versions) for which versions are supported by your Gardener release.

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

> [!IMPORTANT]
> Use one consistent release for the operator and the extensions (each extension can have its own version, but keep all of them from the same release wave). What is supported is described in the [Version Skew Policy](/docs/deploy/operator-reference/version_skew_policy/).

## Step 3: Create the Garden

The `Garden` resource is the heart of the installation: it is cluster-scoped and applied to the runtime cluster.
Start from the [example in the Gardener repository](https://github.com/gardener/gardener/blob/master/example/operator/20-garden.yaml) and, at minimum, configure:

- `.spec.virtualCluster.dns.domains` — the DNS domain of the Garden API (for example `garden.example.com`)
- `.spec.virtualCluster.networking.services` — IPv4 CIDRs for the virtual cluster's service network (no overlap with your runtime cluster)
- `.spec.runtimeCluster.provider` — the provider and region of the runtime cluster
- `.spec.dns.providers` — the primary DNS provider plus credentials (enables automatic DNS records)
- `.spec.virtualCluster.etcd.main.backup` — the backup bucket plus credentials
- `.spec.extensions` — for example the certificate service

A trimmed example:

```yaml
apiVersion: operator.gardener.cloud/v1alpha1
kind: Garden
metadata:
  name: garden
spec:
  dns:
    providers:
    - name: primary
      type: aws-route53
      secretRef:
        name: aws-dns-credentials
  runtimeCluster:
    provider:
      region: eu-central-1
  virtualCluster:
    kubernetes:
      version: 1.37.4   # a currently supported Kubernetes version
    dns:
      domains:
      - name: garden.example.com
        provider: primary
    networking:
      services:
      - 100.96.0.0/12
    etcd:
      main:
        backup:
          provider: aws
          region: eu-central-1
          secretRef:
            name: aws-backup-credentials
  extensions:
  - type: controlplane-cert-service
    providerConfig:
      apiVersion: service.cert.extensions.gardener.cloud/v1alpha1
      kind: CertConfig
      generateControlPlaneCertificate: true
```

The example references two Secrets that must exist before the `Garden` is applied — DNS credentials for Route 53 and credentials for the etcd backup bucket, both in the `garden` namespace:

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: aws-dns-credentials
  namespace: garden
type: Opaque
data:
  accessKeyID: base64(<access-key-id>)
  secretAccessKey: base64(<secret-access-key>)
---
apiVersion: v1
kind: Secret
metadata:
  name: aws-backup-credentials
  namespace: garden
type: Opaque
data:
  accessKeyID: base64(<access-key-id>)
  secretAccessKey: base64(<secret-access-key>)
```

Replace the `base64(<...>)` placeholders with your base64-encoded AWS credentials. For other providers and DNS types, the [Seed guides](/docs/getting-started/seed/) and the upstream extension repositories have matching Secret templates.

```bash
kubectl apply -f garden.yaml
```

Then wait for reconciliation — this takes several minutes (image pulls, etcd bootstrap, Istio, ...):

```bash
kubectl -n garden get garden
# NAME     LAST OPERATION   RUNTIME   VIRTUAL   API SERVER   OBSERVABILITY   AGE
# garden   Succeeded        True      True      True         True            5m
```

All four health columns must read `True`.

> [!IMPORTANT]
> If you did not configure an automatic DNS provider, create the DNS records manually: `api.<domain>` and `gardener.<domain>` must point to the load-balancer IP of the `istio-ingressgateway` `Service` in the namespace `virtual-garden-istio-ingress`.

## Step 4: Get access to the virtual Garden

The virtual Garden is a Kubernetes cluster with its own API at `api.<domain>`. For humans, the recommended access is OIDC (see [control-plane authentication](/docs/deploy/operator-reference/authentication_gardener_control_plane/)). For `kubectl` and automation, create an auto-rotated token:

> [!WARNING] This is privileged bootstrap access
> The example below binds the token to `cluster-admin` in the virtual Garden. Treat it as a break-glass credential: use it to finish the installation and to configure durable access, do not commit it to a repository or share it, and keep the token expiration short. Token rotation renews the credential but does not reduce its privileges.

```yaml
apiVersion: v1
kind: Secret
type: Opaque
metadata:
  name: virtual-garden-access
  namespace: garden
  labels:
    resources.gardener.cloud/purpose: token-requestor
    resources.gardener.cloud/class: shoot
  annotations:
    serviceaccount.resources.gardener.cloud/name: virtual-garden-user
    serviceaccount.resources.gardener.cloud/namespace: kube-system
    serviceaccount.resources.gardener.cloud/token-expiration-duration: 3h
---
apiVersion: v1
kind: Secret
metadata:
  name: managedresource-virtual-garden-access
  namespace: garden
type: Opaque
stringData:
  clusterrolebinding____gardener.cloud.virtual-garden-access.yaml: |
    apiVersion: rbac.authorization.k8s.io/v1
    kind: ClusterRoleBinding
    metadata:
      name: gardener.cloud.sap:virtual-garden
    roleRef:
      apiGroup: rbac.authorization.k8s.io
      kind: ClusterRole
      name: cluster-admin
    subjects:
    - kind: ServiceAccount
      name: virtual-garden-user
      namespace: kube-system
---
apiVersion: resources.gardener.cloud/v1alpha1
kind: ManagedResource
metadata:
  name: virtual-garden-access
  namespace: garden
spec:
  secretRefs:
  - name: managedresource-virtual-garden-access
```

After a moment, `.data.token` on the `virtual-garden-access` `Secret` contains a valid token for the Garden API:

```bash
kubectl -n garden get secret virtual-garden-access -o jsonpath='{.data.token}' | base64 -d
```

Point a kubeconfig at `https://api.garden.example.com` with that token and the Garden's CA (the `hack/usage/generate-kubeconfig.sh virtual-garden` helper in the [gardener repository](https://github.com/gardener/gardener) assembles exactly this). From here on, [gardenctl](/docs/getting-started/garden/) and the [Dashboard](/docs/dashboard/) make daily work much easier than raw `kubectl`.

### Replace bootstrap access

Remove the `cluster-admin` bootstrap binding once durable access works:

1. Set up OIDC for people ([control-plane authentication](/docs/deploy/operator-reference/authentication_gardener_control_plane/)) and scoped ServiceAccounts for automation, granting only the roles each one needs (for example the project roles in [Projects](/docs/capabilities/projects/projects/)).
2. Verify that the new credentials can access the Garden API.
3. Delete the bootstrap resources. The resource manager removes the `ClusterRoleBinding` when the `ManagedResource` is deleted:

   ```bash
   kubectl -n garden delete managedresource virtual-garden-access
   kubectl -n garden delete secret virtual-garden-access managedresource-virtual-garden-access
   # Verify that the binding is gone:
   kubectl --kubeconfig virtual-garden.kubeconfig get clusterrolebinding gardener.cloud.sap:virtual-garden
   ```

   If the binding was applied outside the `ManagedResource`, delete it explicitly with `kubectl --kubeconfig virtual-garden.kubeconfig delete clusterrolebinding gardener.cloud.sap:virtual-garden`.

## Step 5: Verify

```bash
# runtime cluster: the virtual Garden control plane runs in the garden namespace
kubectl -n garden get pods | grep virtual-garden

# virtual garden: the Gardener APIs are reachable
export KUBECONFIG=virtual-garden.kubeconfig
kubectl api-resources | grep gardener     # shoots, seeds, projects, ...
kubectl get shoots,seeds,cloudprofiles        # empty for now — that is expected
```

## What to do next

- [Set up your first Seed](/docs/getting-started/seed/) — without a Seed, the landscape cannot host clusters.
- [Operate your Garden](/docs/getting-started/garden/) — gardenctl, Dashboard, and the Garden API.
- **Troubleshooting:** check `kubectl -n garden describe garden garden` (conditions per subsystem) and the operator logs with `kubectl -n garden logs deploy/gardener-operator`.
