---
description: Developer documentation for the STACKIT cloud provider extension
github_repo: 'https://github.com/stackitcloud/gardener-extension-provider-stackit'
github_subdir: .
params:
  github_branch: main
path_base_for_github_subdir:
  from: >-
    content/contribute/existing-projects/extensions/infrastructure-extensions/gardener-extension-provider-stackit/_index.md
  to: README.md
title: STACKIT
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
   https://github.com/stackitcloud/gardener-extension-provider-stackit/blob/main/./README.md
-->


# Gardener Extension Provider STACKIT

[![GitHub License](https://img.shields.io/github/license/stackitcloud/gardener-extension-provider-stackit)](https://www.apache.org/licenses/LICENSE-2.0)

Project Gardener implements the automated management and operation of
[Kubernetes](https://kubernetes.io/) clusters as a service. This controller
implements [Gardener's extension contract](/contribute/build-extensions/) for the STACKIT provider.

## Included provider-openstack components

This extension includes components derived from the
[openstack-provider](https://github.com/gardener/gardener-extension-provider-openstack)
to support internal migration efforts. These OpenStack components are not
required to use the extension on STACKIT and are only kept for internal
purposes. They will be deleted after the migration is complete.

The packages `pkg/controller/infrastructure` and `pkg/internal/infrastructure`
are mostly copies and should be kept as close to upstream as possible.

## Development

You can find all available make targets by running `make help`.

For information on our workflows, see:

- [Usage guide](/docs/extensions/infrastructure-extensions/gardener-extension-provider-stackit/usage/)
- [Operations guide](/docs/extensions/infrastructure-extensions/gardener-extension-provider-stackit/operations/)
- [Deployment](/docs/extensions/infrastructure-extensions/gardener-extension-provider-stackit/deployment/)
- [Development guide](/contribute/existing-projects/extensions/infrastructure-extensions/gardener-extension-provider-stackit/development/)
- [Testing guide](/contribute/existing-projects/extensions/infrastructure-extensions/gardener-extension-provider-stackit/testing/)
- [Release procedure](/contribute/existing-projects/extensions/infrastructure-extensions/gardener-extension-provider-stackit/releases/)

## Feedback and Support

Feedback and contributions are always welcome. Please report bugs or
suggestions as GitHub issues.

Please report bugs or suggestions as GitHub issues or reach out on [Slack](https://gardener-cloud.slack.com/) in the `stackit` channel ([join](https://gardener.cloud/community/) the workspace).
