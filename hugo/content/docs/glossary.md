---
description: Commonly used terms in Gardener
persona: Users
title: Glossary
weight: 90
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


# Glossary

Synonyms and inconsistent writing styles make it hard for newcomers to get into a new topic. This glossary helps users understand Gardener and helps authors use consistent terminology.

## Gardener Glossary

The list is alphabetical. For Kubernetes concepts, prefer linking to the [official Kubernetes glossary](https://kubernetes.io/docs/reference/glossary/?fundamental=true) instead of redefining them here.

| Term | Definition | Related Term |
| --- | --- | --- |
| cloud provider credentials | Credentials stored in a Kubernetes `Secret` and used to authenticate Gardener and Kubernetes components for infrastructure operations. Older documentation calls this an *infrastructure secret* or *cloud provider secret*. <br><br> When a new cluster is created in a Gardener project, the project admin who creates the cluster specification must select the credentials that will be used to manage IaaS resources required for the new cluster. | [secret](https://kubernetes.io/docs/concepts/configuration/secret/) |
| CredentialsBinding | Resource that lets a Shoot use cloud provider credentials from a `Secret` without exposing the secret's contents. It replaces the deprecated `SecretBinding`. | [migration guide](/docs/capabilities/shoot-operations/secretbinding-to-credentialsbinding-migration/) |
| garden cluster | A dedicated Kubernetes cluster that the Gardener control plane runs in. | [cluster](https://kubernetes.io/docs/reference/glossary/?fundamental=true#term-cluster) |
| garden cluster control plane | A control plane that manages the overall creation, modification, and deletion of clusters. | [control plane](https://kubernetes.io/docs/reference/glossary/?all=true#term-control-plane) |
| Gardener API server | An API server designed to run inside a Kubernetes cluster whose API it wants to extend. <br><br> After registration, it is used to expose resources native to Gardener such as `CloudProfile`, `Shoot`, `Seed`, and `CredentialsBinding` objects. | [kube-apiserver](https://kubernetes.io/docs/reference/command-line-tools-reference/kube-apiserver/) |
| Gardener controller manager | A component that runs next to the Gardener API server which runs several control loops that do not require talking to any seed or shoot cluster. | [kube-controller-manager](https://kubernetes.io/docs/reference/command-line-tools-reference/kube-controller-manager/) |
| Gardener project | A consolidation of project members, clusters, and secrets of the underlying IaaS provider used to organize teams and clusters in a meaningful way. | none |
| Gardener scheduler | A controller that watches newly created shoots and assigns a seed cluster to them. | [kube-scheduler](https://kubernetes.io/docs/reference/command-line-tools-reference/kube-scheduler/) |
| gardenlet | An agent that manages seed clusters decentrally; reads the desired state from the Gardener API Server and updates the current state. <br><br> The gardenlet has a similar role as the *kubelet* in Kubernetes, which manages the workload of a node decentrally; gardenlet manages the shoot clusters (workload) of a seed cluster instead. More information: [gardenlet](/docs/internals/concepts/gardenlet/). | [kubelet](https://kubernetes.io/docs/reference/command-line-tools-reference/kubelet/) |
| physical garden cluster | A physical cluster of the IaaS provider that is used to install Gardener in. | [cluster](https://kubernetes.io/docs/reference/glossary/?fundamental=true#term-cluster) |
| project "Gardener" | An open source project that focuses on operating, monitoring, and managing Kubernetes clusters. | none |
| SecretBinding | Deprecated resource that binds a Shoot to cloud provider credentials in a `Secret`. Use [CredentialsBinding](/docs/capabilities/shoot-operations/secretbinding-to-credentialsbinding-migration/) instead; Shoots on Kubernetes 1.34 or later cannot reference a SecretBinding. | none |
| seed cluster | A cluster that hosts shoot cluster control planes as pods in order to manage shoot clusters. | [cluster](https://kubernetes.io/docs/reference/glossary/?fundamental=true#term-cluster) |
| shoot cluster | A Kubernetes runtime for the actual applications or services, consisting of a Shoot control plane hosted on a Seed and worker nodes running in the Shoot's own infrastructure account. | [cluster](https://kubernetes.io/docs/reference/glossary/?fundamental=true#term-cluster) |
| shoot cluster control plane | A [Kubernetes control plane](https://kubernetes.io/docs/concepts/overview/components/#control-plane-components) used to run the actual end-user workload. It is hosted in the form of pods on a seed cluster. | [control plane](https://kubernetes.io/docs/reference/glossary/?all=true#term-control-plane) |
| soil cluster | A cluster that is created manually and is used as host for other seeds. <br><br> Sometimes it is technically impossible that Gardener can install shoot clusters on an infrastructure, for example, because the infrastructure is not supported or protected by a firewall. In such cases you can create a soil cluster on that infrastructure manually as a host for seed clusters. From inside the firewall, seed clusters can reach the garden cluster outside the firewall. This is possible since Gardener delegated cluster management to the *Gardenlet*. | [cluster](https://kubernetes.io/docs/reference/glossary/?fundamental=true#term-cluster) |
| virtual garden cluster | A cluster without any nodes that runs the Kubernetes API server, etcd, and stores Gardener metadata like projects, shoot resources, seed resources, secrets, and others. <br><br> The virtual garden cluster is installed on the physical garden cluster (base cluster of IaaS provider) during the installation of Gardener. Thanks to the virtual garden cluster, Gardener has full control over all Gardener metadata. This full control simplifies the support for the backup, restore, recovery, migration, relocation, or recreation of this data, because it can be implemented independently from the underlying physical garden cluster. | [cluster](https://kubernetes.io/docs/reference/glossary/?fundamental=true#term-cluster) |

## Contributing terms

Contributions are welcome. Before adding a term, check whether it is already part of the [Standardized Kubernetes Glossary](https://kubernetes.io/docs/reference/glossary/?fundamental=true) and link to the Kubernetes documentation instead of duplicating it. Keep the table in alphabetical order.
