---
github_repo: 'https://github.com/gardener/gardener-extension-shoot-cert-service'
github_subdir: docs/usage
params:
  github_branch: master
path_base_for_github_subdir:
  from: >-
    content/docs/extensions/others/gardener-extension-shoot-cert-service/namespace_restriction.md
  to: namespace_restriction.md
persona: Users
title: Namespace Restriction
---
<!-- BANNER:MANAGED -->
<!--
   █▀▀ ▀█▀ █▀█ █▀█
   ▀▀█  █  █ █ █▀▀
   ▀▀▀  ▀  ▀▀▀ ▀

   ┌────────────────────────────────────────────────┐
   │  MANAGED FILE — aggregated from upstream       │
   │                                                │
   │  Editing here is pointless: The nightly        │
   │  aggregation run overwrites this file.         │
   │                                                │
   │  Open a PR against the source instead: ─────┐  │
   │                          ┌──┐    ┌──────────┘  │
   │                          └──│────┘             │
   │           ┌─────────────────┘                  │
   └───────────│────────────────────────────────────┘
               ▼               
   https://github.com/gardener/gardener-extension-shoot-cert-service/blob/master/docs/usage/namespace_restriction.md
-->


# Namespace Restriction

## Overview

By default, `cert-management` may reuse an existing certificate secret or reference an issuer across namespaces. In a multi-tenant cluster this allows a certificate to obtain a secret or reference an issuer that belongs to another namespace.

The `namespaceRestriction` option closes this by restricting the namespace of the certificate secret and issuer on the target cluster and disabling reuse of existing certificate secrets of the controller issuer across namespaces. When enabled, a certificate can no longer reference an issuer in another namespace, and can only store its secret in its own namespace or in one listed in `allowedTargetNamespaces`.

## Configuration

Set `namespaceRestriction` in the shoot's `Extension` resource under `spec.providerConfig`:

```yaml
kind: Shoot
apiVersion: core.gardener.cloud/v1beta1
...
spec:
  extensions:
  - type: shoot-cert-service
    providerConfig:
      apiVersion: service.cert.extensions.gardener.cloud/v1alpha1
      kind: CertConfig
      namespaceRestriction:
        enabled: true
        allowedTargetNamespaces:   # optional
        - my-other-namespace
```

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `enabled` | `bool` | yes | Enables the namespace restriction. When `false` (default), cross-namespace secret reuse and issuer references are allowed. |
| `allowedTargetNamespaces` | `[]string` | no | Additional namespaces allowed for storing the certificate secrets when the restriction is enabled. |

When `enabled` is `true`, `cert-controller-manager` is started with `--issuer.namespace-restriction` (and, if `allowedTargetNamespaces` is set, `--issuer.namespace-restriction-allowed-target-namespaces`).
