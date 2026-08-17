# Benchmark Methodology

## Objective

KAGE House was created to compare the ability of coding models to transform a detailed architectural specification into a complete interactive Three.js environment.

The benchmark focuses on several capabilities simultaneously:

1. Spatial reasoning
2. Architectural coherence
3. Visual composition
4. Interior design
5. Procedural 3D generation
6. Graphics programming
7. Frontend engineering
8. Interaction design
9. Autonomous debugging
10. Long horizon execution

## Environment

Both model runs used the same general development environment:

* Visual Studio Code
* Kimi Code
* AIsa model gateway
* Vite
* Vanilla JavaScript
* Three.js
* The same local development machine

## Models

The repository contains implementations generated using:

### Grok 4.6

Model access was routed through AIsa.

### Qwen 3.8 Max

Model access was routed through AIsa.

## Architectural Brief

Both models were asked to construct a luxury contemporary Japanese residence inspired by Neo Sukiya architectural principles.

The project required approximately five bedrooms across two levels, complete interiors, Japanese inspired landscaping, a courtyard, pool, outdoor lounge, multiple lighting environments and interactive navigation systems.

## Asset Constraint

The benchmark prohibited external visual assets.

The models were expected to generate architecture, furniture, landscaping and surface treatments procedurally.

Allowed technologies included Three.js geometry, browser canvas textures, mathematical patterns, procedural materials and custom shaders.

## Interaction Requirements

The intended experience included:

1. Orbit navigation
2. First person exploration
3. Dollhouse visualization
4. Room navigation
5. Interactive floor plans
6. Day lighting
7. Golden hour lighting
8. Night lighting
9. Cinematic camera tour

## Execution Process

Each model worked inside an isolated project directory.

The competing model implementation was unavailable to the other model.

The general process consisted of:

1. Initial autonomous implementation
2. Build validation
3. Runtime browser validation
4. Focused QA and repair
5. Final browser inspection
6. Screen recording

Runtime repair was permitted when the generated application failed to produce a usable browser experience.

## Evaluation

The finished projects were evaluated primarily through the actual browser experience.

Relevant considerations included:

* Opening visual composition
* Architectural coherence
* Spatial layout
* Interior completeness
* Material quality
* Lighting quality
* Japanese architectural character
* Landscape design
* Navigation
* Floor plan implementation
* Dollhouse implementation
* Runtime stability
* Overall visual impression

## Important Context

This project is an exploratory model comparison.

It should not be interpreted as a standardized scientific benchmark or a universal ranking of the models involved.

Model behavior can vary between runs, prompts, inference settings, harness versions and provider configurations.

The repository documents the specific outputs produced during this experiment.
