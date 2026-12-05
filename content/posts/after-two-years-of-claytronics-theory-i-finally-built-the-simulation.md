---
title: "After Two Years of Claytronics Theory, I Finally Built the Simulation"
date: "2026-10-28"
excerpt: "I spent two years working out how programmable matter could work. This month it became code: what I built, what broke, and what's next."
tags: ["Claytronics", "Go", "Python", "Simulation"]
---

For two years I've been working on one idea: what if a 3D object could be built out of thousands of tiny beads that roll into place on their own? Scan a mango, send the coordinates to a floor, and a few thousand beads crawl out and form it. That's claytronics, or programmable matter. I only started writing it down this month, and the simulation is the first thing I've been able to actually test.

I code entirely on my phone, so everything here runs in Termux.

*Updated 2026-12-05: added screenshots, and notes on how I chose the bead shape, the bead size and the lattice.*

## The idea

The beads are deliberately dumb. Each one has a magnetic shell, a way to report where it is, and a light. All the intelligence lives in a smart array underneath them.

1. A 3D model becomes a hollow shell of voxels: `{x, y, z, colour}` for every bead.
2. The array hands each bead a coordinate.
3. Beads roll across the array one tile at a time. The array switches on the tile it wants the bead to roll towards.
4. A bead reports the tile it actually landed on. If it tumbled somewhere else, the array replans from that report.
5. Beads dock into the shape and bond to their neighbours.

The array never acts on where it thinks a bead is. It only acts on what the bead reports. That's the rule that should make the same logic work on real hardware.

## Step one: model to beads

A small Python script takes a GLB file and turns it into voxels. The mango I tested with became 76,419 beads at 0.5mm, hollow and about two beads thick, with colours sampled from the model's texture. It also checks the result is one connected piece, so nothing floats.

![The voxelizer running in Termux on the mango model](/portfolio-images/blog/claytronics-voxelizer-run.jpg)
*The voxelizer in Termux, run with the size set to 60mm, 0.5mm beads and a shell two beads thick. It scans the model in 121 slices and reports 83,410 voxels. This is the earlier fcc run, before I moved to bcc.*

To look at the output I use a small browser viewer. It loads the voxel file and draws every bead in its sampled colour, with a slider to peel the shape back layer by layer. It shows the voxel file only. The simulation isn't connected to it yet.

![The mango as 76,419 beads in the bead viewer](/portfolio-images/blog/claytronics-mango-bcc-1.jpg)
*The mango at 0.5mm on the bcc lattice: 76,419 beads.*

![The same 76,419 bead mango from another angle](/portfolio-images/blog/claytronics-mango-bcc-2.jpg)
*The same mango from another angle, where the lattice shows up as rows across the surface.*

## The bead shape

I went through three shapes.

1. **Spheres.** The first idea, and the first thing I dropped. Two spheres touch at a tiny face, and I didn't think that was enough to hold a shape together.
2. **A hexagonal icosahedron on an fcc lattice.** More contact, but it left gaps, and the surface didn't come out smooth enough.
3. **The truncated octahedron on a bcc lattice.** I found it by reading up on space-filling shapes. It has eight hexagonal faces and six square ones, it fills space with no gaps, it sits naturally on a body-centred cubic lattice, and every bead touches 14 neighbours. The lattice is simple to write down: integer coordinates that are all even or all odd.

I made one bead in that shape and rolled it on a flat surface. It rolled well and had good grip. That is the only physical test so far. Rolling over other beads is still untested.

## Choosing the bead size

I started with 5.5mm beads. At 703 beads the mango came out as a blob.

![The mango as 703 beads of 5.5mm](/portfolio-images/blog/claytronics-size-5-5mm-fcc.jpg)
*5.5mm beads, fcc: 703 beads. A blob.*

At 1mm it was 20,852 beads and much better, and that made me think smaller was simply better.

![The mango as 20,852 beads of 1mm](/portfolio-images/blog/claytronics-size-1mm-fcc.jpg)
*1mm beads, fcc: 20,852 beads. You can see the mango.*

So I went to 0.5mm, and the surface, the colour gradients and the dark spot near the base all came through.

![The mango as 83,410 beads of 0.5mm](/portfolio-images/blog/claytronics-size-0-5mm-fcc.jpg)
*0.5mm beads, fcc: 83,410 beads.*

The count behaves in a way I should have expected. The mango is a hollow shell two beads thick, so halving the bead size roughly quadruples the count, where a solid would multiply it by eight. From 1mm to 0.5mm it went from 20,852 to 83,410, almost exactly four times as many. Every halving also means four times as many beads for the array to plan around.

Moving from the fcc run to the bcc lattice, the same mango at 0.5mm came out as 76,419 beads instead of 83,410.

Based on my research, I think a 0.5mm shell with very minimal electronics is possible to fabricate. That is a conclusion from reading, not from building: the only physical test so far is the single bead I rolled. I'm also not locked into 0.5mm for the hardware. The range I'm working in is 0.5mm to 1mm.

## Step two: the crawl, in Go

The logic is written in Go with only the standard library, so there's nothing to install. The first version sent one bead across the floor. Each roll has a chance of going wrong, and the bead lands on a random neighbouring tile instead. The array notices from the report and corrects.

```
t=1  roll E to (1,0)   TUMBLE, landed on (0,1)
t=2  roll E to (1,1)   correction: ok
```

With 15% bad rolls, a bead still reaches its coordinate every time I've run it. The same seed gives the same run on every machine, which matters because I run it on a phone and test it somewhere else.

## Step three: many beads

One bead is easy. The interesting part is a crowd. The floor rules are strict:

- A tile holds at most one bead.
- A bead may only roll onto a tile that was empty at the start of the tick, so no two beads ever swap places or follow each other.
- Bad rolls into a busy tile are bumps: the bead stays put.

The array plans one bead at a time a few ticks ahead, around the beads already planned, and replans every tick. I check those rules after every tick in the tests, across hundreds of runs with clumsy beads. Nothing has broken them.

What did break was something else: a bead docking early on a tile that another bead needed to pass through, walling it in forever. Beads are interchangeable, so the fix is in the order. The bead at the front of the queue gets the target furthest from the exit, and beads go in waves. Fill the far side first and every empty tile keeps a route out.

## Where it stands

100 beads race to random targets on a 30x20 floor and all dock in 84 ticks. 600 beads filling a build area in waves finish in about five seconds of computing. Batching is slower in ticks than racing, because waves go one after another, but it stops the jams.

## What this is and isn't

It's a logic simulation. It decides routes and handles failures, but it has no real physics engine behind it. A tumble is a dice roll, not a simulated bead. The bead shape, size and lattice choices come from reading and from the voxelizer's output, not from physical experiments, apart from the one bead I rolled. I'm not claiming anything about the material, and I know people have worked on this for a long time: Carnegie Mellon's claytronics, the 3D Catoms from FEMTO-ST, and MIT's M-Blocks. What I'm exploring is the approach: dumb beads, a smart array, and a strict report-and-correct loop. I want to see how far it goes.

## What's next

Read the mango's voxels into the simulation and assign every bead a coordinate, with fill order from the bottom layer up. Then a 3D replay in the browser, so you can watch the mango build itself. Beyond that, the bead's faces, climbing over other beads, and shrinking the bead towards 0.5mm, which is a materials problem and the reason I want to study Materials Science and Engineering at KAIST.

When the live simulation is ready, it will be linked from my portfolio.

## Get in touch

If this interests you, or you've worked on something similar, I'd like to hear from you. You can reach me at [samuelraphael925@gmail.com](mailto:samuelraphael925@gmail.com), on [X](https://x.com/PhantomDev001), or on [LinkedIn](https://www.linkedin.com/in/samuel-raphael-7679313a2).
