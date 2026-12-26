---
description: Get access to a Gardener Shoot cluster with a kubeconfig.
persona: Users
title: Get the kubeconfig
weight: 20
prev: false
next: false
---
<!-- BANNER:LOCAL -->

# Get the kubeconfig

The kubeconfig for your **Garden** lets you manage Gardener resources such as Shoots. A **Shoot kubeconfig** lets you manage workloads in that Kubernetes cluster. They are different credentials and are not interchangeable.

## Recommended: gardenctl

Install and configure [`gardenctl`](/docs/guides/gardenctl/) and `gardenlogin` with the instructions from your landscape operator. Then target your Shoot using your landscape, project, and Shoot names in place of the example values.

```sh
gardenctl target --garden example-garden --project example-project --shoot example-shoot
eval "$(gardenctl kubectl-env bash)"
```

The `kubectl-env` command points your shell's `KUBECONFIG` at the targeted Shoot (use `zsh`, `fish`, or `powershell` instead of `bash` for your shell). Then verify the connection:

```sh
kubectl get nodes
```

## Download from the Dashboard

If your landscape runs the Gardener Dashboard, open the Shoot, choose the access/kubeconfig action, and download a kubeconfig for your user. Save it and point `KUBECONFIG` at the file, then run `kubectl get nodes`.

## Request a temporary admin kubeconfig

If you have permission to request one, Gardener can issue a short-lived admin kubeconfig through the `shoots/adminkubeconfig` API subresource. Follow [Accessing Shoot Clusters](/docs/capabilities/shoots/shoot_access/#shootsadminkubeconfig-subresource) for the request command and authentication details.

Treat kubeconfigs as secrets. Do not commit them to source control or share them.
