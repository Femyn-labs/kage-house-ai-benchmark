# KAGE House

### An autonomous AI architectural visualization benchmark

KAGE House is an interactive Three.js architectural visualization created as a model capability benchmark.

The challenge was simple to describe and difficult to execute:

> Give an AI coding model an architectural brief and ask it to autonomously design, engineer, render and debug a complete explorable luxury Japanese residence.

This repository contains two independent implementations produced using:

**Grok 4.6**
**Qwen 3.8 Max**

Both models were accessed through the **AIsa model gateway** and operated through **Kimi Code** as the coding agent harness.

## The Challenge

Each model was tasked with creating KAGE House, a contemporary Neo Sukiya Japanese luxury residence built entirely through procedural code.

The brief required a complete architectural experience rather than a static render.

The residence includes:

* Five furnished bedrooms
* Double height great room
* Genkan entrance
* Professional kitchen
* Dining pavilion
* Washitsu and tea room
* Tsuboniwa courtyard
* Engawa inspired transitions
* Master suite and spa bathroom
* Upper gallery and mezzanine
* Infinity pool
* Outdoor fire lounge
* Japanese inspired landscaping
* Interactive floor plans
* First person exploration
* Orbit navigation
* Dollhouse visualization
* Day, golden hour and night lighting
* Cinematic architectural tour

## Procedural Only

The visual environment was generated through code.

External architectural models, furniture models, GLTF files, FBX files, OBJ files, HDR environments and texture packs were excluded from the benchmark.

The models had to construct the architecture, furniture, landscape, materials and environment using Three.js geometry, procedural textures, shaders and browser APIs.

## Technology

The implementations use:

* Three.js
* Vanilla JavaScript
* Vite
* HTML
* CSS
* GLSL and procedural shaders where useful
* Canvas generated procedural textures
* Three.js controls and post processing

## Model Runs

### Grok 4.6

Location:

`/grok-4-6`

Grok produced a complete interactive interpretation of KAGE House with procedural architecture, interiors, landscaping, navigation, lighting modes and architectural visualization controls.

### Qwen 3.8 Max

Location:

`/qwen-3-8-max`

Qwen independently received the same architectural concept and produced its own interpretation of the residence.

In my visual evaluation of these runs, Qwen produced the stronger final architectural presentation, particularly in composition, interior detail and overall visual coherence.

That assessment is subjective and refers specifically to the implementations contained in this repository.

## Benchmark Process

The workflow used:

1. A fresh Vite and Three.js starter environment.
2. AIsa as the model gateway.
3. Kimi Code as the coding agent harness.
4. One comprehensive architectural construction brief.
5. Autonomous file creation and implementation.
6. Browser runtime QA and focused repair where required.
7. Final production build validation.
8. Manual browser inspection and screen recording.

Both implementations were kept isolated from each other.

Neither model was given access to the competing implementation while building its version.

This repository is intended as an engineering and design experiment rather than a standardized scientific leaderboard.

See `BENCHMARK.md` for additional methodology details.

## Running Grok 4.6

```bash
cd grok-4-6
npm install
npm run dev
```

Open the local URL printed by Vite.

For a production preview:

```bash
npm run build
npm run preview
```

## Running Qwen 3.8 Max

```bash
cd qwen-3-8-max
npm install
npm run dev
```

For a production preview:

```bash
npm run build
npm run preview
```

## Controls

The implementations include combinations of:

**Orbit Mode**

Rotate, zoom and inspect the residence.

**Walk Mode**

Explore the architecture from a first person perspective.

**Dollhouse Mode**

View the spatial organization of the residence from an architectural overview.

**Room Navigation**

Jump between curated architectural viewpoints.

**Lighting Modes**

Switch between Day, Golden Hour and Night presentations.

**Cinematic Tour**

Automatically travel through selected architectural spaces.

## Model Gateway

Model inference for these experiments was routed through AIsa.

AIsa provides access to multiple AI models through a unified model gateway, which made it possible to run different models through the same coding workflow.

## Repository Structure

```text
.
├── grok-4-6/
│   ├── src/
│   ├── package.json
│   └── ...
│
├── qwen-3-8-max/
│   ├── src/
│   ├── package.json
│   └── ...
│
├── README.md
├── BENCHMARK.md
└── .gitignore
```

## Live Demos

Live Vercel deployments will be added here.

Grok 4.6: https://kage-house-grok-4-6.vercel.app

Qwen 3.8 Max: https://kage-house-qwen-3-8-max.vercel.app

## About This Project

KAGE House explores an increasingly interesting question:

**How far can modern coding models go when they are asked to create complete visual and spatial experiences rather than conventional application interfaces?**

The objective was to test architecture, spatial reasoning, graphics programming, visual taste, frontend engineering, autonomous debugging and long horizon execution inside one task.

Built and benchmarked by Raphael.
