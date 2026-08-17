# KAGE HOUSE — 影の家

An interactive, fully procedural architectural visualization of a contemporary
Neo-Sukiya residence, built with **Three.js** and vanilla JavaScript (Vite).

Every visible element — architecture, interiors, furniture, landscape, textures,
sky and water — is generated in code. No external models, images, HDRIs or fonts
are loaded.

## Experience

- **~750 m² residence** composed as pavilions around an open **tsuboniwa courtyard**:
  double-height great room, dining pavilion, kitchen, washitsu tea room, genkan,
  guest suite, and an upper L-shaped bar of bedrooms linked by a floating stair
  and a **bridge crossing into the great-room void**. Five bedrooms in total.
- **Exterior living**: infinity-edge reflecting pool, timber deck, sunken fire
  lounge, arrival gate and stepping-stone approach, sculpted pines, maples and
  bamboo.
- **Three lighting states** — Day / Golden Hour / Night — with animated sun,
  sky, fog, exposure, environment reflections and a full interior/landscape
  fixture system.

## Controls

| Input | Action |
| --- | --- |
| Drag / right-drag / wheel | Orbit · pan · zoom |
| `Walk` mode + click | First-person: `W A S D` move, `Shift` run, mouse look, `Esc` release |
| `Dollhouse` mode | Roofs lift off and upper walls fade for a sectional overview |
| `Index` / `Plans` drawers | Select any room — the camera flies to a curated viewpoint |
| `Cinematic Tour` | Automated architectural sequence (stop with `Esc` or click) |
| `1` `2` `3` | Day / Golden Hour / Night |
| `O` · `F` · `T` · `H` | Orbit · Dollhouse · Tour · Help |

## Run

```bash
npm install
npm run dev      # develop
npm run build    # production build
npm run preview  # serve the build
```

## Architecture of the code

```
src/
  core/boot.js        renderer, camera, procedural sky dome, stars, PMREM environment
  lib/
    util.js           seeded noise / math
    textures.js       all CanvasTexture generation (wood, concrete, tatami, stone…)
    materials.js      shared material library
    water.js          lightweight GLSL water (pool, basin, reflecting pond)
  arch/
    layout.js         master plan: coordinates, room metadata, walkable floors
    structure.js      slabs, walls with openings, glazing, stair, bridge, roofs
    shoji.js          shoji screens, kumiko lattice, slat screens
  int/
    furniture.js      procedural furniture + fixture builders
    rooms.js          placement of every interior
  land/
    trees.js          procedural maples, pines, bamboo, rocks
    garden.js         courtyard, pool terrace, arrival sequence, planting
  light/lights.js     time-of-day system + fixture registry
  sys/cam.js          orbit / fly-to / walk / cinematic tour / dollhouse
  ui/ui.js            room index, interactive SVG plans, drawers, shortcuts
```

Automated QA lives in `qa/` (Playwright screenshot + interaction harness).
