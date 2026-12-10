---
description: Deploy the OpenStack provider extension and register a Seed on OpenStack so your landscape can host OpenStack Shoots.
persona: Operators
title: Set Up a Seed on OpenStack
weight: 30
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

# Set Up a Seed on OpenStack

This guide turns a running Gardener landscape into one that can host Shoots on **OpenStack**: the OpenStack provider extension, the OpenStack `CloudProfile`, and a Seed on OpenStack. The same three-part pattern applies to the other providers — see the [Seed overview](/docs/getting-started/seed/) for the generic steps. OpenStack is the provider used in the [landscape setup reference](/docs/deploy/operator-reference/setup_gardener/), so everything here fits together.

> [!NOTE]
> **How to read the examples.** The YAML blocks in this guide are templates, not ready-to-apply manifests: every value in `<angle brackets>` — including the `base64(<value>)` entries in the credentials `Secret` — must be replaced with a value from your own environment before you apply the block. Shell commands can be run as written, except where they refer to `virtual-garden.kubeconfig` (which must be the kubeconfig of your virtual Garden cluster) or `<keystone-url>` (which must be the endpoint of your Keystone service — `openstack endpoint list --service keystone` shows it).
>
> - `base64(<value>)` — replace with the base64 encoding of your value: `echo -n '<value>' | base64`.
> - `<extension-version>` — the version tag of the extension chart you are deploying. See the [Version Skew Policy](/docs/deploy/operator-reference/version_skew_policy/#supported-gardener-extension-versions) for which versions are supported by your Gardener release, and use one consistent release for the operator and the extensions.

## What you need

- An OpenStack tenant with **Keystone** credentials — either username/password or (recommended) [application credentials](https://docs.openstack.org/keystone/latest/user/application_credentials.html).
- A Kubernetes cluster that becomes the Seed (in your OpenStack deployment or elsewhere), or an existing landscape.
- A **floating IP pool** available to the Seed, and **Octavia** — the OpenStack load-balancing service that superseded the long-deprecated Neutron LBaaS (HAProxy) service. Octavia must expose a provider driver that Gardener's OpenStack extension supports — **Amphora** (the most common) or **OVN**; which one is available depends on your Octavia deployment and its configuration.
- A DNS provider — [Designate](https://openstack.org/designate) if you use it (type `openstack-designate`).
- Object storage (Swift) for the Seed's backup bucket.

### Preflight checks

Run these against your OpenStack deployment before you deploy anything, so environment gaps surface early:

```bash
# Which load-balancer provider drivers your Octavia deployment exposes
# (typically Amphora or OVN) — you need at least one the extension supports
openstack loadbalancer provider list

# The flavors your role is allowed to use. Optional: many deployments —
# notably OVN-based ones — define no flavors at all, and an empty list is fine
openstack loadbalancer flavor list

# The floating IP pool you plan to give the Seed exists in your tenant:
# an external network must be visible to your tenant
openstack network list --external

# The machine-image ID you plan to put in the CloudProfile exists
openstack image list

# The Keystone endpoint your credentials point at is reachable
curl -s https://<keystone-url>/v3/ | head
```

If `openstack loadbalancer provider list` returns nothing (or fails), Octavia is not enabled or not visible to your role — nothing in this guide works without a load-balancer provider driver; ask your OpenStack administrators to confirm. An empty flavor list is not a failure by itself: OVN-based Octavia deployments typically define no flavors at all.

### Seed credentials

Create this `Secret` in the `garden` namespace of the **virtual Garden cluster**:

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: openstack-seed-credentials
  namespace: garden
type: Opaque
data:
  authURL: base64(<keystone-url>)   # Keystone API endpoint — the backup actuator authenticates with it
  domainName: base64(<domain-name>)
  tenantName: base64(<tenant-name>)
  # either username/password ...
  username: base64(<user-name>)
  password: base64(<password>)
  # ... or application credentials
  # applicationCredentialID: base64(<app-credential-id>)
  # applicationCredentialSecret: base64(<app-credential-secret>)
```

## Step 1: Deploy the OpenStack extension

Apply an `Extension` resource to the **runtime cluster** (the pattern is described in [Install — Step 2](/docs/getting-started/install/operator/#step-2-register-the-extensions); this is the example from the [landscape setup reference](/docs/deploy/operator-reference/setup_gardener/)):

```yaml
apiVersion: operator.gardener.cloud/v1alpha1
kind: Extension
metadata:
  name: provider-openstack
spec:
  deployment:
    admission:
      runtimeCluster:
        helm:
          ociRepository:
            repository: europe-docker.pkg.dev/gardener-project/releases/charts/gardener/extensions/admission-openstack-runtime
            tag: <extension-version>
      virtualCluster:
        helm:
          ociRepository:
            repository: europe-docker.pkg.dev/gardener-project/releases/charts/gardener/extensions/admission-openstack-application
            tag: <extension-version>
    extension:
      helm:
        ociRepository:
          repository: europe-docker.pkg.dev/gardener-project/releases/charts/gardener/extensions/provider-openstack
          tag: <extension-version>
      runtimeClusterValues:
        vpa:
          enabled: true
          resourcePolicy:
            minAllowed:
              memory: 128Mi
          updatePolicy:
            updateMode: InPlaceOrRecreate
      values:
        replicaCount: 3
        resources:
          requests:
            cpu: 30m
            memory: 256Mi
      injectGardenKubeconfig: true
  resources:
  - kind: BackupBucket
    type: openstack
  - kind: BackupEntry
    type: openstack
  - kind: Bastion
    type: openstack
  - kind: ControlPlane
    type: openstack
  - kind: Infrastructure
    type: openstack
  - kind: Worker
    type: openstack
  - kind: DNSRecord
    type: openstack-designate
```

Verify the extension is registered in the virtual Garden:

```bash
kubectl --kubeconfig virtual-garden.kubeconfig get controllerregistration provider-openstack
```

## Step 2: Create the OpenStack CloudProfile

The OpenStack-specific part is the `providerConfig` — a `CloudProfileConfig` that maps machine-image versions to real **image IDs** per region, declares the **Keystone URL**, and constrains which floating IP pools and load-balancer providers Shoots may use:

```yaml
apiVersion: core.gardener.cloud/v1beta1
kind: CloudProfile
metadata:
  name: openstack
  namespace: garden
spec:
  type: openstack
  kubernetes:
    versions:
    - version: 1.37.4
  machineImages:
  - name: gardenlinux
    versions:
    - version: 1877.5.0
  machineTypes:
  - name: medium_4_8
    cpu: "4"
    gpu: "0"
    memory: 8Gi
    usable: true
    storage:
      class: standard
      type: default
      size: 40Gi
  regions:
  - name: europe-1
    zones: [europe-1a, europe-1b, europe-1c]
  providerConfig:
    apiVersion: openstack.provider.extensions.gardener.cloud/v1alpha1
    kind: CloudProfileConfig
    machineImages:
    - name: gardenlinux
      versions:
      - version: 1877.5.0
        regions:
        - name: europe-1
          id: "1234-amd64"     # the image ID in this region
    keystoneURL: https://url-to-keystone/v3/
    constraints:
      floatingPools:
      - name: fp-pool-1
      loadBalancerProviders:
      - name: amphora    # Octavia with the Amphora provider driver (recommended default)
```

Notes:

- `keystoneURL` is **required** (or use `keystoneURLs[]` with per-region URLs).
- `loadBalancerProviders` constrains the Shoot's `loadBalancerProvider`. Use the name of a provider driver your Octavia deployment actually exposes — typically `amphora` (recommended; each load balancer runs in a dedicated Amphora VM) or `ovn` if your Octavia is configured for the OVN driver. Check with `openstack loadbalancer provider list` (see the preflight checks above). The `haproxy` name that older docs still use — including in the OpenStack usage documentation — is the legacy spelling from the Neutron-LBaaS era; prefer a provider your Octavia deployment actually exposes (`amphora` or `ovn`). If you use `haproxy` anyway, keep the same provider name in the CloudProfile constraint and in every Shoot.
- Prefer **image IDs** over image names; the name fallback only works for amd64 and is discouraged.
- Optional knobs: `dnsServers`, `requestTimeout`, `serverGroupPolicies`, `storageClasses` (Cinder volume types), `useSNAT`, region-specific floating pools — all documented in the [OpenStack operations documentation](/docs/integrations/extensions/infrastructure-extensions/gardener-extension-provider-openstack/operations/), including the newer `machineCapabilities` format.

## Step 3: Register the Seed

Follow [Set Up Your First Seed](/docs/getting-started/seed/#register-the-first-seed-gardenlet-resource) and use these OpenStack-specific values in the `seedConfig`:

```yaml
spec:
  provider:
    type: openstack
    region: europe-1
    zones: [europe-1a, europe-1b, europe-1c]
  backup:
    provider: openstack      # Swift container for control-plane etcd backups
    region: europe-1
    credentialsRef:
      name: openstack-seed-credentials
      namespace: garden
```

The [OpenStack backup secret example](https://github.com/gardener/gardener-extension-provider-openstack/blob/master/example/30-etcd-backup-secret.yaml) in the extension repository shows the expected secret format.

## Verify

```bash
kubectl get seed my-seed          # STATUS Ready
kubectl --kubeconfig virtual-garden.kubeconfig get cloudprofile openstack
```

## Next: create a Shoot on OpenStack

The [OpenStack usage documentation](/docs/integrations/extensions/infrastructure-extensions/gardener-extension-provider-openstack/usage/) has complete example `Shoot` manifests for OpenStack — including the OpenStack-specific `Shoot` fields (router, floating pool, load-balancer provider, ...). Continue with [Create your first Shoot](/docs/getting-started/first-shoot/).
