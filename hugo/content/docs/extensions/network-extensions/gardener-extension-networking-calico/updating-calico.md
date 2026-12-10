---
github_repo: 'https://github.com/gardener/gardener-extension-networking-calico'
github_subdir: docs/development
params:
  github_branch: master
path_base_for_github_subdir:
  from: >-
    content/docs/extensions/network-extensions/gardener-extension-networking-calico/updating-calico.md
  to: updating-calico.md
persona: Developers
title: Updating Calico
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
   https://github.com/gardener/gardener-extension-networking-calico/blob/master/docs/development/updating-calico.md
-->


# Updating Calico

This document describes how to update the Calico version shipped by this extension, which
helper scripts exist, and what has to be checked by hand.

A Calico update touches four areas:

| Area | Location | How |
| --- | --- | --- |
| Image tags | `imagevector/images.yaml` | manual (or Renovate) |
| CRDs | `charts/internal/calico/templates/custom-resource-definition/` | `hack/update-calico-crds.sh` (run automatically on Renovate PRs) |
| RBAC, workloads, config | `charts/internal/calico/templates/` | `hack/diff-calico-upstream.sh` + manual porting |
| Go image wiring (only if images are added/removed) | `pkg/calico/types.go`, `imagevector/image_finders.go`, `pkg/charts/utils.go`, `charts/internal/calico/values.yaml` | manual |

> [!NOTE]
> Renovate groups all `quay.io/calico/*` images into a single "calico images" PR. Such a PR
> bumps the image tags, and the
> [`renovate-post-upgrade.yaml`](https://github.com/gardener/gardener-extension-networking-calico/blob/master/.github/workflows/renovate-post-upgrade.yaml) workflow then
> runs `hack/update-calico-crds.sh` and commits the refreshed CRDs back into the PR. RBAC, the
> workloads and the rest of the chart are **not** updated automatically. Use the Renovate PR as a
> starting point and complete it with the remaining steps below (step 6 is already done by the
> workflow, unless it failed because of obsolete CRD files), or replace it with a manual update PR.

## Prerequisites

- `curl`, `git`
- [`yq`](https://github.com/mikefarah/yq) **v4 (mikefarah)** — the Python `yq` is not compatible
- `helm` (to render the chart for verification)
- optional: the VS Code `code` CLI for `diff-calico-upstream.sh --vscode`

## Step-by-step

### 1. Read the upstream release notes

Read the release notes of every version between the current and the target version, e.g.
[`release-notes/v3.33.0-release-notes.md`](https://github.com/projectcalico/calico/blob/release-v3.33/release-notes/v3.33.0-release-notes.md).
Look in particular for:

- changes to the images (new, renamed or removed images, changed entrypoints/binaries),
- changed defaults (e.g. `FelixConfiguration` / `BGPConfiguration` fields),
- deprecations and removals,
- RBAC changes.

### 2. Bump the image tags — do not commit yet

Set the new tag for all Calico images in `imagevector/images.yaml` (all images are released
together and must use the same tag):

```yaml
- name: calico-node
  repository: quay.io/calico/node
  tag: v3.33.1
```

Both scripts read the target version from the **`calico-node` tag** in this file.

> [!IMPORTANT]
> Keep the tag bump **uncommitted** until you have run `diff-calico-upstream.sh`. Without
> arguments, the script takes the *old* version from `imagevector/images.yaml` at `git HEAD`
> and the *new* version from the working tree. If the bump is already committed, both resolve
> to the same version and the diff is empty — pass the versions explicitly in that case
> (see below).

Check that every image actually exists for the new tag, upstream occasionally drops or merges
images (e.g. v3.33 removed `cni`, `typha` and `kube-controllers` in favour of the combined
`quay.io/calico/calico` image):

```bash
for r in node calico third-party-cni-plugins; do
  printf "%s: " "$r"
  curl -s "https://quay.io/api/v1/repository/calico/$r/tag/?specificTag=v3.33.1&onlyActiveTags=true" \
    | yq -p json '.tags | length'
done
# 1 = tag exists, 0 = missing
```

### 3. Diff the upstream manifests

```bash
hack/diff-calico-upstream.sh                    # OLD = HEAD tag, NEW = working-tree tag
hack/diff-calico-upstream.sh v3.32.4 v3.33.1    # explicit versions
```

The script downloads upstream's self-hosted install manifest
[`manifests/calico-typha.yaml`](https://github.com/projectcalico/calico/blob/master/manifests/calico-typha.yaml)
(Kubernetes API datastore, Typha enabled) for both versions and prints a diff of exactly the
parts this chart is derived from:

- `.rules` of the ClusterRoles `calico-node`, `calico-cni-plugin`, `calico-kube-controllers`,
  `calico-tier-getter`
- `.spec.template.spec` of the `calico-node` DaemonSet and the `calico-kube-controllers` and
  `calico-typha` Deployments
- `.data` of the `calico-config` ConfigMap

This isolates *what Calico changed between the two releases*. Changes to image tags in the pod
specs are expected noise.

If you want to diff objects the script does not cover (Services, PDBs, bindings,
ServiceAccounts), split both upstream manifests per object and compare them:

```bash
for v in v3.32.4 v3.33.1; do
  mkdir -p "/tmp/calico-$v"
  curl -fsSL "https://raw.githubusercontent.com/projectcalico/calico/$v/manifests/calico-typha.yaml" \
    | yq -s '"/tmp/calico-'$v'/" + .kind + "_" + .metadata.name' 'select(.kind != "CustomResourceDefinition" and .kind != null)'
done
diff -r /tmp/calico-v3.32.4 /tmp/calico-v3.33.1
```

### 4. Port the changes into the chart

Go through every hunk of the diff and decide whether to carry it over. To hand-merge, the
`--vscode` mode opens each relevant chart file side by side with the upstream object
(LEFT = upstream, raw; RIGHT = chart file, editable):

```bash
hack/diff-calico-upstream.sh --vscode           # NEW version from the working tree
hack/diff-calico-upstream.sh --vscode v3.33.1
```

ClusterRoles are only opened when their rules differ. Workloads and the ConfigMap are always
opened; they are heavily Helm-templated, so expect a lot of templating noise there.

**Carry over** (typical):

- new or changed RBAC rules — but only for the `crd.projectcalico.org` API group, see below,
- changed commands, args, probes and lifecycle hooks,
- new init containers, volumes and volume mounts, and the security context they need
  (e.g. `runAsUser: 0`),
- new environment variables that are relevant for our setup.

**Do not carry over** (typical):

- image references — images always come from `imagevector/images.yaml`
  (`{{ index .Values.images "<name>" }}`),
- rules for the `projectcalico.org` (v3 API server) group; the chart only grants
  `crd.projectcalico.org`,
- upstream parts that do not exist in our chart, e.g. the `upgrade-ipam` init container,
- settings that the chart deliberately templates or overrides (resources, tolerations,
  priority classes, autoscaling, Gardener labels, etc.).

Also check the **Gardener-specific containers** in the chart that are not part of upstream.
They often call Calico binaries directly and break silently when upstream changes binaries or
CLIs. In `daemonset-calico-node.yaml` these are e.g. `cleanup-routes`, `log-mtu-issues`,
`hostpath-init`, `add-snat-rule-to-upstream-dns` and `network-unavailable-condition-ensurer`.
Search the chart for anything that still uses the old CLI:

```bash
grep -rn "calico-node -\|/bin/calico-node\|check-status\|/opt/cni/bin/install" \
  charts/internal/calico/templates --exclude-dir=custom-resource-definition
```

### 5. Update the Go image wiring (only if images were added or removed)

If the set of images changed, update all of these consistently:

- `imagevector/images.yaml` — entries incl. `sourceRepository` and the
  `gardener.cloud/cve-categorisation` labels,
- `pkg/calico/types.go` — image name constants,
- `imagevector/image_finders.go` — image finder functions,
- `pkg/charts/utils.go` — the `images` map passed to the chart,
- `charts/internal/calico/values.yaml` — the `images` defaults,
- `pkg/charts/charts_test.go` — the expected `images` map.

### 6. Re-sync the CRDs

```bash
hack/update-calico-crds.sh            # version from the calico-node tag in images.yaml
hack/update-calico-crds.sh v3.33.1    # explicit version ("v" prefix optional)
```

The script downloads upstream's `manifests/crds.yaml` for the given release and writes one file
per CRD into `charts/internal/calico/templates/custom-resource-definition/`, applying the
Gardener-specific transformations:

- strips the upstream banner and the per-document `# Source:` comments,
- strips the `controller-gen.kubebuilder.io/version` annotation and keeps all other upstream
  annotations (in particular `api-approved.kubernetes.io`, which Kubernetes requires for CRDs
  in `*.k8s.io` groups),
- adds the `gardener.cloud/role: system-component` label.

The script is idempotent.

> [!WARNING]
> The script **never deletes files**. If a release drops a CRD (e.g. v3.32 removed the
> `AdminNetworkPolicy` CRDs), the old file stays behind and the script **fails with an error**
> listing the obsolete files. This is intentional: it makes the Renovate post-upgrade workflow
> fail, so the dropped CRDs are inspected manually instead of being silently kept (deleting a
> CRD file removes the CRD and all of its custom resources on the next deployment). After
> confirming nothing relies on them, remove the files with `git rm` and re-run the script.
> To compare the files in the directory against the CRDs in the upstream manifest:
> ```bash
> curl -fsSL https://raw.githubusercontent.com/projectcalico/calico/v3.33.1/manifests/crds.yaml \
>   | yq -N 'select(.kind == "CustomResourceDefinition") | .metadata.name' | sort
> ```

### 7. Check Renovate

`renovate.json5` contains Calico-specific rules (grouping of `quay.io/calico/*`, forced
`docker` versioning for `quay.io/calico/node`). New images matching `quay.io/calico/.+` are
picked up automatically; adapt the rules (and comments) if images were renamed or removed.

### 8. Verify

```bash
make generate   # if API types or generated files are affected
make check
make test
```

Render the chart and make sure no old binaries or images are referenced any more:

```bash
helm template t charts/internal/calico \
  --set-string global.overlayEnabled=false \
  --set config.felix.bpf.enabled=true \
  --set config.nonPrivileged=true \
  > /tmp/calico-render.yaml
grep -c "calico-node -\|/bin/calico-node\|check-status" /tmp/calico-render.yaml   # expect 0
```

Then test on a real shoot cluster. At least check:

- **Rollout:** all `calico-node` and `calico-typha` (and, if enabled,
  `calico-kube-controllers`) pods are `Running` and `Ready` without restarts; all init
  containers completed successfully (`kubectl -n kube-system logs <calico-node-pod> -c install-cni`).
- **CNI:** the CNI binaries referenced by the CNI config (e.g. `portmap`) are installed on the
  node, new pods get an IP.
- **Health:** `kubectl -n kube-system exec <calico-node-pod> -c calico-node -- calico component node health --felix-ready`
  (add `--bird-ready` only for `backend: bird`).
- **Routes:** inspect `ip route` on the nodes and check which component owns the routes
  (`proto 80` = Felix, `proto bird` = BIRD).
- **Connectivity:** pod-to-pod and node-to-pod across nodes. Note that `kube-system` is
  protected by the `gardener.cloud--deny-all` NetworkPolicy, so only test ports that are
  explicitly allowed (e.g. CoreDNS on `8053`/`9153`).
- **Both network modes:** overlay (`overlay.enabled: true`) and non-overlay
  (`overlay.enabled: false`), including switching between them.

### 9. Commit and open the PR

Commit the tag bump together with all chart, CRD and Go changes in one PR. In the PR
description, link the upstream release notes and call out:

- image changes (new/removed images) — landscapes that mirror or allow-list images need to
  know,
- changed defaults that affect routing or dataplane behaviour,
- RBAC changes,
- the shoot clusters / network modes you tested.

## Script reference

### `hack/update-calico-crds.sh`

```
hack/update-calico-crds.sh [VERSION]
```

| Argument | Default | Description |
| --- | --- | --- |
| `VERSION` | `calico-node` tag in `imagevector/images.yaml` | upstream release tag, with or without leading `v` |

Source: `https://raw.githubusercontent.com/projectcalico/calico/<VERSION>/manifests/crds.yaml`
(the repository is derived from `sourceRepository` of the `calico-node` image).

### `hack/diff-calico-upstream.sh`

```
hack/diff-calico-upstream.sh [OLD_VERSION] [NEW_VERSION]
hack/diff-calico-upstream.sh --vscode [NEW_VERSION]
```

| Argument | Default | Description |
| --- | --- | --- |
| `OLD_VERSION` | `calico-node` tag in `imagevector/images.yaml` at `git HEAD` | version to diff from |
| `NEW_VERSION` | `calico-node` tag in `imagevector/images.yaml` (working tree) | version to diff to |
| `--vscode` / `--code` | – | open chart files side by side with the upstream objects in VS Code instead of printing a diff |

Source: `https://raw.githubusercontent.com/projectcalico/calico/<VERSION>/manifests/calico-typha.yaml`.
CRDs are not covered, use `update-calico-crds.sh` for them.

## Troubleshooting

- **`yq v4 (mikefarah) is required`** — install mikefarah's `yq`; the Python `yq` wrapper
  around `jq` uses a different syntax.
- **The diff is empty** — the tag bump was probably already committed, so `HEAD` and the
  working tree resolve to the same version. Pass both versions explicitly.
- **`failed to fetch …`** — the tag does not exist upstream (check the leading `v`) or GitHub
  is not reachable.
- **`mktemp: … Operation not permitted`** — the scripts create temporary files with `mktemp`,
  which honours `TMPDIR`. Make sure `TMPDIR` (default `/var/folders/…` on macOS, `/tmp` on
  Linux) points to a writable directory, e.g. `TMPDIR=~/tmp hack/diff-calico-upstream.sh`.
- **`error: … vendored CRD file(s) are not present in …`** — the target release dropped CRDs,
  see the warning in [step 6](#6-re-sync-the-crds).
