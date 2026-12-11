---
outline: 3
title: '2026'
weight: -2026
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


# Gardener Review Meetings (2026)

In case you couldn't participate and are interested in catching up, you can find the contents of the review meetings we have had in 2026 here.

Meetings are recorded and published on [Gardener's YouTube channel](https://www.youtube.com/playlist?list=PLozz-rrEP0dvhVTsHqa8plb7Ai6dG6Ox4).

Check back regularly for updates and upcoming topics!

## Reviews

### 2026/12/16 - Kubernetes v1.37 Special Edition

[📽️ Recording](https://youtu.be/yl1dMQRbWUw)

#### Demo Agenda 📋

_Presenters:_ [@shafeeqes](https://github.com/shafeeqes)

| Duration | Topic                                                        | Reference(s)                                                     |
| -------- | ------------------------------------------------------------ | ------------------------------------------------------- |
| `15m` | 🎓 Graduation Ceremony<br><small>_Graduated to GA_</small> | [KEP-5207](https://kep.k8s.io/5207), [KEP-1710](https://kep.k8s.io/1710), [KEP-4817](https://kep.k8s.io/4817), [KEP-5004](https://kep.k8s.io/5004), [KEP-5055](https://kep.k8s.io/5055), [KEP-5328](https://kep.k8s.io/5328), [KEP-4192](https://kep.k8s.io/4192), [KEP-4317](https://kep.k8s.io/4317), [KEP-3257](https://kep.k8s.io/3257), [KEP-4951](https://kep.k8s.io/4951), [KEP-3085](https://kep.k8s.io/3085), [KEP-5295](https://kep.k8s.io/5295) |
| `15m` | 🌸 Beta Bloom<br><small>_Alpha -> Beta Promotions_</small> | [KEP-2021](https://kep.k8s.io/2021), [KEP-5793](https://kep.k8s.io/5793), [KEP-4671](https://kep.k8s.io/4671), [KEP-5710](https://kep.k8s.io/5710), [KEP-5729](https://kep.k8s.io/5729), [KEP-2570](https://kep.k8s.io/2570), [KEP-5030](https://kep.k8s.io/5030), [KEP-4568](https://kep.k8s.io/4568), [KEP-5966](https://kep.k8s.io/5966), [KEP-6178](https://kep.k8s.io/6178), [KEP-3926](https://kep.k8s.io/3926) |
| `10m` | 🗞️ Fresh Off The Press<br><small>_New Alpha Features_</small> | [KEP-5836](https://kep.k8s.io/5836), [KEP-5683](https://kep.k8s.io/5683), [KEP-6012](https://kep.k8s.io/6012), [KEP-5547](https://kep.k8s.io/5547), [KEP-6032](https://kep.k8s.io/6032) |
| `5m` | 🧼 Security, Deprecations & Removals | [kubernetes#137556](https://github.com/kubernetes/kubernetes/issues/137556), [KEP-5495](https://kep.k8s.io/5495), [kubernetes#138671](https://github.com/kubernetes/kubernetes/pull/138671), [kubernetes#140226](https://github.com/kubernetes/kubernetes/pull/140226), [KEP-5573](https://kep.k8s.io/5573) |
| `15m` | 🪴 What's Changing In Gardener | [#15602](https://github.com/gardener/gardener/issues/15602), [#15771](https://github.com/gardener/gardener/pull/15771) |

<hr />

### 2026/12/09 - [v1.156](https://github.com/gardener/gardener/releases/tag/v1.156.0) Release

[📽️ Recording](https://youtu.be/Mxt93oAHImk)

#### Demo Agenda 📋

| Presenter(s)  | Duration | Topic                                                        | Reference(s)                                                     |
| ----------- | -------- | ------------------------------------------------------------ | ------------------------------------------------------- |
| [@fhardt](https://github.com/fhardt) | `5m` | 💪 Forceful Deletion of Stuck `ManagedResource`s | [#15972](https://github.com/gardener/gardener/pull/15972) |
| [@rfranzke](https://github.com/rfranzke) | `10m` | 🛠️ Keeping To-Be-Rolled `Node`s Functional | [#16188](https://github.com/gardener/gardener/pull/16188) |
| [@iypetrov](https://github.com/iypetrov) | `5m` | 📊 Structured Access Log Parsing for Istio | [#16047](https://github.com/gardener/gardener/pull/16047) |
| [@jan-meis](https://github.com/jan-meis) | `10m` | 🌱 Relocating ETCD Backup Buckets | [#16127](https://github.com/gardener/gardener/pull/16127) |
| [@domdom82](https://github.com/domdom82) | `10m` | 🚏 VPN2 Policy-Based Multipath Routing | [vpn2#355](https://github.com/gardener/vpn2/pull/355) |
| [@oliver-goetz](https://github.com/oliver-goetz) | `5m` | 🌐 Istio Updates | [#16316](https://github.com/gardener/gardener/pull/16316), [#16343](https://github.com/gardener/gardener/pull/16343) |

#### No Demo, But Still Worth Celebrating 🎉

- 🪓 [DEPENDENCY] All major provider extensions have migrated to flow/SDK-based infrastructure reconciliation, so the `extensions/pkg/terraformer` package has been removed. [#16307](https://github.com/gardener/gardener/pull/16307)
- 🪓 [OPERATOR] The managed service principal feature has been removed. Operator-provisioned per-tenant Azure service principal secrets (labeled `azure.provider.extensions.gardener.cloud/purpose=tenant-service-principal-secret`) are no longer read or injected by the cloudprovider webhook. [gardener-extension-provider-azure#1651](https://github.com/gardener/gardener-extension-provider-azure/pull/1651)
- ❗️ [OPERATOR] The settings for the brotli compression in `ManagedResources` are optimized which causes all compressed secrets to be re-created once during the update. [#16324](https://github.com/gardener/gardener/pull/16324)
- 🐛 [USER] Fixed an issue where pending manual in-place worker pools were not correctly updated in the Shoot status. [#16396](https://github.com/gardener/gardener/pull/16396)

<hr />

### 2026/11/18 - [Hack The Garden](https://gardener.cloud/community/hackathons/2026-11/) Wrap Up

[📽️ Recording](https://youtu.be/4uUhZaSlYdE)

#### Demo Agenda 📋

| Presenter(s)  | Duration | Topic                                                        | Reference(s)                                                     |
| ----------- | -------- | ------------------------------------------------------------ | ------------------------------------------------------- |
| [@Velin-Todorov](https://github.com/Velin-Todorov) | `5m` | 🤏 Make Gardener Small Again! | [hackathon#84](https://github.com/gardener/hackathon/issues/84), [Summary](/community/hackathons/2026-11/#-make-gardener-small-again) |
| [@matthias-horne](https://github.com/matthias-horne) | `5m` | 🔗 Compatibility between Extensions and Gardener | [hackathon#99](https://github.com/gardener/hackathon/issues/99), [Summary](/community/hackathons/2026-11/#-compatibility-between-extensions-and-gardener) |
| [@LucaBernstein](https://github.com/LucaBernstein) | `5m` | 🚦 Make Core Gardener Resources Compatible with `kstatus` | [hackathon#97](https://github.com/gardener/hackathon/issues/97), [Summary](/community/hackathons/2026-11/#-make-core-gardener-resources-compatible-with-kstatus) |
| [@timebertt](https://github.com/timebertt) | `5m` | 🛜 Switching CNIs | [hackathon#43](https://github.com/gardener/hackathon/issues/43), [Summary](/community/hackathons/2026-11/#-switching-cnis) |
| [@BoHristova](https://github.com/BoHristova) | `5m` | 📜 Beginner's Guide to Gardener | [hackathon#98](https://github.com/gardener/hackathon/issues/98), [Summary](/community/hackathons/2026-11/#-beginners-guide-to-gardener) |
| [@majst01](https://github.com/majst01), [@ScheererJ](https://github.com/ScheererJ) | `5m` | ⚙️ [[GEP-28](https://github.com/gardener/enhancements/blob/main/geps/0028-self-hosted-shoot-clusters/README.md)] Bootstrap a Self-Hosted Shoot on Cloud Infrastructure | [hackathon#88](https://github.com/gardener/hackathon/issues/88), [Summary](/community/hackathons/2026-11/#-gep-28-bootstrap-a-self-hosted-shoot-on-cloud-infrastructure) |
| [@Kostov6](https://github.com/Kostov6) | `5m` | 🧩 [[GEP-28](https://github.com/gardener/enhancements/blob/main/geps/0028-self-hosted-shoot-clusters/README.md)] Don't Require a Provider Extension for Unmanaged Infrastructure | [hackathon#89](https://github.com/gardener/hackathon/issues/89), [Summary](/community/hackathons/2026-11/#-gep-28-dont-require-a-provider-extension-for-unmanaged-infrastructure) |
| [@hown3d](https://github.com/hown3d) | `5m` | 🌐 Native Routing in the Local Dev Setup | [hackathon#67](https://github.com/gardener/hackathon/issues/67), [Summary](/community/hackathons/2026-11/#-native-routing-in-the-local-dev-setup) |
| [@databus23](https://github.com/databus23) | `5m` | 🚧 Introduce a Machine Maintenance Phase | [hackathon#102](https://github.com/gardener/hackathon/issues/102), [Summary](/community/hackathons/2026-11/#-introduce-a-machine-maintenance-phase) |

#### No Demo, But Still Worth Celebrating 🎉

- 📋 Discussion about AI guidelines for Gardener contributions – [hackathon#96](https://github.com/gardener/hackathon/issues/96)
- 🗂️ Discussion about moving generic extensions to the `gardener` GitHub organization – [hackathon#93](https://github.com/gardener/hackathon/issues/93)

<hr />

### 2026/11/11 - [v1.155](https://github.com/gardener/gardener/releases/tag/v1.155.0) Release

[📽️ Recording](https://youtu.be/xd8jeO7bk_A)

#### Demo Agenda 📋

| Presenter(s)  | Duration | Topic                                                        | Reference(s)                                                     |
| ----------- | -------- | ------------------------------------------------------------ | ------------------------------------------------------- |
| [@wpross](https://github.com/wpross) | `5m` | 🏗️ Multi-Arch `gardener-node-agent` Image for `remote` Setup | [#15944](https://github.com/gardener/gardener/pull/15944) |
| [@timuthy](https://github.com/timuthy) | `10m` | 🔑 Garden Cluster Kubeconfig for Runtime Extensions | [#15940](https://github.com/gardener/gardener/pull/15940) |
| [@cerealsnow](https://github.com/cerealsnow) | `5m` | 🌍 Dedicated `DNSRecord` for `dashboard`/`discovery-server` | [#16006](https://github.com/gardener/gardener/pull/16006) |
| [@ialidzhikov](https://github.com/ialidzhikov) | `10m` | 🔄 `gardenadm restore` for Self-Hosted `Shoot` Clusters | [#15264 (issue)](https://github.com/gardener/gardener/issues/15264) |
| [@TeodorDichev](https://github.com/TeodorDichev) | `5m` | 🔍 Programmatic & CLI Log Access For `VictoriaLogs` | [#16066](https://github.com/gardener/gardener/pull/16066) |
| [@iypetrov](https://github.com/iypetrov) | `5m` | 💾 Strip Unused `Cluster` Spec Blobs From `logging` Informer Cache | [logging#566](https://github.com/gardener/logging/pull/566) |

#### No Demo, But Still Worth Celebrating 🎉

- 🪓 [OPERATOR] The managed service principal feature has been removed. Operator-provisioned per-tenant Azure service principal secrets (labeled `azure.provider.extensions.gardener.cloud/purpose=tenant-service-principal-secret`) are no longer read or injected by the cloudprovider webhook. [gardener-extension-provider-azure#1651](https://github.com/gardener/gardener-extension-provider-azure/pull/1651)
- 🐛 [OPERATOR] Fixed a race during credentials rotation where a stale cache read could undo the ETCD encryption key switch or cause rotation steps (such as taking an ETCD snapshot or creating `StorageVersionMigration` resources) to be redundantly re-run. This affects both the ETCD peer CA rollout during CA rotation and the ETCD encryption key rotation for `kube-apiserver` and `gardener-apiserver`. [#16193](https://github.com/gardener/gardener/pull/16193)
- 🐛 [USER] Fixed a bug that would skip cleanup of shoot resource if they are owned by a user-deployed `gardener-resource-manager`, e.g., when using a shoot as a garden runtime or seed cluster of another Gardener environment. [#16183](https://github.com/gardener/gardener/pull/16183)

<hr />

### 2026/10/28 - [v1.154](https://github.com/gardener/gardener/releases/tag/v1.154.0) Release

[📽️ Recording](https://youtu.be/aq3M3-C0U14)

#### Demo Agenda 📋

| Presenter(s)  | Duration | Topic                                                        | Reference(s)                                                     |
| ----------- | -------- | ------------------------------------------------------------ | ------------------------------------------------------- |
| [@matthias-horne](https://github.com/matthias-horne) | `5m` | ✍️ Pod Selector Overwrite Option in `NetworkPolicy`s | [#15661](https://github.com/gardener/gardener/pull/15661) |
| [@jan-meis](https://github.com/jan-meis) | `5m` | 🔒 Forbid Manual Modification of `gardener` Finalizers | [#15822](https://github.com/gardener/gardener/pull/15822) |
| [@cerealsnow](https://github.com/cerealsnow) | `5m` | 🌍 Dedicated `DNSRecord` for `dashboard`/`discovery-server` | [#16006](https://github.com/gardener/gardener/pull/16006) |
| [@hebelsan](https://github.com/hebelsan) | `5m` | ☁️ Bring-Your-Own Subnet Support | [gardener-extension-provider-gcp#1493](https://github.com/gardener/gardener-extension-provider-gcp/pull/1493) |
| [@timebertt](https://github.com/timebertt) | `5m` | ☁️ `cloud-controller-manager-local` Implements Node Controller | [#15768](https://github.com/gardener/gardener/pull/15768) |

#### No Demo, But Still Worth Celebrating 🎉

- 🪓 [OPERATOR] Gardener does no longer support Garden, Seed, or Shoot clusters with Kubernetes version `1.32`. Make sure to upgrade all existing clusters before upgrading to this Gardener version. [#15860](https://github.com/gardener/gardener/pull/15860)
- 🐛 [USER] In-place update worker pools (`AutoInPlaceUpdate` and `ManualInPlaceUpdate`) are no longer stuck as pending in the Shoot status when an unrelated worker pool fails to become available. [#15848](https://github.com/gardener/gardener/pull/15848)
- 🐛 [OPERATOR] An issue has been fixed that caused a hibernated Shoot's `status.hibernated` field to be incorrectly set to `false` at the end of a successful migrate phase of control plane migration. This would then cause the restore phase to get stuck until an operator manually intervened to set the `status.hibernated` field back to `true`. [#16011](https://github.com/gardener/gardener/pull/16011)
- ✨ [OPERATOR] `gardener-operator` now reconciles the `Garden` when an `Extension` is created, deleted, or its `.spec.resources` change (e.g., when `autoEnable: [garden]` is added), instead of waiting for the next sync period. [#15932](https://github.com/gardener/gardener/pull/15932)

<hr />

### 2026/10/14 - [v1.153](https://github.com/gardener/gardener/releases/tag/v1.153.0) Release

[📽️ Recording](https://youtu.be/RTE_II5aTIk)

#### Demo Agenda 📋

| Presenter(s)  | Duration | Topic                                                        | Reference(s)                                                     |
| ----------- | -------- | ------------------------------------------------------------ | ------------------------------------------------------- |
| [@shafeeqes](https://github.com/shafeeqes) | `5m` | 🫆 HTTPS for Local Setup Registry | [#15642](https://github.com/gardener/gardener/pull/15642) |
| [@jan-meis](https://github.com/jan-meis) | `5m` | ⏱️ Improved `virtual-garden-kube-apiserver` Graceful Watch Termination | [#15708](https://github.com/gardener/gardener/pull/15708) |
| [@matthias-horne](https://github.com/matthias-horne) | `5m` | ✍️ Pod Selector Overwrite Option in `NetworkPolicy`s | [#15661](https://github.com/gardener/gardener/pull/15661) |
| [@seshachalam-yv](https://github.com/seshachalam-yv) | `10m` | 📉 HA `etcd` Scale-In Support in `etcd-druid` | [etcd-druid#1426](https://github.com/gardener/etcd-druid/pull/1426) |
| [@voelzmo](https://github.com/voelzmo) | `5m` | 📊 Overhauled `kube-apiserver` Health Dashboard | [#15813](https://github.com/gardener/gardener/pull/15813), [#15828](https://github.com/gardener/gardener/pull/15828) |
| [@timuthy](https://github.com/timuthy) | `5m` | 🧠 Significantly Improved Memory Footprint of `gardener-admission-controller` | [#15837](https://github.com/gardener/gardener/pull/15837) |

#### No Demo, But Still Worth Celebrating 🎉

- ❗️ [OPERATOR] The `CustomDNSServerInNodeLocalDNS` feature gate has graduated to GA and cannot be disabled anymore. The feature gate can be dropped from `gardenlet` configurations. [#15904](https://github.com/gardener/gardener/pull/15904)
- ❗️ [OPERATOR] Promoted `BackupEntryForGarden` feature gate to GA. [#15869](https://github.com/gardener/gardener/pull/15869)

<hr />

### 2026/09/30 - [v1.152](https://github.com/gardener/gardener/releases/tag/v1.152.0) Release

[📽️ Recording](https://youtu.be/IC4JdT2u3ek)

#### Demo Agenda 📋

| Presenter(s)  | Duration | Topic                                                        | Reference(s)                                                     |
| ----------- | -------- | ------------------------------------------------------------ | ------------------------------------------------------- |
| [@acumino](https://github.com/acumino) | `5m` | 🔄 `Shoot` Maintenance Reconciliation for Failed-State Shoots with Healthy Conditions | [#15706](https://github.com/gardener/gardener/pull/15706) |
| [@ScheererJ](https://github.com/ScheererJ) | `10m` | 🛠️ Local `gardenadm` Development Setup Now Uses GinK (Gardener-in-KinD) | [#15625](https://github.com/gardener/gardener/pull/15625) |

#### No Demo, But Still Worth Celebrating 🎉

- ❗️ [DEPENDENCY] Provider extensions now must define `MachineDeployment.PoolName` or Gardener will throw an error. Before the fix this value was not checked causing issues during manual worker pool rollout. [#15668](https://github.com/gardener/gardener/pull/15668)
- 🐛 [OPERATOR] The shoot maintenance controller now properly re-enqueues for immediate retry when encountering an optimistic locking conflict during the dry-run update check instead of prematurely marking the maintenance as failed. [#15756](https://github.com/gardener/gardener/pull/15756)
- 🐛 [OPERATOR] The next-generation DNS controller no longer fails to create a TXT record (e.g. an ACME `_acme-challenge` DNS-01 challenge record) when a wildcard CNAME shadows the queried name. A CNAME answer to the pre-write TXT lookup is now treated as "no record present" instead of a hard error, so the record is created and certificate renewals proceed. [external-dns-management#1090](https://github.com/gardener/external-dns-management/pull/1090)

<hr />

### 2026/09/23 - [v1.151](https://github.com/gardener/gardener/releases/tag/v1.151.0) Release

[📽️ Recording](https://youtu.be/IattXdELxSc)

#### Demo Agenda 📋

| Presenter(s)  | Duration | Topic                                                        | Reference(s)                                                     |
| ----------- | -------- | ------------------------------------------------------------ | ------------------------------------------------------- |
| [@DobromirNPeev](https://github.com/DobromirNPeev) | `5m` | 🕵️‍♂️ `kube-api-linter` Plugin for `golangci-lint` | [#15550](https://github.com/gardener/gardener/pull/15550) |
| [@petersutter](https://github.com/petersutter), [@grolu](https://github.com/grolu) | `10m` | 🕹 Gardener Dashboard Update | [1.85.0 (release)](https://github.com/gardener/dashboard/releases/tag/1.85.0) |
| [@timuthy](https://github.com/timuthy) | `5m` | 📡 `gardener.clusterTypes` Helm Values for Extension Installation | [#15566](https://github.com/gardener/gardener/pull/15566) |


#### No Demo, But Still Worth Celebrating 🎉

- ❗️ [OPERATOR] The `MTUCustomizer` feature gate has been promoted to beta, defaulting to `false`. In a future release the feature gate will be promoted to GA and reenabling the MTU-Customizer deployment in Seeds will no longer be possible [gardener-extension-provider-aws#1907](https://github.com/gardener/gardener-extension-provider-aws/pull/1907)
- 🐛 [OPERATOR] The false deprecation warning for `spec.dns.providers[].secretName` is no longer emitted for Shoots whose `secretName` is synced from `credentialsRef`. The warning still appears when the deprecated field is set by the user. [#15016](https://github.com/gardener/gardener/pull/15016)

<hr />

### 2026/09/16 - [v1.150](https://github.com/gardener/gardener/releases/tag/v1.150.0) Release

[📽️ Recording](https://youtu.be/jUgYGYulHwY)

#### Demo Agenda 📋

| Presenter(s)  | Duration | Topic                                                        | Reference(s)                                                     |
| ----------- | -------- | ------------------------------------------------------------ | ------------------------------------------------------- |
| [@adenitiu](https://github.com/adenitiu) | `5m` | 🔔 `ManagedResourcesHonored` Constraint Status | [#15287](https://github.com/gardener/gardener/pull/15287) |
| [@DockToFuture](https://github.com/DockToFuture) | `10m` | 🚪 New [Envoy Gateway](https://www.envoyproxy.io/) Extension for `Shoot`s | [extension-envoy-gateway (repo)](https://github.com/gardener/gardener-extension-envoy-gateway) |
| [@rfranzke](https://github.com/rfranzke) | `5m` | 📌 Pin `Shoot` Control Plane to `Seed` Availability Zones | [#15420](https://github.com/gardener/gardener/pull/15420) |
| [@shafeeqes](https://github.com/shafeeqes) | `5m` | 🎮 Controller Load on ETCD Restart | [#15568](https://github.com/gardener/gardener/pull/15568) |

#### No Demo, But Still Worth Celebrating 🎉

- ❗️ [OPERATOR] The `events.k8s.io/events` override for the `etcd-events` instance is now explicitly configured in Kube API server deployments, alongside the the already existing `/events` override. [#15536](https://github.com/gardener/gardener/pull/15536)
- 🐛 [OPERATOR] HTTP keep-alive in `istio-ingressgateway` is enabled again unconditionally to fix breaking connections to the API servers. [#15539](https://github.com/gardener/gardener/pull/15539)

<hr />

### 2026/08/19 - [v1.149](https://github.com/gardener/gardener/releases/tag/v1.149.0) Release

[📽️ Recording](https://youtu.be/Y9sqwVqV2Es)

#### Demo Agenda 📋

| Presenter(s)  | Duration | Topic                                                        | Reference(s)                                                     |
| ----------- | -------- | ------------------------------------------------------------ | ------------------------------------------------------- |
| [@hebelsan](https://github.com/hebelsan) | `10m` | ☁️ AWS: Better Support for BYO Infrastructure | [gardener-extension-provider-aws#1741](https://github.com/gardener/gardener-extension-provider-aws/pull/1741) |
| [@shafeeqes](https://github.com/shafeeqes) | `10m` | 🔐 Custom Registry CA Bundle Support | [#15150](https://github.com/gardener/gardener/pull/15150) |

#### No Demo, But Still Worth Celebrating 🎉

- 🪓 [DEPENDENCY] The `github.com/gardener/gardener/pkg/utils/imagevector` functions `Read`, `ReadFile`, and `WithEnvOverride` now return an additional `*CABundle` value. Additionally, the `WithEnvOverride` function accepts a new `caBundle *CABundle` parameter. Extensions using these functions must update on their side accordingly. [#15150](https://github.com/gardener/gardener/pull/15150)
- ❗️ [OPERATOR] The `DisableNginxIngressInGarden` and `DisableNginxIngressInSeed` feature gates have been promoted to beta. [#15325](https://github.com/gardener/gardener/pull/15325)
- 🐛 [USER] Fixed a bug where the `deployInfrastructure` task annotation on a `Shoot` was incorrectly removed when the `Shoot` spec was changed by an external actor while the infrastructure was being reconciled, causing the Infrastructure extension to never pick up the new generation. [#15456](https://github.com/gardener/gardener/pull/15456)

<hr />

### 2026/08/05 - [v1.148](https://github.com/gardener/gardener/releases/tag/v1.148.0) Release

[📽️ Recording](https://youtu.be/X07luCqDtno)

#### Demo Agenda 📋

| Presenter(s)  | Duration | Topic                                                        | Reference(s)                                                     |
| ----------- | -------- | ------------------------------------------------------------ | ------------------------------------------------------- |
| [@iypetrov](https://github.com/iypetrov) | `5m` | 📡 `sd_notify` Integration for OTel Collector | [opentelemetry-collector#26](https://github.com/gardener/opentelemetry-collector/issues/26) |
| [@vicwicker](https://github.com/vicwicker) | `10m` | 🛡️ Global Observability Ingress Secret Rotation | [#15284](https://github.com/gardener/gardener/pull/15284) |
| [@Kostov6](https://github.com/Kostov6) | `5m` | 🔖 Multiple `volumePolicies` Support in `pvc-autoscaler` | [pvc-autoscaler#244](https://github.com/gardener/pvc-autoscaler/pull/244) |
| [@tobschli](https://github.com/tobschli) | `10m` | 🔑 Self-Hosted `Shoot` on OpenStack | [#15270](https://github.com/gardener/gardener/pull/15270), [#15369](https://github.com/gardener/gardener/pull/15369), [machine-controller-manager-provider-openstack#405](https://github.com/gardener/machine-controller-manager-provider-openstack/pull/405), [provider-openstack#1401](https://github.com/gardener/gardener-extension-provider-openstack/pull/1401) |
| [@marc1404](https://github.com/marc1404) | `5m` | ⏱️ Jittered `containerd` Logrotate Timer | [#15161](https://github.com/gardener/gardener/pull/15161), [#15376](https://github.com/gardener/gardener/pull/15376) [#15384](https://github.com/gardener/gardener/pull/15384) |

#### No Demo, But Still Worth Celebrating 🎉

- 🪓 [OPERATOR] OIDC providers that do not support PKCE must explicitly configure `usePKCE: false` under `global.dashboard.oidc` when using the Helm chart. [dashboard#3112](https://github.com/gardener/dashboard/pull/3112)
- 🐛 [USER] Fix malformed registry cache endpoint URLs when the registry cache Service in the Shoot contains an IPv6 clusterIP. IPv6 cluster IPs are now correctly wrapped in square brackets (e.g. `https://[2a05:d018:197f:7e06::1]:5000`) [registry-cache#591](https://github.com/gardener/gardener-extension-registry-cache/pull/591)
- 🐛 [USER] Certificates issued by CA issuers now include the common name in the subject alternative names (SANs), matching the behavior of the ACME issuer. This fixes certificates that specify only `commonName` (and no `dnsNames`) being rejected by clients that validate the hostname against SANs only. [cert-management#775](https://github.com/gardener/cert-management/pull/775)

<hr />

### 2026/07/29 - Kubernetes v1.36 Special Edition

[📽️ Recording](https://youtu.be/CvJHvJlWFJ4)

#### Demo Agenda 📋

_Presenters:_ [@tobschli](https://github.com/tobschli), [@ary1992](https://github.com/ary1992)

| Duration | Topic                                                        | Reference(s)                                                     |
| -------- | ------------------------------------------------------------ | ------------------------------------------------------- |
| `15m` | 🎓 Graduation Ceremony<br><small>_Graduated to GA_</small> | [KEP-127](https://kep.k8s.io/127), [KEP-2258](https://kep.k8s.io/2258), [KEP-2862](https://kep.k8s.io/2862), [KEP-3962](https://kep.k8s.io/3962), [KEP-4639](https://kep.k8s.io/4639), [KEP-4876](https://kep.k8s.io/4876), [KEP-5073](https://kep.k8s.io/5073) |
| `10m` | 🌸 Beta Bloom<br><small>_Alpha -> Beta Promotions_</small> | [KEP-3104](https://kep.k8s.io/3104), [KEP-4827](https://kep.k8s.io/4827), [KEP-4828](https://kep.k8s.io/4828), [KEP-5284](https://kep.k8s.io/5284), [KEP-5311](https://kep.k8s.io/5311), [KEP-5328](https://kep.k8s.io/5328) |
| `20m` | 🗞️ Fresh Off The Press<br><small>_New Alpha Features_</small> | [KEP-5793](https://kep.k8s.io/5793), [KEP-5491](https://kep.k8s.io/5491), [KEP-5517](https://kep.k8s.io/5517), [KEP-5677](https://kep.k8s.io/5677), [KEP-5729](https://kep.k8s.io/5729), [KEP-5541](https://kep.k8s.io/5541), [KEP-5732](https://kep.k8s.io/5732), [KEP-5710](https://kep.k8s.io/5710), [KEP-5547](https://kep.k8s.io/5547), [KEP-5526](https://kep.k8s.io/5526), [KEP-5866](https://kep.k8s.io/5866), [KEP-5808](https://kep.k8s.io/5808), [KEP-5825](https://kep.k8s.io/5825), [KEP-5366](https://kep.k8s.io/5366), [KEP-5365](https://kep.k8s.io/5365), [KEP-5304](https://kep.k8s.io/5304) |
| `5m` | 🧼 Security, Deprecations & Removals | [KEP-4858](https://kep.k8s.io/4858), [KEP-5707](https://kep.k8s.io/5707), [KEP-5040](https://kep.k8s.io/5040), [KEP-2702](https://kep.k8s.io/2702), [KEP-5832](https://kep.k8s.io/5832) |
| `5m` | 🪴 What's Changing In Gardener | [#14924](https://github.com/gardener/gardener/issues/14924) |

<hr />

### 2026/07/22 - [v1.147](https://github.com/gardener/gardener/releases/tag/v1.147.0) Release

[📽️ Recording](https://youtu.be/Xs5TbQjLBKY)

#### Demo Agenda 📋

| Presenter(s)  | Duration | Topic                                                        | Reference(s)                                                     |
| ----------- | -------- | ------------------------------------------------------------ | ------------------------------------------------------- |
| [@AleksandarSavchev](https://github.com/AleksandarSavchev) | `5m` | 🔒 `diki`: New `config {merge,validate}` Commands | [diki#705](https://github.com/gardener/diki/pull/705), [diki#725](https://github.com/gardener/diki/pull/725) |
| [@thiyyakat](https://github.com/thiyyakat) | `10m` | 🛡️ Machine Preservation on Failure | [#15277](https://github.com/gardener/gardener/pull/15277) |
| [@ialidzhikov](https://github.com/ialidzhikov) | `5m` | 🔍 `gardenadm discover` Split Into `{new,existing}` Subcommands | [#15145](https://github.com/gardener/gardener/pull/15145) |
| [@ishan16696](https://github.com/ishan16696) | `10m` | 🗄️ Daily ETCD Defragmentation Schedule | [etcd-druid#1374](https://github.com/gardener/etcd-druid/pull/1374), [#15125](https://github.com/gardener/gardener/pull/15125), [#15190](https://github.com/gardener/gardener/pull/15190) |
| [@jamand](https://github.com/jamand) | `5m` | 🖥️ `gardenctl` Viewer Kubeconfig via `--access-level` Flag | [gardenctl-v2#735](https://github.com/gardener/gardenctl-v2/pull/735)|
| [@oliver-goetz](https://github.com/oliver-goetz) | `10m` | 📎 Resource References In `Extension`s and `ControllerDeployment`s | [#14979](https://github.com/gardener/gardener/pull/14979) |

#### No Demo, But Still Worth Celebrating 🎉

- 🪓 [OPERATOR] Operators must ensure that the deployed provider extensions enable their `BackupEntry` controllers before upgrading to this version. See e.g. [gardener-extension-provider-gcp#1423](https://github.com/gardener/gardener-extension-provider-gcp/pull/1423) for how to adapt an extension. If the provider extensions are not yet adapted, either upgrade them first or explicitly disable the `BackupEntryForGarden` feature gate. [#15220](https://github.com/gardener/gardener/pull/15220)
- 🐛 [OPERATOR] A regression which could lead to HTTP 401 errors for clients using client-certificates to authenticate at kube-apiservers when L7 load-balancing is active has been fixed. [#15288](https://github.com/gardener/gardener/pull/15288)
- 🐛 [USER] The `ingress-gce` pod is now rolled when the shoot's `cloudprovider` secret changes, so GCP LoadBalancer services no longer fail with `Invalid JWT Signature` after a service account key rotation. [gardener-extension-provider-gcp#1454](https://github.com/gardener/gardener-extension-provider-gcp/pull/1454)

<hr />

### 2026/07/08 - [v1.146](https://github.com/gardener/gardener/releases/tag/v1.146.0) Release

[📽️ Recording](https://youtu.be/b82zsHo-PIc)

#### Demo Agenda 📋

| Presenter(s) | Duration | Topic | Reference(s) |
| --- | --- | --- | --- |
| [@domdom82](https://github.com/domdom82) | `10m` | 🐶 VPN Watchdog | [#15054](https://github.com/gardener/gardener/pull/15054), [vpn2#294](https://github.com/gardener/vpn2/pull/294), [vpn2#295](https://github.com/gardener/vpn2/pull/295), [vpn2#297](https://github.com/gardener/vpn2/pull/297) |
| [@adenitiu](https://github.com/adenitiu) | `5m` | 🔍 New `HasIgnoredManagedResources` `Shoot` Constraint | [#15023](https://github.com/gardener/gardener/pull/15023) |
| [@hown3d](https://github.com/hown3d) | `5m` | 🔀 Calico NFTables Mode Support | [networking-calico#824](https://github.com/gardener/gardener-extension-networking-calico/pull/824) |
| [@timuthy](https://github.com/timuthy) | `10m` | 🏗️ Gardener Landscape Kit | [gardener-landscape-kit (repo)](https://github.com/gardener/gardener-landscape-kit) |

#### No Demo, But Still Worth Celebrating 🎉

- 🪓 [OPERATOR] The `WorkerPoolHashV1` function used for worker pool hash calculation is dropped now that `NewWorkerPoolHash` is removed in an earlier gardener version. [#14918](https://github.com/gardener/gardener/pull/14918)
- ❗️ [DEPENDENCY] Dependencies from `hack/tools.mk` are built using `go tool`. Existing entries to `_ "github.com/gardener/gardener/hack"`, e.g., in hack/tools.go files, should be removed. [#14861](https://github.com/gardener/gardener/pull/14861)
- 🐛 [OPERATOR] Fixed a bug in the `shoot-state` controller where periodic `ShootState` backups would fail with `unable to find api field in struct RawExtension for the json field "data"` when a persisted secret's data had been modified. [#15169](https://github.com/gardener/gardener/pull/15169)

<hr />

### 2026/06/24 - [v1.145](https://github.com/gardener/gardener/releases/tag/v1.145.0) Release

[📽️ Recording](https://youtu.be/sxIoblNMKA4)

#### Demo Agenda 📋

| Presenter(s) | Duration | Topic | Reference(s) |
| --- | --- | --- | --- |
| [@RadaBDimitrova](https://github.com/RadaBDimitrova) | `5m` | 💾 `pvc-autoscaler` as a `Seed` Cluster Component | [#14991](https://github.com/gardener/gardener/pull/14991) |
| [@AleksandarSavchev](https://github.com/AleksandarSavchev) | `10m` | 🦅 Advanced Falco Configuration Options | [shoot-falco-service#517](https://github.com/gardener/gardener-extension-shoot-falco-service/pull/517), [shoot-falco-service#519](https://github.com/gardener/gardener-extension-shoot-falco-service/pull/519), [shoot-falco-service#511](https://github.com/gardener/gardener-extension-shoot-falco-service/pull/511) |
| [@kevin-lacoo](https://github.com/kevin-lacoo) | `5m` | ☁️ Alicloud: Dual-Stack and Custom Route Table Support | [provider-alicloud#901](https://github.com/gardener/gardener-extension-provider-alicloud/pull/901) |
| [@Roncossek](https://github.com/Roncossek) | `5m` | 🤹 Migration towards Machine Capabilities | [#11301 (issue)](https://github.com/gardener/gardener/issues/11301) |
| [@MartinWeindel](https://github.com/MartinWeindel) | `10m` | 🌍 `shoot-dns-service`: Migration to Next-Gen Controller | [shoot-dns-service#727](https://github.com/gardener/gardener-extension-shoot-dns-service/pull/727), [shoot-dns-service#643](https://github.com/gardener/gardener-extension-shoot-dns-service/pull/643), [shoot-dns-service#615](https://github.com/gardener/gardener-extension-shoot-dns-service/pull/615) |
| [@timuthy](https://github.com/timuthy) | `5m` | 🔑 Helper Script to Re-Bootstrap `gardenlet` | [#14805](https://github.com/gardener/gardener/pull/14805) |

#### No Demo, But Still Worth Celebrating 🎉

- 🪓 [OPERATOR] The `gardener-scheduler` candidate determination strategy deployed by `gardener-operator` is now configurable via `Garden.spec.virtualCluster.gardener.gardenerScheduler.candidateDeterminationStrategy` (allowed values: `SameRegion`, `MinimalDistance`). [...]. [#14963](https://github.com/gardener/gardener/pull/14963)
- 🐛 [OPERATOR] A bug has been fixed that prevented Gardenlet from reconciling shoots without an external cluster domain. [#14521](https://github.com/gardener/gardener/pull/14521)
- 🐛 [USER] Fix malformed registry cache endpoint URLs when the registry cache Service in the Shoot contains an IPv6 clusterIP. IPv6 cluster IPs are now correctly wrapped in square brackets (e.g. `https://[2a05:d018:197f:7e06::1]:5000`) [registry-cache#595](https://github.com/gardener/gardener-extension-registry-cache/pull/595)

<hr />

### 2026/06/10 - [v1.144](https://github.com/gardener/gardener/releases/tag/v1.144.0) Release

[📽️ Recording](https://youtu.be/iX9tPbZOuPk)

#### Demo Agenda 📋

| Presenter(s) | Duration | Topic | Reference(s) |
| --- | --- | --- | --- |
| [@AleksandarSavchev](https://github.com/AleksandarSavchev) | `5m` | 🔓 Mutable `encryptionConfig` Provider Type | [#14720](https://github.com/gardener/gardener/pull/14720) |
| [@Vincinator](https://github.com/Vincinator) | `5m` | 📦 `containerd` Configuration Version 4 Support | [#14856](https://github.com/gardener/gardener/pull/14856) |
| [@voelzmo](https://github.com/voelzmo) | `10m` | ⚡ VPC MTU Configuration for Jumbo Frame Support | [provider-gcp#1399](https://github.com/gardener/gardener-extension-provider-gcp/pull/1399), [provider-aws#1732](https://github.com/gardener/gardener-extension-provider-aws/pull/1732) |
| [@axel7born](https://github.com/axel7born) | `5m` | 🧪 Configurable Network Probes | [shoot-networking-problemdetector#352](https://github.com/gardener/gardener-extension-shoot-networking-problemdetector/pull/352) |
| [@plkokanov](https://github.com/plkokanov) | `10m` | 📀 GEP-0038: Autoscaling `PersistentVolumeClaim`s | [pvc-autoscaler@v0.2.0](https://github.com/gardener/pvc-autoscaler/releases/tag/v0.2.0) |
| [@shreyas-s-rao](https://github.com/shreyas-s-rao) | `5m` | ⚡ Advanced AWS Worker Configuration Options | [provider-aws#1791](https://github.com/gardener/gardener-extension-provider-aws/pull/1791) |
| [@oliver-goetz](https://github.com/oliver-goetz) | `5m` | 🌐 Envoy Edge Proxy Best Practices | [#14690](https://github.com/gardener/gardener/pull/14690) |

#### No Demo, But Still Worth Celebrating 🎉

- 🪓 [OPERATOR] The `UseUnifiedHTTPProxyPort` feature gate has graduated to GA and cannot be disabled anymore. The feature gate can be removed from your component configuration. If you're using [gardener-extension-acl](https://github.com/stackitcloud/gardener-extension-acl), ensure that all shoots enabling the extension have been successfully reconciled with version [v1.15.0](https://github.com/stackitcloud/gardener-extension-acl/releases/tag/v1.15.0) or higher before upgrading to this Gardener version that enables the feature gate unconditionally. [#14899](https://github.com/gardener/gardener/pull/14899)
- 🐛 [OPERATOR] A bug has been fixed where `gardener-resource-manager` would crash-loop after a hibernated shoot woke up with an expired authentication token. The bootstrap detection now evaluates the current time dynamically instead of using a value frozen at gardenlet startup. [#14937](https://github.com/gardener/gardener/pull/14937)
- 🐛 [OPERATOR] A bug has been fixed where `Garden` resources would start encryption key rotation on creation. [#14801](https://github.com/gardener/gardener/pull/14801)

<hr />

### 2026/05/27 - [v1.143](https://github.com/gardener/gardener/releases/tag/v1.143.0) Release

[📽️ Recording](https://youtu.be/fpbPv63uHRo)

#### Demo Agenda 📋

| Presenter(s) | Duration | Topic | Reference(s) |
| --- | --- | --- | --- |
| [@axel7born](https://github.com/axel7born) | `10m` | 🌐 Automatic MTU Configuration for VPN | [#14768](https://github.com/gardener/gardener/pull/14768), [vpn2#265](https://github.com/gardener/vpn2/pull/265) |
| [@axel7born](https://github.com/axel7born) | `5m` | 🔀 Dual-Stack IPv4/IPv6 Networking Support on OpenStack | [provider-openstack#1257](https://github.com/gardener/gardener-extension-provider-openstack/pull/1257) |
| [@theoddora](https://github.com/theoddora) | `10m` | 🤝 Garden-Shoot Trust Configuration | [garden-shoot-trust-configurator (repo)](https://github.com/gardener/garden-shoot-trust-configurator) |
| [@oliver-goetz](https://github.com/oliver-goetz) | `5m` | 🔗 HTTP/2 Connection Coalescing Fix for Gardener Observability | [#14867](https://github.com/gardener/gardener/pull/14867) |
| [@cerealsnow](https://github.com/cerealsnow) | `10m` | 🌐 [GEP-36] Self-Hosted Shoot Control Plane Exposure | [#14723](https://github.com/gardener/gardener/pull/14723), [#14781](https://github.com/gardener/gardener/pull/14781) |

#### No Demo, But Still Worth Celebrating 🎉

- 🪓 [OPERATOR] The deprecated `gardenClusterCACert` field was removed from the `GardenletConfiguration`. The CA is now always automatically set by Gardener. [#14803](https://github.com/gardener/gardener/pull/14803)
- 🪓 [OPERATOR] ⚠️ This extension no longer supports Kubernetes versions `<= 1.31`. Please make sure to upgrade all Garden, Seed and Shoot clusters to at least version 1.32 before deploying this extension version. (gardener-extension-provider-openstack) [gardener-extension-provider-openstack#1331](https://github.com/gardener/gardener-extension-provider-openstack/pull/1331)
- 🐛 [OPERATOR] The `gardener-resource-manager` deployment procedure was hardened. In rare situations, the procedure became stuck indefinitely after the seed's CA rotation. [#14765](https://github.com/gardener/gardener/pull/14765)
- ✨ [USER] gardener-apiserver no longer accepts invalid values for the Shoot's `.spec.kubernetes.kubeAPIServer.eventTTL` field even for existing Shoot resources with already invalid values. Invalid values are values outside of the range `[0, 24h]`. gardener-apiserver caps the `eventTTL` to `24h` for already persisted Shoots with a value exceeding the allowed maximum. [#14707](https://github.com/gardener/gardener/pull/14707)

<hr />

### 2026/05/20 - [v1.142](https://github.com/gardener/gardener/releases/tag/v1.142.0) Release

[📽️ Recording](https://youtu.be/WHITqFSYilc)

#### Demo Agenda 📋

| Presenter(s) | Duration | Topic | Reference(s) |
| --- | --- | --- | --- |
| [@timuthy](https://github.com/timuthy) | `5m` | 🏗️ New `BackupEntryForGarden` Feature Gate | [#14628](https://github.com/gardener/gardener/pull/14628) |
| [@oliver-goetz](https://github.com/oliver-goetz) | `10m` | 🗑️ Removal of Legacy `gardener/controlplane` Helm Chart | [#14614](https://github.com/gardener/gardener/pull/14614) |
| [@maboehm](https://github.com/maboehm) | `5m` | 🏷️ Configurable Deletion Propagation for `ManagedResources` | [#14642](https://github.com/gardener/gardener/pull/14642) |
| [@timebertt](https://github.com/timebertt) | `10m` | 🪆 **G**ardener-**in**-**D**ocker (GinD) | [#14700](https://github.com/gardener/gardener/pull/14700) |
| [@takoverflow](https://github.com/takoverflow) | `5m` | ⚙️ Customizable `maxBinpackingTime` Flag for `cluster-autoscaler` | [#14698](https://github.com/gardener/gardener/pull/14698) |

#### No Demo, But Still Worth Celebrating 🎉

- ❗️ [OPERATOR] `DisableNginxIngressInGarden` allows to disable `nginx-ingress` in a Garden runtime cluster managed by `gardener-operator`. [...]. [#14636](https://github.com/gardener/gardener/pull/14636)
- 🐛 [USER] Rotating the etcd encryption key tolerates unavailable `APIServices`. [#14679](https://github.com/gardener/gardener/pull/14679)
- 🐛 [OPERATOR] The `reconcileSeedWebhookConfig` function now correctly reconciles both `MutatingWebhookConfiguration` and `ValidatingWebhookConfiguration` for extensions that register both mutating and validating admission webhooks. Previously, only the first configuration was reconciled due to a premature return in the loop. [#14664](https://github.com/gardener/gardener/pull/14664)

<hr />

### 2026/05/13 - [Hack The Garden](https://gardener.cloud/community/hackathons/2026-05/) Wrap Up

[📽️ Recording](https://youtu.be/FkRxbM375So)

#### Demo Agenda 📋

| Presenter(s) | Duration | Topic | Reference(s) |
| --- | --- | --- | --- |
| [@tobschli](https://github.com/tobschli) | `5m` | 🌱 Complete the `ManagedSeedSet` Implementation | [hackathon#52](https://github.com/gardener/hackathon/issues/52), [Summary](https://gardener.cloud/community/hackathons/2026-05/#%F0%9F%8C%B1-complete-the-managedseedset-implementation-52) |
| [@jnull](https://github.com/jnull) | `5m` | 🔍 Improve Debugability of Failed Node Joins | [hackathon#68](https://github.com/gardener/hackathon/issues/68), [Summary](https://gardener.cloud/community/hackathons/2026-05/#%F0%9F%94%8D-improve-debugability-of-failed-node-joins-68) |
| [@hown3d](https://github.com/hown3d) | `5m` | 🔒 Add Support for Virtual Garden to ACL Extension | [hackathon#47](https://github.com/gardener/hackathon/issues/47), [Summary](https://gardener.cloud/community/hackathons/2026-05/#%F0%9F%94%92-add-support-for-virtual-garden-to-acl-extension-47) |
| [@majst01](https://github.com/majst01) | `5m` | 🛡️ Replace OpenVPN with WireGuard | [hackathon#70](https://github.com/gardener/hackathon/issues/70), [Summary](https://gardener.cloud/community/hackathons/2026-05/#%F0%9F%9B%A1%EF%B8%8F-replace-openvpn-with-wireguard-70) |
| [@timebertt](https://github.com/timebertt) | `5m` | 🌐 Make Internal Domain Optional/Mutable | [hackathon#53](https://github.com/gardener/hackathon/issues/53), [Summary](https://gardener.cloud/community/hackathons/2026-05/#%F0%9F%8C%90-make-internal-domain-optional-mutable-53) |
| [@rfranzke](https://github.com/rfranzke) | `5m` | 🌿 Experiment with `shoot/shoot` Controller in Self-Hosted Shoot Clusters | [hackathon#45](https://github.com/gardener/hackathon/issues/45), [Summary](https://gardener.cloud/community/hackathons/2026-05/#%F0%9F%8C%BF-gep-28-experiment-with-shoot-shoot-controller-in-self-hosted-shoot-clusters-45) |
| [@georgibaltiev](https://github.com/georgibaltiev) | `5m` | 🔑 Implement Public CA Bundle Discovery Mechanism | [hackathon#15](https://github.com/gardener/hackathon/issues/15), [Summary](https://gardener.cloud/community/hackathons/2026-05/#%F0%9F%94%91-gep-28-implement-public-ca-bundle-discovery-mechanism-15) |
| [@hown3d](https://github.com/hown3d) | `5m` | 🐝 `SelfHostedShootExposure` in Cilium Extension | [hackathon#46](https://github.com/gardener/hackathon/issues/46), [Summary](https://gardener.cloud/community/hackathons/2026-05/#%F0%9F%90%9D-gep-28-selfhostedshootexposure-in-cilium-extension-46) |
| [@maboehm](https://github.com/maboehm) | `5m` | ⚙️ Run `Garden` and `Seed` in Self-Hosted Shoot Cluster on Managed Infrastructure | [hackathon#55](https://github.com/gardener/hackathon/issues/55), [Summary](https://gardener.cloud/community/hackathons/2026-05/#%E2%9A%99%EF%B8%8F-gep-28-run-garden-and-seed-in-self-hosted-shoot-cluster-on-managed-infrastructure-55) |
| [@maboehm](https://github.com/maboehm) | `5m` | 👁️ Allow Admins to Easily Use a Viewer Kubeconfig by Default | [hackathon#71](https://github.com/gardener/hackathon/issues/71), [Summary](https://gardener.cloud/community/hackathons/2026-05/#%F0%9F%91%81%EF%B8%8F-allow-admins-to-easily-use-a-viewer-kubeconfig-by-default-71) |
| [@Kostov6](https://github.com/Kostov6) | `5m` | 📝 Stage `confineSpecUpdateRollout` Changes in Annotation | [hackathon#64](https://github.com/gardener/hackathon/issues/64), [Summary](https://gardener.cloud/community/hackathons/2026-05/#%F0%9F%93%9D-stage-confinespecupdaterollout-changes-in-annotation-64) |
| [@LucaBernstein](https://github.com/LucaBernstein) | `5m` | 💾 `GardenState` Resource for Automated Garden Cluster Disaster Recovery | [hackathon#44](https://github.com/gardener/hackathon/issues/44), [Summary](https://gardener.cloud/community/hackathons/2026-05/#%F0%9F%92%BE-gardenstate-resource-for-automated-garden-cluster-disaster-recovery-44) |
| [@mhoffmann-noris](https://github.com/mhoffmann-noris) | `5m` | 🔐 Separately Encrypt etcd Backups | [hackathon#69](https://github.com/gardener/hackathon/issues/69), [Summary](https://gardener.cloud/community/hackathons/2026-05/#%F0%9F%94%90-separately-encrypt-etcd-backups-69) |
| [@plkokanov](https://github.com/plkokanov) | `5m` | ⚡ Reduce `Secret` Watch Pressure by Splitting `ManagedResource` Data | [hackathon#61](https://github.com/gardener/hackathon/issues/61), [Summary](https://gardener.cloud/community/hackathons/2026-05/#%E2%9A%A1-reduce-secret-watch-pressure-by-splitting-managedresource-data-61) |

#### No Demo, But Still Worth Celebrating 🎉

- 🤝 Support Joining Control Plane Nodes in Managed Infrastructure. [hackathon#54](https://github.com/gardener/hackathon/issues/54), [Summary](https://gardener.cloud/community/hackathons/2026-05/#%F0%9F%A4%9D-gep-28-support-joining-control-plane-nodes-in-managed-infrastructure-54)

<hr />

### 2026/04/29 - [v1.141](https://github.com/gardener/gardener/releases/tag/v1.141.0) Release

[📽️ Recording](https://youtu.be/xUINvwIt9Kk)

#### Demo Agenda 📋

| Presenter(s) | Duration | Topic | Reference(s) |
| --- | --- | --- | --- |
| [@rfranzke](https://github.com/rfranzke) | `5m` | 🩺 `gardener-node-agent` Monitors `systemd` Unit Health | [#14496](https://github.com/gardener/gardener/pull/14496) |
| [@Shreyas-s14](https://github.com/Shreyas-s14) | `10m` | 🔂 etcd 3.4→3.5 Upgrade Path in `etcd-druid` | [etcd-druid#1281](https://github.com/gardener/etcd-druid/pull/1281), [etcd-druid#1300](https://github.com/gardener/etcd-druid/pull/1300) |
| [@ScheererJ](https://github.com/ScheererJ) | `5m` | 🏜️ Ingress NGINX Retirement | [#13448 (issue)](https://github.com/gardener/gardener/issues/13448) |
| [@timebertt](https://github.com/timebertt) | `10m` | 🐳 Local `cloud-controller-manager` for Load Balancers | [#14415](https://github.com/gardener/gardener/pull/14415) |
| [@AleksandarSavchev](https://github.com/AleksandarSavchev) | `5m` | 🔐 New `aesgcm` and `secretbox` Encryption Provider Types | [#14034](https://github.com/gardener/gardener/pull/14034) |
| [@petersutter](https://github.com/petersutter), [@grolu](https://github.com/grolu), [@klocke-io](https://github.com/klocke-io) | `10m` | 🕹 Gardener Dashboard Update | [1.84.0 (release)](https://github.com/gardener/dashboard/releases/tag/1.84.0) |

#### No Demo, But Still Worth Celebrating 🎉

- 🪓 [USER] Newly created `Shoot`s now have a set period of `28d` for etcd encryption key rotation. [#14034](https://github.com/gardener/gardener/pull/14034)
- 🪓 [OPERATOR] The `NewWorkerPoolHash` feature gate has been promoted to GA and can no longer be disabled. [#14531](https://github.com/gardener/gardener/pull/14531)
- 🐛 [USER] Cluster-proportional autoscaling of coredns now works with Kubernetes >= 1.33 [#14638](https://github.com/gardener/gardener/pull/14638)
- 🐛 [OPERATOR] The garbage collection logic now also deletes pods that are stuck due to preemption by the kubelet or scheduler. [#14519](https://github.com/gardener/gardener/pull/14519)

<hr />

### 2026/04/15 - [v1.140](https://github.com/gardener/gardener/releases/tag/v1.140.0) Release

[📽️ Recording](https://youtu.be/drpgkEjONwQ)

#### Demo Agenda 📋

| Presenter(s) | Duration | Topic | Reference(s) |
| --- | --- | --- | --- |
| [@rrhubenov](https://github.com/rrhubenov) | `5m` | 🗑️ `RemoveVali` Feature Gate for `Vali` Instance Removal | [#14279](https://github.com/gardener/gardener/pull/14279) |
| [@rfranzke](https://github.com/rfranzke) | `10m` | 🌐 `NetworkPolicy` Controller Optimization | [#14410](https://github.com/gardener/gardener/pull/14410) |
| [@ScheererJ](https://github.com/ScheererJ) | `10m` | 🖥️ [GEP-28] Self-Hosted `Shoot` API Server Direct Access in Local Setup | [#14370](https://github.com/gardener/gardener/pull/14370) |
| [@tobschli](https://github.com/tobschli) | `10m` | 🎮 [GEP-28] Extension Management & `gardenlet` Controllers | [#2906 (issue)](https://github.com/gardener/gardener/issues/2906) |

#### No Demo, But Still Worth Celebrating 🎉

- 🐛 [OPERATOR] Fix a bug where the `shoot-care` controller cannot reconcile shoots with `spec.maintenance.confineSpecUpdateRollout=true` and updated DNS credentials, i.e. `shoot.spec.dns.providers[].credentialsRef`, until the shoot is reconciled. [#14397](https://github.com/gardener/gardener/pull/14397)
- 🐛 [USER] Fixed `EveryNodeReady` shoot condition incorrectly reporting `NodeAgentUnhealthy` for nodes not managed by MCM. [#14509](https://github.com/gardener/gardener/pull/14509)
- ❗️ [OPERATOR] Ingress-GCE no longer requires deployment of `BackendConfig` CRDs. In addition, the deployment of the default-http-backend in the shoot is no longer necessary and hence removed. [gardener-extension-provider-gcp#1320](https://github.com/gardener/gardener-extension-provider-gcp/pull/1320)
- 🐛 [OPERATOR] Fixing an issue where a rapid scale up and scale down can result in a cordoned machine in the cluster. [machine-controller-manager#1090](https://github.com/gardener/machine-controller-manager/pull/1090)

<hr />

### 2026/04/01 - [v1.139](https://github.com/gardener/gardener/releases/tag/v1.139.0) Release

[📽️ Recording](https://youtu.be/3-PobAcbtbw)

#### Demo Agenda 📋

| Presenter(s) | Duration | Topic | Reference(s) |
| --- | --- | --- | --- |
| [@oliver-goetz](https://github.com/oliver-goetz) | `10m` | ⚖️ Dual Autoscaling for `istio-ingressgateway` with `VPA` and `HPA` | [#14313](https://github.com/gardener/gardener/pull/14313) |
| [@timuthy](https://github.com/timuthy) | `5m` | 🔐 Static Username Prefixes for `{Admin,Viewer}KubeconfigRequest`s | [#14252](https://github.com/gardener/gardener/pull/14252) |
| [@rfranzke](https://github.com/rfranzke) | `10m` | 🌐 Zone-Aware `Shoot` Control Plane Placement | [#14238](https://github.com/gardener/gardener/pull/14238) |
| [@jamand](https://github.com/jamand) | `5m` | 🌐 Custom Domain Support for `gardener-discovery-server` | [#14126](https://github.com/gardener/gardener/pull/14126) |
| [@DockToFuture](https://github.com/DockToFuture) | `10m` | 🚪 New [Traefik](https://github.com/traefik/traefik) Extension for `Shoot`s | [extension-shoot-traefik (repo)](https://github.com/gardener/gardener-extension-shoot-traefik) |

#### No Demo, But Still Worth Celebrating 🎉

- 🪓 [OPERATOR] Garden `.status.encryptedResources` field is removed, use Garden `.status.credentials.encryptionAtRest.resources` instead. [#14354](https://github.com/gardener/gardener/pull/14354)
- 🪓 [OPERATOR] The `raise-spec-limits` verb has been removed for `NamespacedCloudProfile`s because it is no-longer needed. [#14344](https://github.com/gardener/gardener/pull/14344)
- 🐛 [OPERATOR] A bug causing the `gardenlet` to crash during startup was fixed. Earlier, the startup procedure occasionally failed on large-scale seed clusters due to cache sync timeouts. [#14408](https://github.com/gardener/gardener/pull/14408)
- 🐛 [OPERATOR] An issue preventing the `shootstate-controller` of gardenlet to populate all required states to the ShootState for a self-hosted Shoot is now fixed. [#14339](https://github.com/gardener/gardener/pull/14339)

<hr />

### 2026/03/18 - [v1.138](https://github.com/gardener/gardener/releases/tag/v1.138.0) Release

[📽️ Recording](https://youtu.be/JQLnnNJHOew)

#### Demo Agenda 📋

| Presenter(s) | Duration | Topic | Reference(s) |
| --- | --- | --- | --- |
| [@rfranzke](https://github.com/rfranzke) | `10m` | 🔄 Serial `OperatingSystemConfig` Reconciliation Coordination in `gardener-node-agent` | [#14129](https://github.com/gardener/gardener/pull/14129) |
| [@cerealsnow](https://github.com/cerealsnow) | `10m` | 🌍 Local Setup DNS via bind9 — No More `/etc/hosts` Manipulation | [#14062](https://github.com/gardener/gardener/pull/14062) |
| [@oliver-goetz](https://github.com/oliver-goetz) | `10m` | 🏗️ Provider Extensions Setup Migrated to `gardener-operator`-Based `remote` Setup | [#13994](https://github.com/gardener/gardener/pull/13994) |
| [@nickytd](https://github.com/nickytd) | `5m` | 🏷️ `ShootAdvertisedAddress` `Application` Field for UI-Friendly Endpoint Names | [#14140](https://github.com/gardener/gardener/pull/14140) |
| [@acumino](https://github.com/acumino) | `5m` | 🗺️ `gardenadm init/join` Availability Zone Support via `--zone` Flag | [#14081](https://github.com/gardener/gardener/pull/14081) |

#### No Demo, But Still Worth Celebrating 🎉

- ❗️ [OPERATOR] Hard memory limit on istio-ingress has been removed. Memory is managed by VPA in all cases now. [#14197](https://github.com/gardener/gardener/pull/14197)
- 🐛 [OPERATOR] Fixed a race condition in the `ControllerInstallation` reconciler that could create duplicate installations due to reading from a stale informer cache instead of the API server. [#14274](https://github.com/gardener/gardener/pull/14274)
- 🐛 [OPERATOR] The per-worker-pool `node-local-dns` `DaemonSet`s now also include the name of the worker in their label selector and in their Pods' labels. This resolves an issue where each of the corresponding `VPA`s targeted all `node-cache` containers from all of these `DaemonSet`s resulting in incorrect resource recommendations. [#14294](https://github.com/gardener/gardener/pull/14294)

<hr />

### 2026/03/11 - Kubernetes v1.35 Special Edition

[📽️ Recording](https://youtu.be/BV3w1l6lz-k)

#### Demo Agenda 📋

*Presenters:* [@timuthy](https://github.com/timuthy), [@rfranzke](https://github.com/rfranzke)

| Duration | Topic | Reference(s) |
| --- | --- | --- |
| `15m` | 🎓 Graduation Ceremony<br><small>*Graduated Features*</small> | [KEP-1287](https://kep.k8s.io/1287), [KEP-5067](https://kep.k8s.io/5067), [KEP-4381](https://kep.k8s.io/4381), [KEP-3015](https://kep.k8s.io/3015), [KEP-4368](https://kep.k8s.io/4368), [KEP-4622](https://kep.k8s.io/4622), [KEP-5504](https://kep.k8s.io/5504) |
| `20m` | 🌸 Beta Bloom<br><small>*Alpha -> Beta Promotions*</small> | [KEP-4742](https://kep.k8s.io/4742), [KEP-4192](https://kep.k8s.io/4192), [KEP-4876](https://kep.k8s.io/4876), [KEP-5598](https://kep.k8s.io/5598), [KEP-961](https://kep.k8s.io/961), [KEP-5295](https://kep.k8s.io/5295), [KEP-127](https://kep.k8s.io/127), [KEP-4639](https://kep.k8s.io/4639), [KEP-2535](https://kep.k8s.io/2535), [KEP-5307](https://kep.k8s.io/5307), [KEP-3973](https://kep.k8s.io/3973) |
| `10m` | 🗞️ Fresh Off The Press<br><small>*New Alpha Features*</small> | [KEP-4671](https://kep.k8s.io/4671), [KEP-5284](https://kep.k8s.io/5284), [KEP-4828](https://kep.k8s.io/4828), [KEP-4827](https://kep.k8s.io/4827), [KEP-5440](https://kep.k8s.io/5440), [KEP-5237](https://kep.k8s.io/5237), [KEP-5471](https://kep.k8s.io/5471) |
| `5m` | 🧼 Security, Deprecations & Removals | [KEP-5495](https://kep.k8s.io/5495), [KEP-4033](https://kep.k8s.io/4033), [KEP-5573](https://kep.k8s.io/5573), [KEP-4781](https://kep.k8s.io/4781) |
| `5m` | 🪴 What's Changing In Gardener | [#13687](https://github.com/gardener/gardener/issues/13687), [#13845](https://github.com/gardener/gardener/pull/13845), [#13707](https://github.com/gardener/gardener/pull/13707) |

<hr />

### 2026/03/04 - [v1.137](https://github.com/gardener/gardener/releases/tag/v1.137.0) Release

[📽️ Recording](https://youtu.be/axIwAmhJ_Hw)

#### Demo Agenda 📋

| Presenter(s) | Duration | Topic | Reference(s) |
| --- | --- | --- | --- |
| [@rfranzke](https://github.com/rfranzke) | `5m` | 🏠 GEPs Moved to New `gardener/enhancements` Repository | [#14043](https://github.com/gardener/gardener/pull/14043) |
| [@rfranzke](https://github.com/rfranzke) | `5m` | 🔑 Secrets Manager: Config Functions and Lazy CA Loading | [#14000](https://github.com/gardener/gardener/pull/14000) |
| [@rrhubenov](https://github.com/rrhubenov) | `10m` | 🪵 `VictoriaLogsBackend` Feature Gate | [#13988](https://github.com/gardener/gardener/pull/13988) |
| [@ScheererJ](https://github.com/ScheererJ) | `5m` | 🖥️ Node-Specific Configuration Files in `gardener-node-agent` | [#13412](https://github.com/gardener/gardener/pull/13412) |
| [@LucaBernstein](https://github.com/LucaBernstein) | `5m` | 📦 Go Submodule for Gardener APIs | [#13536](https://github.com/gardener/gardener/pull/13536) |

#### No Demo, But Still Worth Celebrating 🎉

- 🪓 [DEVELOPER] When using `ModeService` in the extension webhook library, the specified service port is now properly propagated when constructing the `admissionregistrationv1.WebhookClientConfig` for `{Validating,Mutating}WebhookConfiguration`s (previously, it was not specified at all and defaulted to `443` by Kubernetes). Make sure to specify `--webhook-config-service-port` to prevent falling back to the `--webhook-config-server-port` (if configured). [#14063](https://github.com/gardener/gardener/pull/14063)
- 🐛 [OPERATOR] Fixed the shoot-care controller panic for clusters where `.status.credentials.rotation` exists but `.status.credentials.encryptionAtRest` is nil. [#14147](https://github.com/gardener/gardener/pull/14147)
- 🐛 [OPERATOR] An issue causing the control-plane migration to get stuck if the source backup entry deployment was retried is now fixed. [#14091](https://github.com/gardener/gardener/pull/14091)
- 🐛 [USER] An issue which lead to a nil pointer in gardenlet when a Shoot had an empty `.spec.addons` structure defined is now fixed. [#14112](https://github.com/gardener/gardener/pull/14112)

<hr />

### 2026/02/18 - [v1.136](https://github.com/gardener/gardener/releases/tag/v1.136.0) Release

[📽️ Recording](https://youtu.be/jScp5zha7Fc)

#### Demo Agenda 📋

| Presenter(s) | Duration | Topic | Reference(s) |
| --- | --- | --- | --- |
| [@oliver-goetz](https://github.com/oliver-goetz) | `5m` | 📝 `kube-apiserver` Access Logs | [#13569](https://github.com/gardener/gardener/pull/13569) |
| [@maxmsap](https://github.com/maxmsap) | `5m` | 🧲 `provider-ironcore`: Experimental GPU Support | [ironcore-dev/roadmap#31](https://github.com/ironcore-dev/roadmap/issues/31) |
| [@rfranzke](https://github.com/rfranzke) | `5m` | 📣 Manifest Propagation To `Shoot`s | [#13614](https://github.com/gardener/gardener/pull/13614) |
| [@vitanovs](https://github.com/vitanovs) | `10m` | ♻️ `InPlaceOrRecreate` VPA Update Mode Webhook | [#12940](https://github.com/gardener/gardener/pull/12940), [#13573](https://github.com/gardener/gardener/pull/13573) |
| [@DockToFuture](https://github.com/DockToFuture) | `5m` | 🤝 Seamless Overlay Network Switch | [networking-calico#779](https://github.com/gardener/gardener-extension-networking-calico/pull/779), [aws-custom-route-controller#411](https://github.com/gardener/aws-custom-route-controller/pull/411) |
| [@shafeeqes](https://github.com/shafeeqes) | `5m` | 🪪 Custom CA Bundle Support For Helm Repositories | [#13868](https://github.com/gardener/gardener/pull/13868) |
| [@timuthy](https://github.com/timuthy) | `5m` | ➕ Leftover Toleration During `Shoot` Cleanup | [#13918](https://github.com/gardener/gardener/pull/13918) |

#### No Demo, But Still Worth Celebrating 🎉

- ✨ [USER] Shoot addons (`.spec.addons`) have been deprecated and will be forbidden starting with Kubernetes 1.35. Their usage was already discouraged for productive clusters, as they now only include unmaintained components (Kubernetes dashboard and Ingress NGINX Controller). [#13845](https://github.com/gardener/gardener/pull/13845)
- ✨ [USER] The `Shoot` field `.spec.seedSelector` can now be adjusted for already scheduled shoots, as long as the new selector still selects the assigned seed. [#13920](https://github.com/gardener/gardener/pull/13920)
- ✨ [OPERATOR] The `gardener-controller-manager` now increases all `ResourceQuota`s in project namespaces when a Gardener update leads to Gardener creating more resources in them. This was introduced to prevent failing `Shoot` reconciliations when `ResourceQuota`s of projects are near their limit. [#13850](https://github.com/gardener/gardener/pull/13850)

<hr />

### 2026/01/28 - [v1.135](https://github.com/gardener/gardener/releases/tag/v1.135.0) Release

[📽️ Recording](https://youtu.be/2rOOsQWLO_w)

#### Demo Agenda 📋

| Presenter(s) | Duration | Topic | Reference(s) |
| --- | --- | --- | --- |
| [@AleksandarSavchev](https://github.com/AleksandarSavchev) | `5m` | 🔑 Automatic Credentials Rotation During `Shoot` Maintenance | [#13493](https://github.com/gardener/gardener/pull/13493) |
| [@LucaBernstein](https://github.com/LucaBernstein) | `5m` | 🩹 TokenRequestor: Remediate Outdated `ServiceAccount` Tokens | [#13630](https://github.com/gardener/gardener/pull/13630) |
| [@domdom82](https://github.com/domdom82) | `10m` | 🔄 HA VPN Round-Robin Bonding Mode | [#13649](https://github.com/gardener/gardener/pull/13649) |
| [@vpnachev](https://github.com/vpnachev) | `5m` | 🪪 `WorkloadIdentity` Support For DNS | [#13720](https://github.com/gardener/gardener/pull/13720), [#13680](https://github.com/gardener/gardener/pull/13680), [#13469](https://github.com/gardener/gardener/pull/13469) |
| [@vicwicker](https://github.com/vicwicker) | `10m` | 🩺 Prometheus Health Checks In Care Controllers | [#13341](https://github.com/gardener/gardener/pull/13341) |
| [@kon-angelo](https://github.com/kon-angelo) | `5m` | 🧑‍💼 `ManagedResource` Support In Generic `ControlPlane` Actuator | [#13585](https://github.com/gardener/gardener/pull/13585) |
| [@marc1404](https://github.com/marc1404) | `5m` | ☸️ Kubernetes Minor Version Retention | [#13471](https://github.com/gardener/gardener/pull/13471) |

#### No Demo, But Still Worth Celebrating 🎉

- ✨ [OPERATOR] `gardenlet` can now propagate static manifests stored in the seed cluster's `garden` namespace to all shoot namespaces. Read all about it [here](https://github.com/gardener/gardener/tree/master/docs/extensions/static-manifests.md). [#13614](https://github.com/gardener/gardener/pull/13614)
- ✨ [DEVELOPER] The generic control-plane webhook is now capable of ensuring the `kube-apiserver` and `kube-controller-manager` `Deployment`s, as well as `etcd`s, of the virtual garden cluster. [#13635](https://github.com/gardener/gardener/pull/13635)
- ✨ [DEPENDENCY] `CredentialsBinding`s can now reference `core.gardener.cloud/v1beta1.InternalSecret` resources. Provider extensions should start validating them similar to references for `v1.Secret` resources. [#13759](https://github.com/gardener/gardener/pull/13759)

<hr />

### 2026/01/21 - Kubernetes v1.34 Special Edition

[📽️ Recording](https://youtu.be/ksbM6eZo6Pg)

#### Demo Agenda 📋

*Presenters:* [@ScheererJ](https://github.com/ScheererJ), [@tobschli](https://github.com/tobschli)

| Duration | Topic | Reference(s) |
| --- | --- | --- |
| `25m` | 🎓 Graduation Ceremony<br><small>*Graduated Features*</small> | [KEP-4381](https://kep.k8s.io/4381), [KEP-3939](https://kep.k8s.io/3939), [KEP-1790](https://kep.k8s.io/1790), [KEP-3751](https://kep.k8s.io/3751), [KEP-5080](https://kep.k8s.io/5080), [KEP-4601](https://kep.k8s.io/4601), [KEP-3331](https://kep.k8s.io/3331), [KEP-4633](https://kep.k8s.io/4633), [KEP-3960](https://kep.k8s.io/3960), [KEP-4818](https://kep.k8s.io/4818), [KEP-2400](https://kep.k8s.io/2400), [KEP-4033](https://kep.k8s.io4033/) |
| `15m` | 🌸 Beta Bloom<br><small>*Alpha -> Beta Promotions*</small> | [KEP-4412](https://kep.k8s.io/4412), [KEP-740](https://kep.k8s.io/740), [KEP-3104](https://kep.k8s.io/3104), [KEP-2837](https://kep.k8s.io/2837), [KEP-3962](https://kep.k8s.io/3962), [KEP-5073](https://kep.k8s.io/5073), [KEP-1287](https://kep.k8s.io1287/) |
| `10m` | 🗞️ Fresh Off The Press<br><small>*New Alpha Features*</small> | [KEP-5295](https://kep.k8s.io/5295), [KEP-4317](https://kep.k8s.io/4317), [KEP-5307](https://kep.k8s.io/5307), [KEP-3721](https://kep.k8s.io3721/) |
| `5m` | 🧼 Security, Deprecations & Removals | [KEP-4033](https://kep.k8s.io/4033), [KEP-3015](https://kep.k8s.io3015/) |
| `5m` | 🪴 What's Changing In Gardener | [#12814](https://github.com/gardener/gardener/issues/12814), [#12883](https://github.com/gardener/gardener/pull/12883) |
