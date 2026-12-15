---
title: Policy-Based Multipath Routing for HA VPN
linkTitle: Policy-Based Multipath Routing for HA VPN
newsSubtitle: 'December 09, 2026'
publishdate: 2026-12-09T00:00:00.000Z
authors:
  - avatar: 'https://avatars.githubusercontent.com/domdom82'
    email: Dominik.Froehlich@sap.com
    login: domdom82
    name: Dominik Froehlich
tags:
  - feature-announcement
  - networking
  - high-availability
aliases:
  - /blog/2026/12/09/policy-based-multipath-routing-for-ha-vpn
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


# Policy-Based Multipath Routing for HA VPN

In a Gardener shoot cluster, the `kube-apiserver` runs in the seed while nodes, pods, and services live in the shoot. Every connection from the control plane into the cluster — webhooks, `kubectl exec`, logs, port-forwards, proxies — therefore travels through the VPN. With HA VPN, there are two `vpn-shoot` pods in the shoot, but the layer 3 path from the `kube-apiserver` has so far only used one of them at a time. The latest `vpn2` release changes that with policy-based multipath routing.

## The Problem: One Route Table, One Tunnel

In HA VPN, the VPN servers act as layer 2 devices. On layer 3, the `kube-apiserver` reached the shoot through a single IPv6 tunnel selected via one route table. When the path controller detected that this tunnel had become unhealthy, it rewrote the route table to point to the other tunnel.

Each such switch drops **all** connections that are open at that moment. On an unstable network, failovers can happen repeatedly, and every one of them hits the entire traffic between control plane and shoot. This ripples outward: webhook calls fail, and the shoot cluster may become hard to reconcile.

An earlier multipath approach based on ECMP (equal-cost multi-path routing) did not work well with locally generated traffic and caused sporadic misrouting of new connections — visible, for example, in Kubernetes conformance tests and in `kubectl proxy` to a pod or service.

## The Solution: Two Route Tables and a Routing Policy

The new design replaces ECMP with policy-based routing (PBR):

- There are now **two route tables**, one per `vpn-shoot` pod, i.e. one per tunnel.
- New connections are marked by `iptables`, randomly assigned to one of the two tunnels with a 50/50 distribution.
- Linux `ip rule`s map each connection mark to its route table.

As a result, traffic is spread across both `vpn-shoot` pods at the same time. If one tunnel fails, only the connections on that tunnel are affected — roughly half of them instead of all.

On failover, the route tables stay untouched. Instead, the **policy** changes: the distribution moves from 50/50 to 100% on the healthy tunnel, so the unhealthy one receives no new traffic. Once it recovers, the policy switches back to the even distribution.

The change is limited to the path controller on the seed side and works for IPv4 and IPv6 alike. Nothing changes on the shoot side, and it only applies to clusters using HA VPN.

## Seeing It in Action

In the demo, an `iperf` client sent traffic from the `kube-apiserver` to a pod in the shoot while `tcpdump` ran in both `vpn-shoot` pods. Individual connections landed randomly on one of the two pods, and with more parallel connections, both pods carried traffic simultaneously.

## Learn More

- [Recording of the demo in the Gardener Review Meeting (`v1.156`)](https://youtu.be/Mxt93oAHImk?t=1948)
- [Pull request gardener/vpn2#355](https://github.com/gardener/vpn2/pull/355)
- [2026 Review Meetings](https://gardener.cloud/community/review-meetings/2026-reviews/)
