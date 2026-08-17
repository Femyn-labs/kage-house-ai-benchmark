import { VIEWS, NAV_ORDER, ROOMS, PLAN_ZONES, SITE } from '../world/layout.js'

export function mountUI(root, exp) {
  root.innerHTML = `
    <header class="brand">
      <div class="brand-mark">KAGE</div>
      <div class="brand-sub">House · Karuizawa</div>
    </header>

    <div class="top-controls">
      <div class="seg" data-group="mode">
        <button data-mode="orbit" class="on">Orbit</button>
        <button data-mode="walk">Walk</button>
        <button data-mode="dollhouse">Dollhouse</button>
      </div>
      <div class="seg" data-group="tod">
        <button data-tod="day">Day</button>
        <button data-tod="golden" class="on">Golden</button>
        <button data-tod="night">Night</button>
      </div>
      <button class="ghost" id="tour-btn">Cinematic Tour</button>
    </div>

    <aside class="drawer" id="drawer">
      <div class="drawer-head">
        <span>Spaces</span>
        <button class="text" id="plan-toggle">Plan</button>
      </div>
      <nav class="rooms" id="rooms"></nav>
      <div class="plan-wrap hidden" id="plan-wrap">
        <div class="seg compact" data-group="plan-floor">
          <button data-floor="1" class="on">Ground</button>
          <button data-floor="2">First</button>
        </div>
        <svg id="plan" viewBox="0 0 100 80" role="img" aria-label="Floor plan"></svg>
      </div>
    </aside>

    <button class="drawer-fab" id="drawer-fab" aria-label="Spaces">Spaces</button>

    <footer class="hint" id="hint">
      Drag to orbit · Scroll to zoom · Walk: WASD + mouse · Esc releases pointer
    </footer>

    <button class="help-btn" id="help-btn">?</button>
    <div class="help hidden" id="help">
      <h3>Viewing KAGE House</h3>
      <ul>
        <li><b>Orbit</b> — inspect the residence. Drag, scroll, right-drag to pan.</li>
        <li><b>Walk</b> — click the scene, then look with the mouse. WASD to move, Shift to walk faster, Esc to release.</li>
        <li><b>Dollhouse</b> — roofs lift to reveal the plan of both levels.</li>
        <li><b>Tour</b> — a curated sequence of architectural moments.</li>
        <li><b>Plan</b> — select a room to move the camera to a composed view.</li>
      </ul>
      <p class="fine">Neo-Sukiya residence · ~780 m² · two levels · five bedrooms</p>
    </div>
  `

  const roomsEl = root.querySelector('#rooms')
  for (const id of NAV_ORDER) {
    const v = VIEWS[id]
    const b = document.createElement('button')
    b.textContent = v.name
    b.dataset.view = id
    roomsEl.appendChild(b)
  }

  root.querySelector('[data-group="mode"]').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-mode]')
    if (!btn) return
    setOn(btn)
    exp.setMode(btn.dataset.mode)
    root.querySelector('#tour-btn').classList.remove('on')
    updateHint(root, btn.dataset.mode)
  })

  root.querySelector('[data-group="tod"]').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-tod]')
    if (!btn) return
    setOn(btn)
    exp.setTod(btn.dataset.tod)
  })

  const tourBtn = root.querySelector('#tour-btn')
  tourBtn.addEventListener('click', () => {
    if (exp.state.tourPlaying) {
      exp.stopTour()
      tourBtn.classList.remove('on')
      tourBtn.textContent = 'Cinematic Tour'
      const orbitBtn = root.querySelector('[data-mode="orbit"]')
      setOn(orbitBtn)
      updateHint(root, 'orbit')
    } else {
      exp.startTour()
      tourBtn.classList.add('on')
      tourBtn.textContent = 'Stop Tour'
      root.querySelectorAll('[data-group="mode"] button').forEach((b) => b.classList.remove('on'))
      updateHint(root, 'tour')
    }
  })

  roomsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-view]')
    if (!btn) return
    roomsEl.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b === btn))
    if (exp.state.mode === 'tour') {
      exp.stopTour()
      tourBtn.classList.remove('on')
      tourBtn.textContent = 'Cinematic Tour'
    }
    if (exp.state.mode === 'walk') exp.setMode('orbit')
    exp.goTo(btn.dataset.view, 2.1)
    highlightPlan(root, btn.dataset.view)
  })

  const planWrap = root.querySelector('#plan-wrap')
  root.querySelector('#plan-toggle').addEventListener('click', () => {
    planWrap.classList.toggle('hidden')
    drawPlan(root, 1, (id) => selectRoom(root, exp, id))
  })

  root.querySelector('[data-group="plan-floor"]').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-floor]')
    if (!btn) return
    setOn(btn)
    drawPlan(root, Number(btn.dataset.floor), (id) => selectRoom(root, exp, id))
  })

  const drawer = root.querySelector('#drawer')
  root.querySelector('#drawer-fab').addEventListener('click', () => {
    drawer.classList.toggle('open')
  })

  root.querySelector('#help-btn').addEventListener('click', () => {
    root.querySelector('#help').classList.toggle('hidden')
  })

  drawPlan(root, 1, (id) => selectRoom(root, exp, id))
}

function selectRoom(root, exp, viewId) {
  const btn = root.querySelector(`[data-view="${viewId}"]`)
  if (btn) btn.click()
  else {
    exp.goTo(viewId, 2.1)
    highlightPlan(root, viewId)
  }
}

function setOn(btn) {
  btn.parentElement.querySelectorAll('button').forEach((b) => b.classList.remove('on'))
  btn.classList.add('on')
}

function updateHint(root, mode) {
  const hint = root.querySelector('#hint')
  if (mode === 'walk') hint.textContent = 'Click canvas to look · WASD move · Shift faster · Esc release'
  else if (mode === 'dollhouse') hint.textContent = 'Roofs hidden · orbit to read the plan of both levels'
  else if (mode === 'tour') hint.textContent = 'Cinematic tour · press Stop Tour or Esc'
  else hint.textContent = 'Drag to orbit · Scroll to zoom · Walk: WASD + mouse · Esc releases pointer'
}

function drawPlan(root, floor, onSelect) {
  const svg = root.querySelector('#plan')
  const zones = PLAN_ZONES[floor]
  const pad = 6
  // site mapped into viewBox 0 0 100 80
  const sx = SITE.x
  const sz = SITE.z
  const sw = SITE.w
  const sd = SITE.d
  const mapX = (x) => ((x - sx) / sw) * (100 - pad * 2) + pad
  const mapZ = (z) => ((z - sz) / sd) * (80 - pad * 2) + pad
  const mapW = (w) => (w / sw) * (100 - pad * 2)
  const mapD = (d) => (d / sd) * (80 - pad * 2)

  let html = `<rect class="plan-site" x="${pad}" y="${pad}" width="${100 - pad * 2}" height="${80 - pad * 2}" />`
  for (const z of zones) {
    const r = ROOMS[z.room]
    if (!r) continue
    const x = mapX(r.x)
    const y = mapZ(r.z)
    const w = mapW(r.w)
    const d = mapD(r.d)
    const outdoor = r.outdoor ? ' outdoor' : ''
    html += `<g class="zone${outdoor}" data-view="${planViewFor(z.room)}">
      <rect x="${x}" y="${y}" width="${w}" height="${d}" />
      <text x="${x + w / 2}" y="${y + d / 2}" >${z.label}</text>
    </g>`
  }
  svg.innerHTML = html
  svg.querySelectorAll('.zone').forEach((el) => {
    el.addEventListener('click', () => onSelect(el.dataset.view))
  })
}

function planViewFor(roomId) {
  const map = {
    washitsu: 'tea',
    guestBath: 'guest',
    pantry: 'kitchen',
    powder: 'kitchen',
    westHall: 'genkan',
    gallery: 'gallery',
    dressing: 'master',
    terrace: 'terrace',
    bed2bath: 'bed2',
    bed3bath: 'bed3',
    bed4bath: 'bed4',
    stairHall: 'stair',
  }
  return map[roomId] || roomId
}

function highlightPlan(root, viewId) {
  root.querySelectorAll('#plan .zone').forEach((el) => {
    el.classList.toggle('active', el.dataset.view === viewId)
  })
}
