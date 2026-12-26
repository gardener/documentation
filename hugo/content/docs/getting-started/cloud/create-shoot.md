---
description: Create a Gardener Shoot from a project using the Gardener API.
persona: Users
title: Create a Shoot
weight: 10
prev: false
next: false
---
<!-- BANNER:LOCAL -->

# Create a Shoot

A **Shoot** is a Kubernetes cluster managed by Gardener. Creating one requires access to a Garden API and a project namespace. Your landscape operator must enable the infrastructure provider and give your project access to a cloud profile and a `CredentialsBinding`.

> [!TIP]
> Installing Gardener on your own infrastructure instead? Follow the [Create your first Shoot](/docs/getting-started/first-shoot/) tutorial in the Operator Quickstart journey.

## 1. Find out what your landscape offers

With the Garden kubeconfig from your landscape operator, discover the values the manifest needs. Do not copy values from another landscape — every landscape has its own profiles, credentials, and network ranges:

```bash
# project name and its namespace
kubectl get projects
# offered cloud profiles
kubectl get cloudprofiles
# regions, zones, machine types, and Kubernetes versions of one profile
kubectl get cloudprofile <profile-name> -o yaml
# infrastructure credential bindings your project may use
kubectl get credentialsbindings -n <project-namespace>
```

## 2. Create the Shoot

Use the Garden kubeconfig provided by your landscape operator. The Gardener Dashboard is optional; the same resources can be managed with `kubectl`.

Fill in the manifest from step 1 (or from a template your operator provides), save it as `shoot.yaml`, and apply it to the Garden API:

```yaml
apiVersion: core.gardener.cloud/v1beta1
kind: Shoot
metadata:
  name: my-first-cluster
  namespace: garden-<project>          # project namespace from kubectl get projects
spec:
  cloudProfile:
    name: <profile-name>
  credentialsBindingName: <binding-name>
  region: <region>                     # offered by the cloud profile
  kubernetes:
    version: <kubernetes-version>      # offered by the profile, still supported upstream
  provider:
    type: <provider>                   # matches the profile, e.g. aws, gcp, azure, openstack
    workers:
    - name: workers
      minimum: 2
      maximum: 4
      machine:
        type: <machine-type>           # offered by the profile
      volume:
        size: 50Gi
      zones:
      - <zone>                         # in the chosen region
  networking:                          # ranges from your operator; omit if the landscape sets shoot defaults
    type: calico
    pods: <pods-cidr>
    services: <services-cidr>
    nodes: <nodes-cidr>
  maintenance:
    timeWindow:
      begin: "020000+0000"             # automatic-update window, UTC
      end: "060000+0000"
```

> [!NOTE]
> `volume.type` is provider-specific (for example `gp2` on AWS) and can be omitted for the provider default. If your operator's Seed injects default network ranges (`shootDefaults`), some or all of the `networking` block may be omitted — the admission webhooks reject any value your `CloudProfile` does not offer, and the error message names the field.
> See the usage documentation of each provider extension for complete, provider-specific examples — including the `infrastructureConfig` and `controlPlaneConfig` blocks that some providers require or recommend. For example: [AWS](/docs/integrations/extensions/infrastructure-extensions/gardener-extension-provider-aws/usage/).

```bash
kubectl apply -n garden-<project> -f shoot.yaml
```

Check its status:

```bash
kubectl get shoots -n garden-<project>
kubectl describe shoot my-first-cluster -n garden-<project>
```

The Shoot is ready when its status reports healthy and the last operation has finished. Provisioning time varies by provider and landscape; expect tens of minutes for a first cluster.

For the API schema, see the [Shoot reference](/docs/internals/api-reference/core/#shoot). To access the resulting Kubernetes cluster, continue to [Get the Shoot kubeconfig](/docs/getting-started/cloud/get-kubeconfig/).

See [Shoot configuration options](/docs/getting-started/cloud/shoot-options/) for provider settings, worker pools, and other options.
