import { ROOMS } from '../arch/layout.js';
import { setMode, flyTo, startTour, stopTour, sys, tryLockWalk } from '../sys/cam.js';
import { setMode as setTimeMode } from '../light/lights.js';
import { world } from '../core/boot.js';

export function initUI() {
  buildRoomList();
  buildPlans();
  bindControls();
  bindDrawers();
  bindKeys();
}

// ————— room index —————
function buildRoomList() {
  const list = document.getElementById('rooms-list');
  const groups = [];
  for (const r of ROOMS) {
    if (!groups.includes(r.group)) groups.push(r.group);
  }
  let html = '';
  for (const gname of groups) {
    html += `<li class="room-group">${gname}</li>`;
    for (const r of ROOMS.filter((r) => r.group === gname)) {
      html += `<li><button data-room="${r.id}">
        <span class="room-name">${r.name}</span><span class="room-jp">${r.jp}</span>
      </button></li>`;
    }
  }
  list.innerHTML = html;
  list.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-room]');
    if (btn) goToRoom(btn.dataset.room);
  });
}

export function goToRoom(id) {
  const r = ROOMS.find((x) => x.id === id);
  if (!r) return;
  if (sys.tour) stopTour();
  if (sys.mode !== 'orbit') setMode('orbit');
  flyTo(r.view.p, r.view.t, 1.9);
  // highlight
  document.querySelectorAll('#rooms-list button').forEach((b) =>
    b.classList.toggle('active', b.dataset.room === id));
  document.querySelectorAll('.plan-room').forEach((b) =>
    b.classList.toggle('active', b.dataset.room === id));
  document.dispatchEvent(new CustomEvent('roomchange', { detail: { id } }));
}

// ————— floor plans —————
const PLAN_EXTENT = {
  0: [-17.5, -14.5, 35, 36.5],
  1: [-10, -6.2, 20.8, 21.6],
};
const PLAN_DECOR = {
  0: [
    { cls: 'plan-water', r: [-14.5, 13.3, -3.5, 17.1] },           // pool
    { cls: 'plan-water', r: [13.65, 13.65, 17.15, 17.15] },       // basin
    { cls: 'plan-court', r: [-16.2, 6.7, -2.2, 12.7] },           // terrace
  ],
  1: [
    { cls: 'plan-court', r: [6.1, 6.8, 9.1, 11.4] },              // stair void
  ],
};
const PLAN_WALLS = {
  0: [
    // stair treads
    ...Array.from({ length: 8 }, (_, i) => ({ a: [6.35, 10.7 - i * 0.38], b: [7.5, 10.7 - i * 0.38] })),
    ...Array.from({ length: 8 }, (_, i) => ({ a: [7.7, 8.2 + i * 0.38], b: [8.85, 8.2 + i * 0.38] })),
  ],
  1: [
    ...Array.from({ length: 8 }, (_, i) => ({ a: [6.35, 10.7 - i * 0.38], b: [7.5, 10.7 - i * 0.38] })),
    ...Array.from({ length: 8 }, (_, i) => ({ a: [7.7, 8.2 + i * 0.38], b: [8.85, 8.2 + i * 0.38] })),
  ],
};

function buildPlans() {
  const stage = document.getElementById('plan-stage');
  stage.innerHTML = '';
  for (const floor of [0, 1]) {
    const [x0, z0, w, h] = PLAN_EXTENT[floor];
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', `${x0} ${z0} ${w} ${h}`);
    svg.dataset.floor = floor;
    svg.style.display = floor === 0 ? 'block' : 'none';

    // site boundary for ground floor
    if (floor === 0) {
      const b = document.createElementNS(svgNS, 'rect');
      b.setAttribute('x', -25.7); b.setAttribute('y', -20.7);
      b.setAttribute('width', 51.4); b.setAttribute('height', 41.4);
      b.setAttribute('class', 'plan-wall-decor');
      svg.appendChild(b);
    }
    for (const d of PLAN_DECOR[floor] || []) {
      const r = document.createElementNS(svgNS, 'rect');
      const [x1, z1, x2, z2] = d.r;
      r.setAttribute('x', x1); r.setAttribute('y', z1);
      r.setAttribute('width', x2 - x1); r.setAttribute('height', z2 - z1);
      r.setAttribute('class', d.cls);
      svg.appendChild(r);
    }
    for (const room of ROOMS.filter((r) => r.floor === floor)) {
      const [x1, z1, x2, z2] = room.rect;
      const g = document.createElementNS(svgNS, 'g');
      const rect = document.createElementNS(svgNS, 'rect');
      rect.setAttribute('x', x1); rect.setAttribute('y', z1);
      rect.setAttribute('width', x2 - x1); rect.setAttribute('height', z2 - z1);
      rect.setAttribute('class', `plan-room${room.court ? ' plan-court' : ''}${room.water ? ' plan-water' : ''}`);
      rect.dataset.room = room.id;
      g.appendChild(rect);
      const label = document.createElementNS(svgNS, 'text');
      label.setAttribute('x', (x1 + x2) / 2);
      label.setAttribute('y', (z1 + z2) / 2);
      label.setAttribute('text-anchor', 'middle');
      label.setAttribute('class', 'plan-label');
      label.textContent = room.name;
      g.appendChild(label);
      const jp = document.createElementNS(svgNS, 'text');
      jp.setAttribute('x', (x1 + x2) / 2);
      jp.setAttribute('y', (z1 + z2) / 2 + 1.15);
      jp.setAttribute('text-anchor', 'middle');
      jp.setAttribute('class', 'plan-label-jp');
      jp.textContent = room.jp;
      g.appendChild(jp);
      svg.appendChild(g);
    }
    for (const ln of PLAN_WALLS[floor] || []) {
      const line = document.createElementNS(svgNS, 'line');
      line.setAttribute('x1', ln.a[0]); line.setAttribute('y1', ln.a[1]);
      line.setAttribute('x2', ln.b[0]); line.setAttribute('y2', ln.b[1]);
      line.setAttribute('class', 'plan-wall-decor');
      svg.appendChild(line);
    }
    svg.addEventListener('click', (e) => {
      const t = e.target.closest('[data-room]');
      if (t) goToRoom(t.dataset.room);
    });
    stage.appendChild(svg);
  }

  document.getElementById('plan-seg').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-floor]');
    if (!btn) return;
    document.querySelectorAll('#plan-seg .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
    const fl = Number(btn.dataset.floor);
    document.querySelectorAll('#plan-stage svg').forEach((s) => {
      s.style.display = Number(s.dataset.floor) === fl ? 'block' : 'none';
    });
  });
}

// ————— control bar —————
function bindControls() {
  document.getElementById('mode-seg').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-mode]');
    if (!btn) return;
    setMode(btn.dataset.mode);
  });
  document.getElementById('time-seg').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-time]');
    if (!btn) return;
    setTimeMode(btn.dataset.time);
    syncTimeSeg(btn.dataset.time);
  });
  document.getElementById('tour-btn').addEventListener('click', () => {
    if (sys.tour) stopTour(); else startTour();
  });

  document.addEventListener('modechange', (e) => {
    document.querySelectorAll('#mode-seg .seg-btn').forEach((b) =>
      b.classList.toggle('active', b.dataset.mode === e.detail.mode));
  });
  document.addEventListener('tourchange', (e) => {
    const btn = document.getElementById('tour-btn');
    btn.classList.toggle('running', e.detail.running);
    document.getElementById('tour-btn-label').textContent =
      e.detail.running ? 'Stop Tour' : 'Cinematic Tour';
    btn.querySelector('.ico').textContent = e.detail.running ? '▪' : '▸';
  });

  // walk-mode pointer lock on canvas click
  world.renderer.domElement.addEventListener('click', () => {
    if (sys.mode === 'walk') tryLockWalk();
    if (sys.tour) stopTour();
  });
}

// ————— drawers —————
function bindDrawers() {
  const roomsToggle = document.getElementById('rooms-toggle');
  const roomsPanel = document.getElementById('rooms-panel');
  roomsToggle.addEventListener('click', () => {
    const open = roomsPanel.classList.toggle('open');
    roomsToggle.setAttribute('aria-expanded', open);
    roomsToggle.classList.toggle('shifted-right', open);
    if (open) {
      plansPanel.classList.remove('open');
      plansToggle.classList.remove('shifted-left');
      plansToggle.setAttribute('aria-expanded', 'false');
    }
  });
  const plansToggle = document.getElementById('plans-toggle');
  const plansPanel = document.getElementById('plans-panel');
  plansToggle.addEventListener('click', () => {
    const open = plansPanel.classList.toggle('open');
    plansToggle.setAttribute('aria-expanded', open);
    plansToggle.classList.toggle('shifted-left', open);
    if (open) {
      roomsPanel.classList.remove('open');
      roomsToggle.classList.remove('shifted-right');
      roomsToggle.setAttribute('aria-expanded', 'false');
    }
  });

  document.querySelectorAll('[data-close]').forEach((b) => {
    b.addEventListener('click', () => {
      const id = b.dataset.close;
      if (id === 'help') {
        document.getElementById('help-overlay').classList.add('hidden');
        return;
      }
      const p = document.getElementById(id);
      p.classList.remove('open');
      document.getElementById(id === 'rooms-panel' ? 'rooms-toggle' : 'plans-toggle')
        .classList.remove(id === 'rooms-panel' ? 'shifted-right' : 'shifted-left');
    });
  });

  document.getElementById('help-toggle').addEventListener('click', () => {
    document.getElementById('help-overlay').classList.toggle('hidden');
  });
  document.getElementById('help-overlay').addEventListener('click', (e) => {
    if (e.target.id === 'help-overlay') e.target.classList.add('hidden');
  });
}

// ————— keyboard —————
function bindKeys() {
  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT') return;
    switch (e.code) {
      case 'Digit1': setTimeMode('day'); syncTimeSeg('day'); break;
      case 'Digit2': setTimeMode('golden'); syncTimeSeg('golden'); break;
      case 'Digit3': setTimeMode('night'); syncTimeSeg('night'); break;
      case 'KeyO': setMode('orbit'); break;
      case 'KeyF': setMode(sys.mode === 'dollhouse' ? 'orbit' : 'dollhouse'); break;
      case 'KeyT': if (sys.tour) stopTour(); else startTour(); break;
      case 'KeyH': document.getElementById('help-overlay').classList.toggle('hidden'); break;
    }
  });
  // keep time segment in sync when lights mode changes
  document.addEventListener('timechange', (e) => syncTimeSeg(e.detail.mode));
}

function syncTimeSeg(mode) {
  document.querySelectorAll('#time-seg .seg-btn').forEach((b) =>
    b.classList.toggle('active', b.dataset.time === mode));
}
