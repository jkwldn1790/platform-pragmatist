---
title: "Fleet Management, the new Everest"
meta_title: ""
description: "How do you keep a growing fleet of Kubernetes clusters consistent as more teams and applications come on board?"
date: 2025-12-27T12:00:00Z
image: "/images/fleet-collage.webp"
categories: ["Kubernetes", "Scale"]
author: "Jake Walden"
tags: ["Kubernetes", "Fleet Management"]
draft: false
---

## The first cluster

One cluster is easy to inspect. With a fleet, the harder question is where to start an upgrade and when to stop.

```shell
kubectl get nodes -o wide
```

![Rollout sequence from a canary cluster to a pilot group and then the wider fleet](/images/rollout.svg)

A quiet cluster might finish an upgrade without telling you much. Pick one that exercises the networking, storage, and workloads you expect to see in the next group. Keep the first group small enough that you can pause and investigate a surprise.

## Rolling out changes

Suppose your canary runs only stateless services. A successful rollout tells you little about how a database will recover when its volume moves to a different node. Include a representative stateful workload in the pilot before expanding the rollout.

## When to pause

Decide what would make you stop before the first upgrade. If nodes look healthy but applications take longer than usual to become ready, hold the next group. Compare what changed with a cluster still running the previous version.
