---
title: Get Access to a Project
weight: 40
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


# Get Access to a Project

A Gardener *project* groups your Shoots, members, service accounts, and cloud credentials. You need membership in a project before you can create a Shoot.

## Get access

1. Ask the landscape operator for a Garden kubeconfig and membership in a project. Project membership is how access to a landscape is granted — there is no separate cluster-access step.
2. If you may create projects yourself, use the Dashboard tutorial [Working with Projects](/docs/dashboard/working-with-projects/) or apply a [`Project` resource](#projects-on-yaml-level) with `kubectl` against the Garden cluster.
3. Confirm your role: `admin` members can create and delete Shoots, while `viewer` members can only see them.

## Reference

![overview](/docs/getting-started/images/overview.webp)

Gardener is all about Kubernetes clusters, which we call shoots. However, Gardener also does user management, fine-grained permission management and offers technical accounts to integrate its services into other infrastructures. It allows you to create several quotas and it needs credentials to connect to cloud providers. This configuration is grouped in a Project, which belongs to a dedicated user and/or group.

> [!TIP]
> This page is the deeper reference for the `Project` resource. For the practical flow — creating a project, adding members, and creating infrastructure credentials — follow the [Dashboard tutorial](/docs/dashboard/working-with-projects/), and see [Create your first Shoot](/docs/getting-started/first-shoot/) for how the credentials plug into a `Shoot`.

## Projects on YAML Level

Projects are a Kubernetes resource which can be expressed as YAML. The resource specification can be found in the [API reference documentation](https://github.com/gardener/gardener/blob/master/docs/api-reference/core.md/#core.gardener.cloud/v1beta1.Project).

A project's specification defines a name, a description (which is a free-text field), a purpose (also a free-text field), an owner, and members. In Gardener, user management is done on a project level. Therefore, projects can have different members with certain roles.

In Gardener, a user can have one of five different roles: `viewer`, `admin`, `uam`, `serviceaccountmanager`, and `owner`. A member with the `viewer` role can see and list all clusters but cannot create, delete or modify them. For that, a member would need the `admin` role. Members with the `uam` (user access management) role are allowed to manage human users and groups for a project. The `serviceaccountmanager` role allows management of service accounts. The `owner` of a project is allowed to do all of that, regardless of what other roles might be assigned to them.

Projects are reconciled by Gardener's project-controller, a component of Gardener's controller manager. The status of the last reconciliation, along with any potential failures, is recorded in the project's `status` field.

For more information, see [Projects](/docs/capabilities/projects/projects/).

In case you are interested, you can also view the source code for:

- [The structure of a project API object](https://github.com/gardener/gardener/blob/master/pkg/apis/core/types_project.go)
- [Reconciling a project](https://github.com/gardener/gardener/blob/master/pkg/controllermanager/controller/project/project/reconciler.go)

## Gardener Projects and Kubernetes Namespaces

> [!NOTE]
> Each Gardener project corresponds to a Kubernetes namespace and all project-specific resources are placed into it.

Even though projects are dedicated Kubernetes resources, each project also corresponds to a dedicated namespace in the garden cluster. All project resources — including shoots — are placed into this namespace.

You can ask Gardener to use a specific namespace name in the project manifest but usually, this field should be left empty. The namespace then gets created automatically by Gardener's project-controller, with a name generated from the project's name, prefixed by "garden-".

ResourceQuotas — if any — will be enforced on the project namespace.

> [!NOTE] Quotas
> Since all Gardener resources are custom Kubernetes resources, the usual and well-established concept of ResourceQuotas in Kubernetes can also be applied to Gardener resources. With a ResourceQuota that sets a hard limit on, e.g., `count/shoots.core.gardener.cloud`, you can restrict the number of shoot clusters that can be created in a project.

## Infrastructure credentials

For Gardener to create all relevant infrastructure that a shoot cluster needs inside a cloud provider, it needs to know how to authenticate to the cloud provider's API. This is done through regular secrets.

![secret](/docs/getting-started/images/secret.webp)

Through the Gardener dashboard, secrets can be created for each supported cloud provider (using the dashboard is the preferred way, as it provides interactive help on what information needs to be placed into the secret and how the corresponding user account on the cloud provider should be configured). All of that is stored in a standard, opaque Kubernetes secret.

A shoot manifest does not reference that secret directly. It references a `CredentialsBinding`, a named binding that lets a project use an infrastructure credential `Secret` without exposing the secret's contents. Consequently, different shoots in the same project can use different cloud provider accounts, and a central secret can be shared with other projects without granting read access.

> [!NOTE] CredentialsBinding is the current API
> The [Create your first Shoot](/docs/getting-started/first-shoot/) guide uses `CredentialsBinding` (in the `security.gardener.cloud` API group). The legacy `SecretBinding` is deprecated, and Shoots on Kubernetes 1.34 or later cannot reference it. See the [migration guide](/docs/capabilities/shoot-operations/secretbinding-to-credentialsbinding-migration/).

## Legacy SecretBindings

> [!WARNING] Legacy API
> Follow the [migration guide](/docs/capabilities/shoot-operations/secretbinding-to-credentialsbinding-migration/) for new projects: `SecretBinding` is deprecated in favor of `CredentialsBinding`, and Shoots on Kubernetes 1.34 or later cannot reference it. The material below applies to older landscapes.

![secretbindings](/docs/getting-started/images/secretbindings.webp)

With SecretBindings, it is possible to reference the same infrastructure secret in different projects across namespaces. This has the following advantages:

- Infrastructure secrets can be kept in one project (and thus namespace) with limited access. Through SecretsBindings, the secrets can be used in other projects (and thus namespaces) without granting permission to read their contents.
- Infrastructure secrets can be kept at one central place (a dedicated project) and be used by many other projects. This way, if credentials have to be rotated, they only need to be changed in the secrets at that central place and not in all projects that reference them.

## Service Accounts

![service-account](/docs/getting-started/images/service-account.webp)

Since Gardener is 100% Kubernetes, it can be easily used in a programmatic way — by just sending the resource manifest of a Gardener resource to its API server. To do so, a kubeconfig file and a (technical) user are required.

Next to project members, a project can have several service accounts — simple Kubernetes service accounts that are created in a project's namespace. Every service account has its own, dedicated kubeconfig and can be granted individual roles through RoleBindings.

To integrate Gardener with other infrastructure or CI/CD platforms, you can create a service account, obtain its kubeconfig and then automatically send shoot manifests to the Gardener API server. This is how Kubernetes clusters can be created, modified or deleted on the fly whenever they are needed.
