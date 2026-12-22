// Old URL -> current URL. Keys: paths that Plausible recorded as 404 (keep the observed casing).
// Every target is asserted to be a live route by alias-redirects.test.ts (run in CI via `pnpm test`),
// so a stale entry fails the test suite instead of redirecting visitors into another 404.
export const STATIC_REDIRECTS: Record<string, string> = {
  '/about/': '/',
  '/hardend_shoots_report.html': '/hardened_shoots_report.html',
  '/docs/getting-started/cloud/dashboard/': '/docs/dashboard/',
  // The local-deployment intro was merged into its setup guide.
  '/docs/getting-started/local/': '/docs/getting-started/local/setup/',

  // Typos and a stray trailing dash observed in the wild.
  '/docs/dasboard/automated-resource-management/': '/docs/dashboard/automated-resource-management/',
  '/docs/dashoard/automated-resource-management/': '/docs/dashboard/automated-resource-management/',
  '/docs/gardener/shoot-/': '/docs/capabilities/shoots/',

  // Hugo /docs/gardener/* dev docs moved under /contribute/gardener/*.
  '/docs/gardener/autoscaling-specifics-for-components/': '/contribute/gardener/autoscaling-specifics-for-components/',
  '/docs/gardener/component-checklist/': '/contribute/gardener/component-checklist/',
  '/docs/gardener/high-availability-of-components/': '/contribute/gardener/high-availability-of-components/',
  '/docs/gardener/ipv6/': '/contribute/gardener/ipv6/',
  '/docs/gardener/monitoring-stack/': '/contribute/gardener/monitoring-stack/',
  '/docs/gardener/new-cloud-provider/': '/contribute/gardener/new-cloud-provider/',
  '/docs/gardener/new-kubernetes-version/': '/contribute/gardener/new-kubernetes-version/',
  '/docs/gardener/priority-classes/': '/contribute/gardener/priority-classes/',
  '/docs/gardener/process/': '/contribute/gardener/process/',
  '/docs/gardener/reversed-vpn-tunnel/': '/contribute/gardener/reversed-vpn-tunnel/',

  // Hugo /docs/other-components/* dev docs moved under the Contribute section
  // (upstream PR #1110), which aggregates them under existing-projects/.
  '/docs/other-components/dependency-watchdog/contribution/': '/contribute/existing-projects/other-components/dependency-watchdog/contribution/',
  '/docs/other-components/etcd-druid/changing-api/': '/contribute/existing-projects/other-components/etcd-druid/changing-api/',
  '/docs/other-components/etcd-druid/contribution/': '/contribute/existing-projects/other-components/etcd-druid/contribution/',
  '/docs/other-components/etcd-druid/controllers/': '/contribute/existing-projects/other-components/etcd-druid/controllers/',
  '/docs/other-components/etcd-druid/dependency-management/': '/contribute/existing-projects/other-components/etcd-druid/dependency-management/',
  '/docs/other-components/etcd-druid/getting-started-locally/': '/contribute/existing-projects/other-components/etcd-druid/getting-started-locally/',
  '/docs/other-components/etcd-druid/implementing-new-etcdopstask/': '/contribute/existing-projects/other-components/etcd-druid/implementing-new-etcdopstask/',
  '/docs/other-components/etcd-druid/running-e2e-tests/': '/contribute/existing-projects/other-components/etcd-druid/running-e2e-tests/',
  '/docs/other-components/etcd-druid/testing/': '/contribute/existing-projects/other-components/etcd-druid/testing/',
  '/docs/other-components/etcd-druid/updating-documentation/': '/contribute/existing-projects/other-components/etcd-druid/updating-documentation/',
  '/docs/other-components/machine-controller-manager/cp_support_new/': '/contribute/existing-projects/other-components/machine-controller-manager/cp_support_new/',
  '/docs/other-components/machine-controller-manager/local_setup/': '/contribute/existing-projects/other-components/machine-controller-manager/local_setup/',

  // GEP steering docs moved under /community/steering/*.
  '/community/0063-diki-extension/': '/community/steering/0063-diki-extension/',
  '/community/0066-make-shoot-domains-mutable/': '/community/steering/0066-make-shoot-domains-mutable/',
  '/community/0078-a-homogeneous-version-profile-for-extension-managed-components/': '/community/steering/0078-a-homogeneous-version-profile-for-extension-managed-components/',

  // Hugo flat blog URLs now live under a per-month folder: /blog/YYYY/MM.DD-x -> /blog/YYYY/MM/MM.DD-x.
  '/blog/2018/06.11-namespace-scope/': '/blog/2018/06/06.11-namespace-scope/',
  '/blog/2018/06.11-readwritemany-dynamically-provisioned-persistent-volumes-using-amazon-efs/': '/blog/2018/06/06.11-readwritemany-dynamically-provisioned-persistent-volumes-using-amazon-efs/',
  '/blog/2019/06.11-feature-flags-in-kubernetes-applications/': '/blog/2019/06/06.11-feature-flags-in-kubernetes-applications/',
  '/blog/2020/05.11-new-website-same-green-flower/': '/blog/2020/05/05.11-new-website-same-green-flower/',
  '/blog/2020/08.06-gardener-v1.8.0-released/': '/blog/2020/08/08.06-gardener-v1.8.0-released/',
  '/blog/2020/09.11-gardener-v1.9-and-v1.10-released/': '/blog/2020/09/09.11-gardener-v1.9-and-v1.10-released/',
  '/blog/2020/10.19-gardener-integrates-with-kubevirt/': '/blog/2020/10/10.19-gardener-integrates-with-kubevirt/',
  '/blog/2020/10.19-shoot-reconciliation-details/': '/blog/2020/10/10.19-shoot-reconciliation-details/',
  '/blog/2020/11.04-gardener-v1.11-and-v1.12-released/': '/blog/2020/11/11.04-gardener-v1.11-and-v1.12-released/',
  '/blog/2020/11.20-case-study-migrating-etcd-volumes-in-production/': '/blog/2020/11/11.20-case-study-migrating-etcd-volumes-in-production/',
  '/blog/2020/11.23-gardener-v1.13-released/': '/blog/2020/11/11.23-gardener-v1.13-released/',
  '/blog/2020/12.03-stackit-kubernetes-engine-with-gardener/': '/blog/2020/12/12.03-stackit-kubernetes-engine-with-gardener/',
  '/blog/2021/01.25-machine-controller-manager/': '/blog/2021/01/01.25-machine-controller-manager/',
  '/blog/2021/02.01-happy-anniversary-gardener/': '/blog/2021/02/02.01-happy-anniversary-gardener/',
  '/blog/2023/03-27-high-availability-and-zone-outage-toleration/': '/blog/2023/03/03-27-high-availability-and-zone-outage-toleration/',
  '/blog/2024/04-05-kubecon-cloudnativecon-europe-2024-highlights/': '/blog/2024/04/04-05-kubecon-cloudnativecon-europe-2024-highlights/',
  '/blog/2024/04-18-spinkube-gardener-shoot-cluster/': '/blog/2024/04/04-18-spinkube-gardener-shoot-cluster/',
  '/blog/2024/05-21-innovation-unleashed-a-deep-dive-into-the-5th-gardener-community-hackathon/': '/blog/2024/05/05-21-innovation-unleashed-a-deep-dive-into-the-5th-gardener-community-hackathon/',
  '/blog/2024/11-06-promcon-eu-2024/': '/blog/2024/11/11-06-promcon-eu-2024/',
  '/blog/2025/03-18-gardener-kubecon-cloudnativecon-europe-2025-announcement/': '/blog/2025/03/03-18-gardener-kubecon-cloudnativecon-europe-2025-announcement/',
  '/blog/2025/05-12-gardener-neonephos/': '/blog/2025/05/05-12-gardener-neonephos/',
  '/blog/2025/05-19-enhanced-node-management-introducing-in-place-updates-in-gardener/': '/blog/2025/05/05-19-enhanced-node-management-introducing-in-place-updates-in-gardener/',
  '/blog/2025/06-25-enhanced-health-checks-for-node-rolling-updates/': '/blog/2025/06/06-25-enhanced-health-checks-for-node-rolling-updates/',
  '/blog/2025/06-25-introducing-gardenadm-bootstrap-for-autonomous-shoots/': '/blog/2025/06/06-25-introducing-gardenadm-bootstrap-for-autonomous-shoots/',

  // Hugo per-page _print views do not exist in VitePress; send them to the normal page.
  '/blog/2018/_print/': '/blog/2018/',
  '/blog/2025/04/_print/': '/blog/2025/04/',
  '/blog/2025/05/_print/': '/blog/2025/05/',
  '/docs/extensions/container-runtime-extensions/gardener-extension-runtime-gvisor/_print/': '/docs/integrations/extensions/container-runtime-extensions/gardener-extension-runtime-gvisor/',
  '/docs/extensions/network-extensions/gardener-extension-networking-calico/_print/': '/docs/integrations/extensions/network-extensions/gardener-extension-networking-calico/',
  '/docs/extensions/os-extensions/_print/': '/docs/integrations/extensions/os-extensions/',
  '/docs/extensions/others/gardener-extension-registry-cache/_print/': '/docs/integrations/extensions/others/gardener-extension-registry-cache/',
  '/docs/gardener/_print/': '/docs/deploy/gardener-reference/',
  '/docs/gardener/concepts/_print/': '/docs/internals/concepts/',
  '/docs/gardener/monitoring/_print/': '/docs/capabilities/observability/operator-reference/',
  '/docs/gardener/security/_print/': '/docs/capabilities/security/',
  '/docs/getting-started/_print/': '/docs/getting-started/',
  '/docs/glossary/_print/': '/docs/glossary/',
  '/docs/guides/applications/insecure-configuration/_print/': '/docs/guides/applications/insecure-configuration/',
  '/docs/guides/networking/_print/': '/docs/guides/networking/',
  '/docs/other-components/_print/': '/docs/internals/components/',
  '/docs/other-components/dependency-watchdog/concepts/_print/': '/docs/internals/components/dependency-watchdog/concepts/',
  '/docs/other-components/etcd-druid/_print/': '/docs/internals/components/etcd-druid/',
  '/docs/other-components/machine-controller-manager/documents/_print/': '/docs/internals/components/machine-controller-manager/documents/',

  // Extension docs dropped the intermediate /docs/ segment when aggregated.
  '/docs/extensions/others/gardener-extension-shoot-dns-service/docs/usage/dns_providers/': '/docs/integrations/extensions/others/gardener-extension-shoot-dns-service/dns_providers/',
  '/docs/other-components/machine-controller-manager/docs/faq/': '/docs/internals/components/machine-controller-manager/faq/',

  // Concept/dev docs moved out of /docs/gardener/* when aggregated (observed 404s, 7d Plausible).
  '/docs/concepts/': '/docs/internals/concepts/',
  '/docs/gardener/concepts/gardener/': '/docs/internals/concepts/',
  '/docs/gardener/concepts/managed-seed/': '/docs/deploy/gardener-reference/managed_seed/',
  '/docs/gardener/concepts/worker/': '/contribute/build-extensions/resources/worker/',
  '/docs/gardener/defaulting/': '/contribute/developer-starter-kit/defaulting/',
  '/docs/gardener/kubernetes-clients/': '/contribute/developer-starter-kit/kubernetes-clients/',
  '/docs/gardener/storage/': '/docs/internals/advanced/csi_components/',
  '/docs/dashboard/architecture/': '/contribute/existing-projects/dashboard/architecture/',
  '/docs/gardener/autoscaling/shoot_pod_autoscaling_best_practices/': '/docs/guides/applications/shoot-pod-autoscaling-best-practices/',

  // Pre-VitePress paths with no 1:1 successor; land on the nearest live section.
  '/using-gardener/administrator/': '/docs/getting-started/',
  '/community/community-bio/': '/community/',

  // Hugo /docs/gardener/{usage,operations,...}/* were flattened or moved under /shoot/.
  '/docs/gardener/observability/logging/': '/docs/deploy/gardener-reference/logging/',
  '/docs/gardener/operations/configuration/': '/docs/deploy/gardener-reference/configuration/',
  '/docs/gardener/operations/istio/': '/docs/deploy/gardener-reference/istio/',
  '/docs/gardener/operations/managed_seed/': '/docs/deploy/gardener-reference/managed_seed/',
  '/docs/gardener/operations/seed_settings/': '/docs/deploy/gardener-reference/seed_settings/',
  '/docs/gardener/operations/topology_aware_routing/': '/docs/deploy/gardener-reference/topology_aware_routing/',
  '/docs/gardener/operations/trusted-tls-for-control-planes/': '/docs/deploy/gardener-reference/trusted-tls-for-control-planes/',
  '/docs/gardener/shoot_operations/shoot_purposes/': '/docs/capabilities/shoots/shoot_purposes/',
  '/docs/gardener/usage/managed_seed/': '/docs/deploy/gardener-reference/managed_seed/',
  '/docs/gardener/usage/shoot/shoot_scheduling_profiles/': '/docs/capabilities/shoots/shoot_scheduling_profiles/',
  '/docs/gardener/usage/trusted-tls-for-control-planes/': '/docs/deploy/gardener-reference/trusted-tls-for-control-planes/',
}

export type PrefixRedirect = {
  from: string
  to: string
}

// Whole-section redirects. `*` matches the remainder; `:splat` re-appends it (Netlify syntax).
export const PREFIX_REDIRECTS: PrefixRedirect[] = [
  { from: '/docs/proposals/*', to: 'https://github.com/gardener/enhancements/tree/main/geps' },
  { from: '/documentation/*', to: '/docs/:splat' },
  // Old top-level API reference path; the section now lives under the
  // "For Developers" area after the audience-based reorganization.
  { from: '/api-reference/*', to: '/docs/internals/api-reference/:splat' },
  // Retired Hugo tutorial tree with no 1:1 successor; land on the guides section.
  { from: '/050-tutorials/*', to: '/docs/guides/' },
  // The extension-contract docs moved to the Contribute section (upstream PR
  // #1110); the old /docs/gardener/extensions/* paths map 1:1.
  { from: '/docs/gardener/extensions/*', to: '/contribute/build-extensions/:splat' },
  // Old pre-reorganization contribute paths observed in the wild.
  { from: '/contribute/other-components/*', to: '/contribute/existing-projects/other-components/:splat' },
  { from: '/contribute/extensions/*', to: '/contribute/existing-projects/extensions/:splat' },
]
