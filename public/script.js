// ─────────────────────────────────────────────
//  CCTV MONITORING SYSTEM – Frontend Logic
// ─────────────────────────────────────────────

let allCameras   = [];
let players      = {};   // jsmpeg players keyed by camera id
let currentGate  = 'all';
let gridCols     = 4;

// ── INIT ──────────────────────────────────────
window.addEventListener('DOMContentLoaded', async () => {
  startClock();
  await loadCameras();
  buildSidebar();
  showGate('all');
});

// ── CLOCK ─────────────────────────────────────
function startClock() {
  function update() {
    const now = new Date();
    const pad = n => String(n).padStart(2,'0');
    document.getElementById('clock').textContent =
      `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
    document.getElementById('dateLabel').textContent =
      now.toLocaleDateString('en-PH', { weekday:'short', year:'numeric', month:'short', day:'numeric' });
  }
  update();
  setInterval(update, 1000);
}

// ── LOAD CAMERAS FROM SERVER ──────────────────
async function loadCameras() {
  try {
    const res  = await fetch('/api/cameras');
    allCameras = await res.json();
  } catch (e) {
    console.error('Could not load cameras from server:', e);
    allCameras = [];
  }
}

// ── BUILD SIDEBAR ─────────────────────────────
function buildSidebar() {
  const list = document.getElementById('gateList');
  list.innerHTML = '';

  // All cameras button
  const btnAll = document.createElement('button');
  btnAll.className = 'btn-all';
  btnAll.textContent = '📷  All Cameras';
  btnAll.onclick = () => showGate('all');
  list.appendChild(btnAll);

  // Group cameras by gate
  const gates = {};
  allCameras.forEach(cam => {
    if (!gates[cam.gate]) gates[cam.gate] = [];
    gates[cam.gate].push(cam);
  });

  // Build gate groups
  Object.keys(gates).sort().forEach(gate => {
    const group = document.createElement('div');
    group.className = 'gate-group';

    const header = document.createElement('div');
    header.className = 'gate-header';
    header.innerHTML = `<span>📹 ${gate}</span><span class="gate-arrow">▶</span>`;
    header.onclick = () => {
      const camList = group.querySelector('.gate-cam-list');
      const isOpen  = camList.classList.toggle('open');
      header.classList.toggle('open', isOpen);
      showGate(gate);
    };

    const camList = document.createElement('div');
    camList.className = 'gate-cam-list';

    gates[gate].forEach(cam => {
      const item = document.createElement('div');
      item.className   = 'cam-item';
      item.dataset.id  = cam.id;
      item.innerHTML   = `<span class="cam-dot"></span>${cam.name}`;
      item.onclick     = (e) => {
        e.stopPropagation();
        showGate(gate, cam.id);
      };
      camList.appendChild(item);
    });

    group.appendChild(header);
    group.appendChild(camList);
    list.appendChild(group);
  });
}

// ── SHOW GATE / FILTER ────────────────────────
function showGate(gate, highlightId = null) {
  currentGate = gate;

  // Update sidebar active state
  document.querySelectorAll('.gate-header').forEach(h => h.classList.remove('active'));
  document.querySelectorAll('.cam-item').forEach(i => i.classList.remove('active'));

  if (gate !== 'all') {
    document.querySelectorAll('.gate-header').forEach(h => {
      if (h.textContent.includes(gate)) h.classList.add('active');
    });
  }
  if (highlightId) {
    document.querySelector(`.cam-item[data-id="${highlightId}"]`)?.classList.add('active');
  }

  const filtered = gate === 'all'
    ? allCameras
    : allCameras.filter(c => c.gate === gate);

  document.getElementById('viewTitle').textContent =
    gate === 'all' ? 'All Cameras' : gate;

  renderGrid(filtered, highlightId);
}

// ── SEARCH ────────────────────────────────────
function searchCameras() {
  const q = document.getElementById('searchInput').value.toLowerCase().trim();

  if (!q) {
    showGate(currentGate);
    return;
  }

  const filtered = allCameras.filter(c =>
    c.name.toLowerCase().includes(q) ||
    c.ip.toLowerCase().includes(q)   ||
    c.gate.toLowerCase().includes(q)
  );

  document.getElementById('viewTitle').textContent = `Search: "${q}"`;
  renderGrid(filtered, null);
}

// ── RENDER CAMERA GRID ────────────────────────
function renderGrid(cameras, highlightId) {
  // Stop existing players
  stopAllPlayers();

  const grid = document.getElementById('cameraGrid');
  const noRes = document.getElementById('noResults');
  grid.innerHTML = '';

  if (cameras.length === 0) {
    noRes.style.display = 'block';
    document.getElementById('camCount').textContent = '0 cameras';
    return;
  }

  noRes.style.display = 'none';
  document.getElementById('camCount').textContent = `${cameras.length} camera${cameras.length !== 1 ? 's' : ''}`;

  cameras.forEach(cam => {
    const cell = document.createElement('div');
    cell.className = 'cam-cell';
    if (cam.id === highlightId) cell.style.borderColor = '#00c8ff';

    cell.innerHTML = `
      <div class="cam-cell-bar">
        <span class="cam-cell-name">${cam.name}</span>
        <span class="cam-cell-ip">${cam.ip}</span>
        <span class="cam-cell-live">● LIVE</span>
      </div>
      <div class="cam-video-wrap" id="wrap-${cam.id}">
        <div class="cam-loading" id="loading-${cam.id}">
          <div class="spinner"></div>
          <span>Connecting...</span>
        </div>
        <canvas id="canvas-${cam.id}"></canvas>
      </div>
    `;
    grid.appendChild(cell);

    // Start JSMpeg player for this camera
    startPlayer(cam);
  });
}

// ── START JSMPEG PLAYER ───────────────────────
function startPlayer(cam) {
  const canvas  = document.getElementById(`canvas-${cam.id}`);
  const loading = document.getElementById(`loading-${cam.id}`);
  const wsUrl   = `ws://${location.hostname}:${cam.wsPort}`;

  if (!canvas) return;

  try {
    const player = new JSMpeg.Player(wsUrl, {
      canvas:      canvas,
      autoplay:    true,
      audio:       false,
      loop:        false,
      onSourceEstablished: () => {
        if (loading) loading.style.display = 'none';
      },
      onSourceCompleted: () => {
        if (loading) {
          loading.style.display = 'flex';
          loading.innerHTML     = '<span style="color:#ff4444">Disconnected</span>';
        }
      }
    });
    players[cam.id] = player;
  } catch (e) {
    if (loading) {
      loading.style.display = 'flex';
      loading.innerHTML     = `<span style="color:#ff4444">Stream unavailable</span>`;
    }
  }
}

// ── STOP ALL PLAYERS ──────────────────────────
function stopAllPlayers() {
  Object.values(players).forEach(p => {
    try { p.destroy(); } catch (e) {}
  });
  players = {};
}

// ── RELOAD ALL ────────────────────────────────
function reloadAll() {
  showGate(currentGate);
}

// ── SET GRID COLUMNS ──────────────────────────
function setGrid(cols) {
  gridCols = cols;
  const grid = document.getElementById('cameraGrid');
  grid.className = `camera-grid cols-${cols}`;

  document.querySelectorAll('.btn-grid').forEach(b => b.classList.remove('active'));
  event.target.classList.add('active');
}
