---
github_repo: 'https://github.com/gardener/gardener-extension-shoot-falco-service'
github_subdir: docs
params:
  github_branch: main
path_base_for_github_subdir:
  from: >-
    content/docs/extensions/others/gardener-extension-shoot-falco-service/deploying-on-seeds-and-runtime.md
  to: deploying-on-seeds-and-runtime.md
title: Deploying On Seeds And Runtime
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
   https://github.com/gardener/gardener-extension-shoot-falco-service/blob/main/docs/deploying-on-seeds-and-runtime.md
-->


# Deploying Falco on Seeds and the Runtime (Garden) Cluster

Besides shoot clusters, the Falco extension can protect the clusters that make up
a Gardener landscape itself:

- **Seeds** — including non-Gardener-managed seeds (often called *soils*), i.e.
  seed clusters that Gardener does not manage as a shoot.
- **The runtime cluster** — the cluster that hosts the Gardener Operator and the
  virtual garden (a *garden*-class deployment).

Unlike shoot deployments, these are driven by the `Seed` and `Garden` resources
rather than the `Shoot` resource, and there are important differences in how
configuration is defaulted, validated, and where referenced resources live.

> [!IMPORTANT]
> **Runtime (garden-class) deployment does not work in released Gardener landscapes yet.**
> The extension requires a *garden kubeconfig* (`GARDEN_KUBECONFIG`) at startup: `NewActuator`
> builds the garden client from it unconditionally and **fails to start if it is unset**, so
> the controller never comes up on a runtime cluster without it. Gardener only injects this
> kubeconfig into the runtime extension deployment as of
> [gardener/gardener#16002](https://github.com/gardener/gardener/pull/16002), which is merged
> but **not yet in a Gardener release**. Until a Gardener version that ships it is available,
> use garden-class deployment in the local development setup only (which wires up the
> kubeconfig — see [Local development](#local-development-and-testing)). Seed-class deployment
> is unaffected and works today.
> 
> Note: today the extension reads garden-referenced resources from the **runtime cluster**
> (its own `garden` namespace), not from the virtual garden — see
> [the secret-location pitfall](#pitfalls). Reading them from the virtual garden would be a
> separate, future change on top of the kubeconfig injection.

## How it differs from shoot deployments

| Aspect | Shoot | Seed (soil) | Garden (runtime) |
| --- | --- | --- | --- |
| Driving resource | `Shoot` | `Seed` | `Garden` |
| Lives in | virtual garden | virtual garden | runtime cluster |
| Falco namespace | `kube-system` | `falco` | `falco` |
| Admission webhook (mutation + validation) | Yes | Yes | **No** (object is on the runtime cluster, not the virtual garden) |
| Version / rules defaulting + auto-update | Yes | Yes | **No** — you provide and maintain everything |
| Destination defaulting | Yes | **No** — must be set explicitly | **No** — must be set explicitly |
| Per-worker-pool adaptive resources | Yes (`falco-wp-<pool>` DaemonSets) | **No** — single monolithic `falco` DaemonSet | **No** — single monolithic `falco` DaemonSet |
| Allowed event destinations | all | `stdout`, `custom`, `opensearch`, `splunk` (**not** `logging`) | `stdout`, `custom`, `opensearch`, `splunk` (**not** `logging`) |

### Defaulting, auto-update, and validation

The mutating and validating admission webhooks are registered for `Shoot` **and `Seed`**
objects — both live in the virtual garden, so the webhook reaches them. The `Garden`
object lives on the **runtime cluster**, which the webhook does not reach, so it is not
covered at all. This gives three different behaviours:

- **Shoot** — full mutation: Falco version, rules, auto-update, and a default destination
  are all filled in for you, and the config is validated at admission time.
- **Seed** — the webhook runs, so the Falco version, rules, and **auto-update** are
  defaulted just like shoots. The one difference is that a **destination is not
  defaulted**: only destinations valid for a seed are allowed and you must set one
  explicitly.
- **Garden (runtime)** — **no webhook at all**. You must provide a **complete**
  `FalcoServiceConfig` (version, rules, destination), and there is **no auto-update** —
  you bump `falcoVersion` yourself when a newer version appears in the `FalcoProfile`.

Because the webhook does not run for garden-class (and may not be deployed at all in
some setups), the extension **also validates the config inline** during reconciliation
(`ValidateForSeed` / `ValidateForGarden`). An invalid config makes the reconcile fail
with a descriptive error instead of being rejected at admission time.

### No per-pool adaptive resources

The [adaptive resources](/docs/extensions/others/gardener-extension-shoot-falco-service/falco-configuration/) feature sizes one Falco DaemonSet
per worker pool from the pool's machine type. A seed/soil or the runtime cluster has
no Gardener worker pools, so this does not apply. On seed/garden the extension deploys
a single DaemonSet named `falco` in the `falco` namespace.

Consequently the following `falcoConfig` fields are **rejected** by the inline
validation for seed/garden deployments:

- `workerPoolResources` and `workerPoolEngineConfig` — there are no worker pools to key on.
- Resource **formula expressions** in `resources` (e.g. `"NodeCPU < 2 ? 200 : 400"`) —
  these can only be evaluated against a worker pool's machine-type capacity, which does
  not exist here. Use **plain Kubernetes quantities** (`"500m"`, `"2Gi"`) instead.

Global `resources` (plain quantities) and global `engineConfig` **are** honored.

## Deploying Falco on a seed

A seed-class `FalcoServiceConfig` is added to the `Seed` object in the (virtual)
garden. The Falco workloads are created in the `falco` namespace **on the seed
cluster** itself.

### 1. Provide the referenced secret

Event destinations such as `opensearch` reference a secret. For a `Seed`, Gardener
resolves `spec.resources` references from the **`garden` namespace of the virtual
garden**. Create the secret there:

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: opensearch-config
  namespace: garden          # virtual garden, garden namespace
type: Opaque
stringData:
  hostport: "https://opensearch.example.com:9200"
  index: "falco"
  # ... further falcosidekick OpenSearch options
```

### 2. Map the secret into the seed's `spec.resources`

```yaml
spec:
  resources:
  - name: opensearch-config
    resourceRef:
      apiVersion: v1
      kind: Secret
      name: opensearch-config
```

### 3. Add the Falco extension to the seed

```yaml
spec:
  extensions:
  - type: shoot-falco-service
    providerConfig:
      apiVersion: falco.extensions.gardener.cloud/v1alpha1
      kind: FalcoServiceConfig
      falcoVersion: "0.45.2"                 # pin explicitly; no auto-update on seeds
      destinations:
      - name: opensearch
        resourceSecretName: opensearch-config
```

> [!NOTE]
> `logging` is **not** a valid destination on a seed (it targets the shoot's logging
> stack, which does not exist here). Use `opensearch`, `custom`, `splunk`, or `stdout`.

After the seed reconciles, verify in the **seed cluster**:

```bash
kubectl -n falco get daemonset,deployment
# falco (DaemonSet) and falcosidekick (Deployment) should be present and ready
```

On removal of the extension, the extension deletes the `falco` namespace it created.

## Deploying Falco on the runtime (garden) cluster

> [!IMPORTANT]
> Not functional in a released landscape yet — see the note at the top.

The flow mirrors the seed case, with these differences:

- The config is added to the cluster-scoped **`Garden`** object on the **runtime
  cluster** (not the virtual garden).
- Gardener does **not** project `ref-` secrets for `Garden` resources. The extension
  does this itself: it reads the referenced resources and copies **only those the
  `FalcoServiceConfig` actually references** into its own namespace as `ref-<name>`.
  It reads the sources from the `garden` namespace **on the runtime cluster**, which
  is why the referenced secret must be created there.

```yaml
# Secret: runtime cluster, garden namespace
apiVersion: v1
kind: Secret
metadata:
  name: opensearch-config
  namespace: garden          # runtime cluster, garden namespace
type: Opaque
stringData:
  hostport: "https://opensearch.example.com:9200"
  index: "falco"
---
# Garden object: runtime cluster
spec:
  resources:
  - name: opensearch-config
    resourceRef:
      apiVersion: v1
      kind: Secret
      name: opensearch-config
  extensions:
  - type: shoot-falco-service
    providerConfig:
      apiVersion: falco.extensions.gardener.cloud/v1alpha1
      kind: FalcoServiceConfig
      falcoVersion: "0.45.2"
      destinations:
      - name: opensearch
        resourceSecretName: opensearch-config
```

## Pitfalls

- **Runtime needs a garden kubeconfig (not released yet).** `NewActuator` builds the garden
  client from `GARDEN_KUBECONFIG` unconditionally and errors out if it is unset, so the
  controller cannot start on a runtime cluster without it. Gardener injects this kubeconfig
  into the runtime extension only as of
  [gardener/gardener#16002](https://github.com/gardener/gardener/pull/16002) — merged, not yet
  released. Until then, runtime deployment only works in the local development setup.
- **`logging` is not allowed on seed/garden.** It targets the shoot's logging stack; use
  `opensearch`/`custom`/`splunk`/`stdout`.
- **A destination is never defaulted on seed/garden.** Even though seeds otherwise get
  webhook defaulting, the destination must always be set explicitly (and must be a
  seed-valid destination). Garden has no webhook, so nothing is defaulted at all — supply
  a complete `providerConfig` (version, rules, destination).
- **Auto-update: seeds yes, garden no.** Seeds are mutated by the admission webhook, so
  Falco version and auto-update are defaulted just like shoots. The `Garden` object is on
  the runtime cluster, outside the webhook's reach, so garden deployments get **no**
  auto-update — bump `falcoVersion` yourself when a newer version appears in the
  `FalcoProfile`.
- **Secret location is easy to get wrong.** Seed: `garden` namespace of the **virtual
  garden** (gardenlet resolves `Seed` `spec.resources` there). Garden/runtime: `garden`
  namespace of the **runtime cluster** — the extension reads the source from its own
  namespace (`ex.GetNamespace()`, i.e. `garden`) on the runtime cluster and projects it
  as `ref-<name>`. Putting the secret in `garden-local`, `seed-local`, or the wrong
  cluster silently yields an unresolved reference.
- **No adaptive resources.** `workerPoolResources`, `workerPoolEngineConfig`, and
  resource formula expressions are rejected. Use plain quantities for `resources`.
- **Shared `falco` namespace.** Both seed-class and garden-class deployments use the
  `falco` namespace. Running a soil (seed-class) and the runtime (garden-class) Falco on
  the *same* cluster is **strongly discouraged**: they collide on the `falco` namespace,
  and deleting one tears the namespace down for the other. If a cluster is both the
  runtime and a soil, decide which role Falco protects and configure only that one.
- **`--extension-classes` must be set.** The controller reconciles only the classes
  listed in `--extension-classes` (any subset of `shoot`, `seed`, `garden`). It is a
  hard error to start the controller without it — there is intentionally no default,
  so a missing flag fails fast rather than silently reconciling nothing.

## Local development and testing

The local Gardener setup wires up a garden kubeconfig, so **both** seed-class and
garden-class deployments can be exercised there despite the release gap above.

- End-to-end harness: `.claude/agents/run-seed-garden-harness.md` contains **two
  independent manual sub-flows** — one for seed-class and one for garden-class. They are
  **not** chained; each sets up, verifies (deploy → event generator → check →), and tears
  down on its own. Run **one class at a time**: both use the `falco` namespace, so they
  must not be active simultaneously on the same cluster.
- Automated: `test/integration/test_falco.py::test_falco_on_non_gardener_managed_seed`
  deploys Falco seed-class, verifies the DaemonSet + falcosidekick come up, runs the
  event generator, confirms falcosidekick receives events, and checks the `falco`
  namespace is deleted on teardown. It is gated behind `--seed-kubeconfig` and is
  skipped when that is not provided.

## Open questions (to discuss in the team)

### Where should runtime-cluster referenced resources live, and is `GARDEN_KUBECONFIG` needed for garden-class at all?

Today, garden-class deployments read their referenced resources (destination secrets,
custom-rule configmaps) from the **runtime cluster** — the extension's own `garden`
namespace — via `a.client`. The garden-class reconcile uses `a.runtimeClient` for the
`Garden` object and `a.client` for the ref resources; it does **not** use the garden
client built from `GARDEN_KUBECONFIG` anywhere.

Despite that, `NewActuator` builds that garden client from `GARDEN_KUBECONFIG`
**unconditionally** and fails to start if it is unset. So a garden-class deployment is
currently forced to carry a working `GARDEN_KUBECONFIG` purely to construct a client it
never uses — which is why runtime deployment is blocked on
[gardener/gardener#16002](https://github.com/gardener/gardener/pull/16002) even though no
garden-class code path actually consumes the garden connection.

Two mutually exclusive directions:

1. **Keep referenced resources on the runtime cluster** (the current behaviour). In that
   case the `GARDEN_KUBECONFIG` requirement for garden-class is unnecessary and should be
   dropped: build the garden client lazily (only when a seed-class extension needs it, via
   `getSeed`), so garden-class no longer depends on PR #16002 at all.
1. **Put referenced resources in the virtual garden** (mirroring how seeds resolve
   `spec.resources`). This feels awkward for a runtime cluster, but if chosen it genuinely
   needs `GARDEN_KUBECONFIG` **and** a code change so `reconcileGardenRefSecrets` reads the
   source via the garden client (virtual garden) while still writing the `ref-<name>` copy
   to the runtime cluster.

The seed-class path is unaffected either way: it legitimately needs `GARDEN_KUBECONFIG`
because `getSeed` reads the `Seed` object from the virtual garden.
