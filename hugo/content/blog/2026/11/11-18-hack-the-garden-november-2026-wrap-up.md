---
aliases:
  - /blog/2026/11/11-18-hack-the-garden-november-2026-wrap-up
authors:
  - avatar: 'https://avatars.githubusercontent.com/marc1404'
    login: marc1404
    name: Marc Vornetran
linkTitle: 'Hack The Garden #10: A Week of Hacking, Cooking, and Autumn Fog'
newsSubtitle: 'November 18, 2026'
publishdate: '2026-11-18'
tags:
  - community-event
  - apeiro
  - hackathon
title: 'Hack The Garden #10: A Week of Hacking, Cooking, and Autumn Fog'
---
<!-- BANNER:LOCAL -->
<!--
   █▀█ █▄▀
   █ █ █▀▄
   ▀▀▀ ▀ ▀

   ┌────────────────────────────────────────────────┐
   │  LOCAL FILE — maintained in gardener/          │
   │  documentation                                 │
   │                                                │
   │  Go ahead and edit this file directly.         │
   │  Changes here are the source of truth.         │
   └────────────────────────────────────────────────┘
-->


# Hack The Garden #10: A Week of Hacking, Cooking, and Autumn Fog

From November 9–13, 2026, 22 people from [x-cellent](https://www.x-cellent.com/), [Schwarz Digits](https://digits.schwarz/), [SAP](https://www.sap.com/), [noris network](https://www.noris.de/), and [inovex](https://www.inovex.de/) came together at the [Schlosshof Freizeitheim in Schelklingen](https://www.schlosshof-info.de/) for the 10th Gardener hackathon, now under the NeoNephos umbrella.
This post is less about the details of every topic and more about how such a week unfolds: from the first desk arrangement to the final demo.
If you are looking for the details, head over to the [full wrap-up](/community/hackathons/2026-11/) or watch the [review meeting recording](https://youtu.be/4uUhZaSlYdE).

## 🏡 Preparation and Arrival

A hackathon week starts well before anyone packs a bag.
Topics were proposed and voted on in the [topic voting discussion](https://github.com/gardener/hackathon/discussions/101): 28 candidates were up for vote, ranging from "Make Gardener small again!" to IPv6 support for metal-stack.
Nine of them found a team, and the groups were formed ahead of time, so that everyone arrived knowing what they would be working on and with whom.

![The Schlosshof building in Schelklingen with its red tiled roof under a blue sky](/blog/2026/11/images/hackathon/location-house.jpeg)

On Monday, everyone trickled into the Schlosshof, dropped their luggage off, and turned the main hall into an office.
Then the kickoff brought everyone together for introductions, the organizational bits, and a final walkthrough of the topics and groups.
After that, the laptops opened.

![The misty autumnal garden of the Schlosshof with colorful trees in the background](/blog/2026/11/images/hackathon/location-garden.jpeg)

## 🤏 Leaner and Easier to Start

Some of the first topics on the board were about making Gardener lighter and more approachable.

The **Make Gardener Small Again** team ([hackathon#84](https://github.com/gardener/hackathon/issues/84)), the most-voted topic, took a baseline of a minimal landscape and hunted down resource usage component by component.
The result is a bunch of smaller improvements, from reduced VPA minimum memory requests to optionally disabling `etcd-events`, plus a few bigger ideas: one experiment compiled all Gardener components into a single binary of about 200 MB instead of more than 900 MB for the seven individual ones.

Next door, the [**`kstatus`**](https://github.com/kubernetes-sigs/cli-utils/blob/master/pkg/kstatus/README.md) team ([hackathon#97](https://github.com/gardener/hackathon/issues/97)) added the `Reconciling` and `Stalled` conditions to `Shoot`, `Seed`, `Garden`, and other core resources ([gardener/gardener#16287](https://github.com/gardener/gardener/pull/16287)).
That way, tools like Flux, Helm, and `kubectl` will be able to tell when a Gardener resource is fully reconciled, without any custom health checks.

And for everyone getting started with Gardener, the **Beginner's Guide** team ([hackathon#98](https://github.com/gardener/hackathon/issues/98)) wrote a hands-on guide that walks through setting up a complete landscape on GCP, from the runtime cluster all the way to the first shoot ([gardener/documentation#1124](https://github.com/gardener/documentation/pull/1124)).

![A group gathered around a table discussing in the main hall](/blog/2026/11/images/hackathon/group-work-1.jpeg)

## 🍳 Feeding 22 People

A week in the Schlosshof also means a week of shared meals.
Breakfast was ready every morning, and a caterer brought us hearty vegan lunches, from a pumpkin bowl to a lentil dal.

![A basket full of bananas, onions, garlic, and kiwis next to packs of pasta in the kitchen](/blog/2026/11/images/hackathon/groceries.jpeg)

Dinner, however, was in our own hands.
On most evenings, we took over the kitchen and cooked together.

![A hackathon attendee smiling next to a large tray of rice in the kitchen](/blog/2026/11/images/hackathon/kitchen-chef.jpeg)

What came out of that kitchen could easily compete with any restaurant.

![A rectangular pizza topped with salami, grilled vegetables, and fresh basil next to a bottle of Radler](/blog/2026/11/images/hackathon/dinner-pizza.jpeg)

![A stuffed eggplant with tomatoes and feta, served with rice and salad](/blog/2026/11/images/hackathon/dinner-vegetable-stew.jpeg)

## 🛜 Switching CNIs Without Downtime

Back at the desks, two networking topics turned out to belong together.

The **Switching CNIs** team ([hackathon#43](https://github.com/gardener/hackathon/issues/43)) tackled the immutable `Shoot.spec.networking.type`.
The goal is to switch a cluster from Calico to Cilium without downtime: nodes are labeled with their CNI and replaced rather than migrated in-place, and a second Cilium agent in chaining mode keeps `NetworkPolicy`s enforced while both CNIs run side by side.
Connectivity between nodes with different CNIs was verified during the migration, and the next step is a GEP.

To test scenarios like this one locally, the **Native Routing in the Local Dev Setup** team ([hackathon#67](https://github.com/gardener/hackathon/issues/67)) built a route controller for `provider-local` ([gardener/gardener#16484](https://github.com/gardener/gardener/pull/16484)).
It works for single-node and multi-node KinD setups, and multiple shoots can even use the same pod CIDR.

![Attendees laughing while working on their laptops](/blog/2026/11/images/hackathon/group-work-2.jpeg)

## 🧗 Mid-Week and Evenings Out

On Wednesday morning, the mid-week presentations gave every team the chance to share where they stood.
They were also the moment for anyone looking for a new topic to find one.

Evenings weren't only spent in the kitchen.
One evening, anyone up for it went indoor bouldering in Ulm, and another, we all headed to Blaubeuren for a Vietnamese dinner.
In between, the countryside around the Schlosshof offered a welcome break from the screens, with some curious locals watching us.

![Cows on a green pasture in front of autumnal forests under a cloudy sky, one of them looking straight at the camera](/blog/2026/11/images/hackathon/countryside.jpeg)

## ⚙️ Machines and Self-Hosted Shoots

Three teams worked closer to the machines.

Two of them pushed [GEP-28](https://github.com/gardener/enhancements/blob/main/geps/0028-self-hosted-shoot-clusters/README.md) forward.
The **Bootstrap a Self-Hosted Shoot on Cloud Infrastructure** team ([hackathon#88](https://github.com/gardener/hackathon/issues/88)) left the local setup behind and bootstrapped a self-hosted shoot on real metal-stack infrastructure with `gardenadm bootstrap`, then connected it to a Gardener landscape with `gardenadm connect`.
Along the way, the metal-stack provider extension gained `Bastion` support, and the remaining manual steps were documented.
The **Don't Require a Provider Extension for Unmanaged Infrastructure** team ([hackathon#89](https://github.com/gardener/hackathon/issues/89)) made it possible to run self-hosted shoots on unmanaged infrastructure with an empty provider type, so that no provider extension is needed at all.

The **Machine Maintenance Phase** team ([hackathon#102](https://github.com/gardener/hackathon/issues/102)) addressed planned machine downtime, such as firmware updates or hardware repairs.
Based on the new `MaintenanceInProgress` node condition from Kubernetes v1.37, machine-controller-manager now puts such machines into a `Maintenance` phase instead of treating them as failed, and Gardener's health checks tolerate them ([gardener/machine-controller-manager#1190](https://github.com/gardener/machine-controller-manager/pull/1190), [gardener/gardener#16320](https://github.com/gardener/gardener/pull/16320)).
A real producer of the condition for IronCore Metal proved the contract end-to-end.

![The main hall full of attendees working at their laptops](/blog/2026/11/images/hackathon/group-work-3.jpeg)

## 💬 Around the Table

Not everything at a hackathon is code.
On Tuesday and Thursday mornings, we came together for a discussion.

The first one was about **rules for AI usage in contributions** ([hackathon#96](https://github.com/gardener/hackathon/issues/96)).
We agreed on guidelines rather than strict rules, based on the [Kubernetes AI guidance](https://www.kubernetes.dev/docs/guide/pull-requests/#ai-guidance): AI-assisted contributions face the same quality bar as any other, contributors must understand and own their changes, and communication on PRs and issues stays human-to-human.

The second one was about **moving generic extensions to the `gardener` organization** ([hackathon#93](https://github.com/gardener/hackathon/issues/93)), like the ACL, Flux, audit, or S3 backup extensions that live in the STACKIT and metal-stack organizations today.
Now that the `gardener` organization is owned by NeoNephos, there are no organizational blockers anymore, and existing maintainers stay maintainers after a transfer.

Wherever an extension lives, it should be easy to find and to know which Gardener versions it works with.
That's exactly what the **Compatibility between Extensions and Gardener** team ([hackathon#99](https://github.com/gardener/hackathon/issues/99)) worked on: a manifest format shipped with an extension's OCI release, prototyped validations in `gardener-operator`, and the 👾 [Extension Hub](https://matthias-horne.github.io/extension-hub/) as a first take on a central registry of known-to-work extension environments.

## 🏁 Demos and Goodbye

On Thursday, we gathered outside for the group photo.

![Group picture of the hackathon attendees in the autumnal garden of the Schlosshof](/blog/2026/11/images/hackathon/group-picture.jpeg)

Friday started with packed bags and cleaned rooms.
After breakfast, every team presented its final demo, from leaner landscapes to switching CNIs.
Then we put away the chairs and desks, tidied up the common area, and said goodbye before lunch.

Many topics now continue as PRs and GEPs.
You can follow them in the [full wrap-up](/community/hackathons/2026-11/) and in the [review meeting summary](/community/review-meetings/2026-reviews/#_2026-11-18-hack-the-garden-wrap-up).

A huge thanks to everyone who joined, and to [x-cellent](https://www.x-cellent.com/) for organizing the week!
If you want to be part of the next hackathon, drop by the [Gardener Slack](https://join.slack.com/t/gardener-cloud/shared_invite/zt-33c9daems-3oOorhnqOSnldZPWqGmIBw) ([#hack-the-garden](https://gardener-cloud.slack.com/archives/C0531FVMZFU)).
See you there! ✌️

<hr />

![ApeiroRA](https://apeirora.eu/assets/img/BMWK-EU.png)
