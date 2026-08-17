import './style.css';
import { boot, world } from './core/boot.js';
import L, * as Lights from './light/lights.js';
import { buildStructure, roofGroup, upperGroup } from './arch/structure.js';
import { buildScreens } from './arch/shoji.js';
import { buildInteriors } from './int/rooms.js';
import { buildLandscape } from './land/garden.js';
import { updateWaters, wireWaterToTod } from './lib/water.js';
import { initCameraSys, updateWalk, updateTour, updateFly, updateDollhouse, sys, setMode, startTour, stopTour, teleport } from './sys/cam.js';
import { initUI, goToRoom } from './ui/ui.js';
import { ROOMS } from './arch/layout.js';

// ————— assemble —————
boot(document.getElementById('scene'));
Lights.initLights(world.scene);
buildStructure(world.scene);
buildScreens();
buildInteriors(world.scene);
buildLandscape(world.scene);
wireWaterToTod(L);
initCameraSys();
initUI();

// initial hero composition
world.camera.position.set(25.5, 6.2, 27.5);
sys.orbit.target.set(-4, 2.6, 1.5);
sys.orbit.update();

// ————— frame loop (started before any debug hooking below) —————
let frameCount = 0;
const timer = world.timer;
world.renderer.setAnimationLoop(() => {
  timer.update();
  const dt = Math.min(timer.getDelta(), 0.05);
  const t = timer.elapsedTime;
  Lights.updateLights(dt);
  updateFly(dt);
  updateTour(dt);
  updateWalk(dt);
  updateDollhouse(dt);
  if (sys.orbit.enabled && !sys.fly) sys.orbit.update();
  updateWaters(t, L.cur.sunDir);
  world.renderer.render(world.scene, world.camera);
  frameCount++;
});

// QA hook (used by automated screenshot tests) — must never block rendering
try {
  window.__kage = {
    goToRoom,
    setTime: Lights.setMode,
    setMode,
    startTour,
    stopTour,
    teleport,
    teleportRoom: (id) => {
      const r = ROOMS.find((x) => x.id === id);
      if (r) teleport(r.view.p, r.view.t);
    },
    frame: () => frameCount,
    sys,
    world,
    roofGroup,
    upperGroup,
    stats: () => ({
      calls: world.renderer.info.render.calls,
      triangles: world.renderer.info.render.triangles,
      programs: world.renderer.info.programs?.length ?? 0,
      textures: world.renderer.info.memory.textures,
      geometries: world.renderer.info.memory.geometries,
    }),
  };
} catch (e) {
  console.warn('KAGE: debug hook unavailable:', e.message);
}
