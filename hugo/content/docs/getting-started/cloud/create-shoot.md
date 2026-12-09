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

## Create the Shoot

Use the Garden kubeconfig provided by your landscape operator. The Gardener Dashboard is optional; the same resources can be managed with `kubectl`.

Start from the [Gardener example Shoot manifest](https://github.com/gardener/gardener/blob/master/example/90-shoot.yaml) or a template from your operator. Adapt the provider, region, cloud profile, credential binding, machine type, and network ranges to values supported by your landscape. Do not copy another landscape's credentials or provider settings.

Apply the manifest to the Garden API. Replace `garden-example` with your project namespace and `example-shoot` with the Shoot name in your manifest.

```sh
kubectl apply -n garden-example -f shoot.yaml
```

Check its status:

```sh
kubectl get shoots -n garden-example
kubectl describe shoot example-shoot -n garden-example
```

The Shoot is ready when its status reports healthy and the operation is no longer in progress. Provisioning time varies by provider and landscape.

For the API schema, see the [Shoot reference](/docs/internals/api-reference/core/#shoot). To access the resulting Kubernetes cluster, continue to [Get the Shoot kubeconfig](/docs/getting-started/cloud/get-kubeconfig/).

See [Shoot configuration options](/docs/getting-started/cloud/shoot-options/) for provider settings, worker pools, and other options.
