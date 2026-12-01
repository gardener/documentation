---
aliases:
  - /docs/contribute/documentation/formatting-guide/
title: Formatting Guide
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


# Formatting Guide

This page gives writing formatting guidelines for the Gardener documentation. For style guidelines, see the [Style Guide](/contribute/documentation/style-guide/).

These are guidelines, not rules. Use your best judgment, and feel free to propose changes to this document in a pull request.

* [Formatting of Inline Elements](#formatting-of-inline-elements)
* [Headings](#headings)
* [Calls to Action](#calls-to-action)
* [Code Snippet Formatting](#code-snippet-formatting)
* [Diagrams](#diagrams)
* [Alerts](#alerts)
* [Related Links](#related-links)

## Formatting of Inline Elements

| Type of Text | Formatting | Markdown Syntax |
| :-- | :-- | :-- |
| [API Objects and Technical Components](#api-objects-and-technical-components) | `code` | <code>Deploy a \`Pod\`.</code> |
| [New Terms and Emphasis](#new-terms-and-emphasis) | **bold** | `Do **not** stop it.` |
| [Technical Names](#technical-names) | `code` | <code>Open file \`root.yaml\`.</code> |
| [User Interface Elements](#user-interface-elements) | *italics* | `Choose *CLUSTERS*`. |
| [Inline Code and Inline Commands](#inline-code-and-inline-commands) | `code` | <code>For declarative management, use \`kubectl apply\`.</code> |
| [Object Field Names and Field Values](#object-field-names-and-field-values) | `code` | <code>Set the value of \`image\` to \`nginx:1.8\`.</code> |
| [Links and References](#links-and-references) | [link](/contribute/documentation/formatting-guide/) | `Visit the [Gardener website](https://gardener.cloud/)` |

### API Objects and Technical Components

When you refer to an API object, use the same uppercase and lowercase letters
that are used in the actual object name, and use backticks (\`) to format them. Typically, the names of API
objects use [camel case](https://en.wikipedia.org/wiki/Camel_case).

Don't split the API object name into separate words. For example, use
`PodTemplateList`, not Pod Template List.

Refer to API objects without saying "object," unless omitting "object"
leads to an awkward construction.

| Do | Don't |
| :-- | :-- |
| The `Pod` has two containers. | The pod has two containers. |
| The `Deployment` is responsible for... | The Deployment object is responsible for... |
| A `PodList` is a list of Pods. | A Pod List is a list of pods. |
| The `gardener-control-manager` has control loops... | The gardener-control-manager has control loops... |
| The `gardenlet` starts up with a bootstrap `kubeconfig` having a bootstrap token that allows to create `CertificateSigningRequest` (CSR) resources. | The gardenlet starts up with a bootstrap kubeconfig having a bootstrap token that allows to create CertificateSigningRequest (CSR) resources. |

> [!NOTE]
> Due to the way the website is built from content taken from different repositories, when editing or updating already existing documentation, you should follow the style used in the topic. When contributing new documentation, follow the guidelines outlined in this guide.

### New Terms and Emphasis

Use **bold** to emphasize something or to introduce a new term.

| Do | Don't |
| :-- | :-- |
| A **cluster** is a set of nodes ... | A "cluster" is a set of nodes ... |
| The system does **not** delete your objects. | The system does not(!) delete your objects. |

### Technical Names

Use backticks (\`) for filenames, technical components, directories, and paths.

| Do | Don't |
| :-- | :-- |
| Open file `envars.yaml`. | Open the envars.yaml file. |
| Go to directory `/docs/tutorials`. | Go to the /docs/tutorials directory. |
| Open file `/_data/concepts.yaml`. | Open the /_data/concepts.yaml file. |

### User Interface Elements

When referring to UI elements, refrain from using verbs like "Click" or "Select with right mouse button". This level of detail is hardly ever needed and also invalidates a procedure if other devices are used. For example, for a tablet you'd say "Tap on".

Use *italics* when you refer to UI elements.

| UI Element | Standard Formulation | Markdown Syntax |
| :-- | :-- | :-- |
| Button, Menu path | Choose *UI Element*. | `Choose *UI Element*.` |
| Menu path, context menu, navigation path | Choose *System* \> *User Profile* \> *Own Data*. | `Choose *System* \> *User Profile* \> *Own Data*.` |
| Entry fields | Enter your password. | `Enter your password.` |
| Checkbox, radio button | Select *Filter*. | `Select *Filter*.` |
| Expandable screen elements | Expand *User Settings*.<br>Collapse *User Settings*. | `Expand *User Settings*`.<br>`Collapse *User Settings*.` |

### Inline Code and Inline Commands

Use backticks (\`) for inline code.

| Do | Don't |
| :-- | :-- |
| The `kubectl run` command creates a `Deployment`. | The "kubectl run" command creates a Deployment. |
| For declarative management, use `kubectl apply`. | For declarative management, use "kubectl apply". |

### Object Field Names and Field Values

Use backticks (\`) for field names, and field values.

| Do | Don't |
| :-- | :-- |
| Set the value of the `replicas` field in the configuration file. | Set the value of the "replicas" field in the configuration file. |
| The value of the `exec` field is an `ExecAction` object. | The value of the "exec" field is an ExecAction object. |
| Set the value of `imagePullPolicy` to `Always`. | Set the value of `imagePullPolicy` to "Always". |
| Set the value of `image` to `nginx:1.8`. | Set the value of `image` to nginx:1.8. |

### Links and References

Use descriptive link text that tells the reader where the link goes. Use relative links for content within the same repository.

| Do | Don't |
| :-- | :-- |
| Use a descriptor of the link's destination: "For more information, visit [Gardener's website](#links-and-references)." | Use a generic placeholder: "For more information, go [here](#links-and-references)." |
| When linking to **content in the same repository**, use **relative links**: `[Style Guide](../style-guide/_index.md)` | Use absolute links when linking to content in the same repository: `[Style Guide](https://github.com/gardener/documentation/blob/master/website/documentation/contribute/documentation/style-guide/_index.md)` |
| When linking to **content pulled from a different repository**, use **GitHub links**: `[Gardener API Server](https://github.com/gardener/gardener/blob/master/docs/usage/shoot_access.md)` | Use website links for documentation content: `[Gardener API Server](https://gardener.cloud/docs/gardener/usage/shoot_access/)` |

Another thing to keep in mind is that markdown links do not work inside [Mermaid diagrams](#diagrams). To circumvent this problem, you can use HTML links.

## Headings

* Use H1 for the title of the topic. (`# H1 Title`)
* Use H2 for each main section. (`## H2 Title`)
* Use H3 for any sub-section in the main sections. (`### H3 Title`)
* Avoid using H4-H6. Try moving the additional information to a new topic instead.

## Calls to Action

Use sentence case for call-to-action buttons and links (such as "Learn more", "Edit this page", "Join the group"). Only the first word and proper nouns are capitalized.

> [!NOTE]
> If a call to action appears inside a heading, use title case instead of sentence case. See [Creating Titles and Headings](/contribute/documentation/style-guide/#creating-titles-and-headings).

| Do | Don't |
| :-- | :-- |
| Learn more | Learn More |
| Edit this page | Edit This Page |

## Code Snippet Formatting

### Don't Include the Command Prompt

| Do | Don't |
| :-- | :-- |
| `kubectl get pods` | `$ kubectl get pods` |

### Separate Commands from Output

<code>

Verify that the pod is running on your chosen node:

```
kubectl get pods --output=wide
```

The output is similar to:

```
NAME     READY     STATUS    RESTARTS   AGE    IP           NODE
nginx    1/1       Running   0          13s    10.200.0.4   worker0
```
</code>

### Placeholders

Use angle brackets for placeholders. Tell the reader what a placeholder
represents, for example:

<code>

Display information about a pod:

```
kubectl describe pod <pod-name>
```

`<pod-name>` is the name of one of your pods.

</code>

### Versioning Kubernetes Examples

Make code examples and configuration examples that include version information consistent with the accompanying text. Identify the Kubernetes version in the **Prerequisites** section.

## Diagrams

Use [Mermaid](https://mermaid.js.org/) for diagrams, written with the GitHub [fenced code block](https://github.blog/2022-02-14-include-diagrams-markdown-files-mermaid/) syntax:

~~~
```mermaid
graph LR;
    A[Hard edge] -->|Link text| B(Round edge)
    B --> C{Decision}
    C -->|One| D[Result one]
    C -->|Two| E[Result two]
```
~~~

which produces:

```mermaid
graph LR;
    A[Hard edge] -->|Link text| B(Round edge)
    B --> C{Decision}
    C -->|One| D[Result one]
    C -->|Two| E[Result two]
```

Override the default theme with an `%%{init}%%` header at the start of the definition (see the [theming documentation](https://mermaid.js.org/config/theming.html#themes-at-the-local-or-current-level)), for example `%%{init: {'theme': 'neutral'}}%%`.

## Alerts

Use GitHub-style alert blockquotes to call out notes, tips, and warnings. Start a blockquote with `> [!TYPE]`, where `TYPE` is one of `NOTE`, `TIP`, `IMPORTANT`, `WARNING`, or `CAUTION`:

~~~
> [!NOTE]
> Highlights information that users should take into account, even when skimming.

> [!TIP]
> Optional information to help a user be more successful.

> [!IMPORTANT]
> Key information users need to know to achieve their goal.

> [!WARNING]
> Urgent info that needs immediate user attention to avoid problems.

> [!CAUTION]
> Advises about risks or negative outcomes of certain actions.
~~~

which produces:

> [!NOTE]
> Highlights information that users should take into account, even when skimming.

> [!TIP]
> Optional information to help a user be more successful.

> [!IMPORTANT]
> Key information users need to know to achieve their goal.

> [!WARNING]
> Urgent info that needs immediate user attention to avoid problems.

> [!CAUTION]
> Advises about risks or negative outcomes of certain actions.

## Related Links

* [Style Guide](/contribute/documentation/style-guide/)
* [Contributors Guide](/contribute/)
