// Lógica principal do OC Maker: estado, undo, roda de cores canvas, RGB/CMYK/Hex,
// zoom, ângulos, poses, galeria persistida em localStorage e download PNG/SVG.

const STORAGE_KEY = 'oc_maker_gallery_v2';

const state = {
  activeCat: 'faceShape',
  phase: 1,
  angle: 'front',
  zoom: 1,
  pose: 'idle',
  mobileColorOpen: false,
  parts: { ...DEFAULT_PARTS },
  colors: { ...DEFAULT_COLORS }
};

let history = [];
let galleryItems = loadGallery();
let wheelHue = 220;
let wheelSat = 0.05;
let wheelVal = 0.96;
let isDraggingWheel = false;

function loadGallery() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    // fallback silencioso
  }
  return STARTER_GALLERY.map(item => ({ ...item, parts: { ...item.parts }, colors: { ...item.colors }, liked: false }));
}

function saveGallery() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(galleryItems));
  } catch (e) {
    // ignora erro de quota
  }
}

function pushHistory() {
  history.push(JSON.stringify({ parts: state.parts, colors: state.colors, pose: state.pose }));
  if (history.length > 25) history.shift();
}

function undo() {
  if (history.length === 0) {
    showToast('Nada para desfazer ainda');
    return;
  }
  const prev = JSON.parse(history.pop());
  state.parts = prev.parts;
  state.colors = prev.colors;
  state.pose = prev.pose || 'idle';
  renderAll();
  showToast('Alteração desfeita');
}

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => el.classList.add('hidden'), 2100);
}

// --- Renderização de Categorias e Opções ---
function renderCategoryNavs() {
  const rail = document.getElementById('desktop-cat-rail');
  const strip = document.getElementById('mobile-cat-strip');
  rail.innerHTML = '';
  strip.innerHTML = '';

  CATEGORIES.forEach(cat => {
    const isActive = state.activeCat === cat.id;
    const dotColor = state.colors[cat.id];

    // Desktop rail button
    const rBtn = document.createElement('button');
    rBtn.type = 'button';
    rBtn.className = `rail-cat-btn ${isActive ? 'active' : ''}`;
    rBtn.innerHTML = `
      <span class="rail-left"><span>${cat.icon}</span><span>${cat.name}</span></span>
      <span class="color-dot" style="background:${dotColor}"></span>
    `;
    rBtn.onclick = () => selectCategory(cat.id);
    rail.appendChild(rBtn);

    // Mobile chip
    const mBtn = document.createElement('button');
    mBtn.type = 'button';
    mBtn.className = `cat-chip ${isActive ? 'active' : ''}`;
    mBtn.innerHTML = `<span>${cat.icon}</span><span>${cat.name}</span>`;
    mBtn.onclick = () => selectCategory(cat.id);
    strip.appendChild(mBtn);
  });

  document.getElementById('mobile-color-dot').style.background = state.colors[state.activeCat];
}

function selectCategory(catId) {
  state.activeCat = catId;
  renderCategoryNavs();
  renderOptions();
  syncColorStudioFromState();
}

function renderOptions() {
  const cat = CATEGORIES.find(c => c.id === state.activeCat);
  document.getElementById('active-cat-title').textContent = `${cat.icon} ${cat.name}`;
  document.getElementById('btn-sync-skin').classList.toggle('hidden', cat.id !== 'faceShape');

  const grid = document.getElementById('options-grid');
  grid.innerHTML = '';

  cat.options.forEach(opt => {
    const isActive = state.parts[cat.id] === opt.id;
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `opt-card ${isActive ? 'active' : ''}`;
    card.innerHTML = `
      <div class="opt-thumb"><svg viewBox="0 0 44 44">${opt.thumb}</svg></div>
      <span class="opt-name">${opt.name}</span>
      ${opt.tip ? `<span class="opt-badge">${opt.tip}</span>` : ''}
    `;
    card.onclick = () => {
      pushHistory();
      state.parts[cat.id] = opt.id;
      renderOptions();
      updateStage();
    };
    grid.appendChild(card);
  });
}

// --- Conversões de Cor (HSV <-> RGB <-> Hex <-> CMYK) ---
function hsvToRgb(h, s, v) {
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;
  let r1 = 0, g1 = 0, b1 = 0;
  if (h < 60) [r1, g1, b1] = [c, x, 0];
  else if (h < 120) [r1, g1, b1] = [x, c, 0];
  else if (h < 180) [r1, g1, b1] = [0, c, x];
  else if (h < 240) [r1, g1, b1] = [0, x, c];
  else if (h < 300) [r1, g1, b1] = [x, 0, c];
  else [r1, g1, b1] = [c, 0, x];
  return {
    r: Math.round((r1 + m) * 255),
    g: Math.round((g1 + m) * 255),
    b: Math.round((b1 + m) * 255)
  };
}

function rgbToHsv(r, g, b) {
  const r1 = r / 255, g1 = g / 255, b1 = b / 255;
  const max = Math.max(r1, g1, b1);
  const min = Math.min(r1, g1, b1);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === r1) h = 60 * (((g1 - b1) / d) % 6);
    else if (max === g1) h = 60 * ((b1 - r1) / d + 2);
    else h = 60 * ((r1 - g1) / d + 4);
  }
  if (h < 0) h += 360;
  const s = max === 0 ? 0 : d / max;
  return { h, s, v: max };
}

function rgbToHex(r, g, b) {
  return '#' + [r, g, b].map(n => Math.max(0, Math.min(255, n)).toString(16).padStart(2, '0')).join('');
}

// --- Roda de Cores Canvas ---
function drawColorWheel() {
  const canvas = document.getElementById('color-wheel-canvas');
  const ctx = canvas.getContext('2d');
  const size = canvas.width;
  const radius = size / 2;
  const img = ctx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = x - radius;
      const dy = y - radius;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const idx = (y * size + x) * 4;
      if (dist <= radius) {
        let angle = (Math.atan2(dy, dx) * 180) / Math.PI;
        if (angle < 0) angle += 360;
        const sat = dist / radius;
        const { r, g, b } = hsvToRgb(angle, sat, wheelVal);
        img.data[idx] = r;
        img.data[idx + 1] = g;
        img.data[idx + 2] = b;
        img.data[idx + 3] = 255;
      } else {
        img.data[idx + 3] = 0;
      }
    }
  }
  ctx.putImageData(img, 0, 0);
}

function positionWheelCursor() {
  const canvas = document.getElementById('color-wheel-canvas');
  const radius = canvas.width / 2;
  const rad = (wheelHue * Math.PI) / 180;
  const x = radius + Math.cos(rad) * wheelSat * radius;
  const y = radius + Math.sin(rad) * wheelSat * radius;
  const cursor = document.getElementById('wheel-cursor');
  cursor.style.left = `${x}px`;
  cursor.style.top = `${y}px`;
}

function pickWheelPoint(clientX, clientY, saveHist = false) {
  const canvas = document.getElementById('color-wheel-canvas');
  const rect = canvas.getBoundingClientRect();
  const radius = rect.width / 2;
  const dx = clientX - (rect.left + radius);
  const dy = clientY - (rect.top + radius);
  const dist = Math.min(radius, Math.sqrt(dx * dx + dy * dy));
  let angle = (Math.atan2(dy, dx) * 180) / Math.PI;
  if (angle < 0) angle += 360;
  wheelHue = angle;
  wheelSat = dist / radius;
  const { r, g, b } = hsvToRgb(wheelHue, wheelSat, wheelVal);
  applyHexColor(rgbToHex(r, g, b), saveHist, false);
  positionWheelCursor();
}

function applyHexColor(hex, saveHist = true, updateHsv = true) {
  if (!/^#[0-9A-Fa-f]{6}$/.test(hex)) return;
  if (saveHist) pushHistory();
  const clean = hex.toLowerCase();
  state.colors[state.activeCat] = clean;

  if (updateHsv) {
    const { r, g, b } = hexToRgb(clean);
    const hsv = rgbToHsv(r, g, b);
    wheelHue = hsv.h;
    wheelSat = hsv.s;
    wheelVal = Math.max(0.15, hsv.v);
    document.getElementById('wheel-brightness').value = Math.round(wheelVal * 100);
    drawColorWheel();
    positionWheelCursor();
  }

  syncCodeInputs(clean);
  renderCategoryNavs();
  renderSwatches();
  updateStage();
}

function syncCodeInputs(hex) {
  const upper = hex.toUpperCase();
  document.getElementById('active-color-pill').textContent = upper;
  document.getElementById('wheel-hex-text').textContent = upper;
  document.getElementById('wheel-swatch-preview').style.background = hex;
  document.getElementById('input-hex').value = upper;

  const { r, g, b } = hexToRgb(hex);
  document.getElementById('in-r').value = r;
  document.getElementById('in-g').value = g;
  document.getElementById('in-b').value = b;

  const r1 = r / 255, g1 = g / 255, b1 = b / 255;
  const k = 1 - Math.max(r1, g1, b1);
  const c = k === 1 ? 0 : Math.round(((1 - r1 - k) / (1 - k)) * 100);
  const m = k === 1 ? 0 : Math.round(((1 - g1 - k) / (1 - k)) * 100);
  const y = k === 1 ? 0 : Math.round(((1 - b1 - k) / (1 - k)) * 100);
  document.getElementById('in-c').value = c;
  document.getElementById('in-m').value = m;
  document.getElementById('in-y').value = y;
  document.getElementById('in-k').value = Math.round(k * 100);
}

function syncColorStudioFromState() {
  const hex = state.colors[state.activeCat];
  const { r, g, b } = hexToRgb(hex);
  const hsv = rgbToHsv(r, g, b);
  wheelHue = hsv.h;
  wheelSat = hsv.s;
  wheelVal = Math.max(0.15, hsv.v);
  document.getElementById('wheel-brightness').value = Math.round(wheelVal * 100);
  drawColorWheel();
  positionWheelCursor();
  syncCodeInputs(hex);
  renderSwatches();
}

function renderSwatches() {
  const grid = document.getElementById('swatches-grid');
  grid.innerHTML = '';
  const current = state.colors[state.activeCat].toLowerCase();
  SWATCHES.forEach(hex => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `swatch-btn ${current === hex.toLowerCase() ? 'active' : ''}`;
    btn.style.background = hex;
    btn.title = hex.toUpperCase();
    btn.onclick = () => applyHexColor(hex, true, true);
    grid.appendChild(btn);
  });
}

// --- Palco, Zoom e Ângulos ---
function updateStage() {
  const svg = document.getElementById('character-svg');
  renderCharacterSVG(svg, state, 'main');
  svg.style.transform = `scale(${state.zoom})`;

  const tip = SHAPE_TIPS[state.activeCat]?.[state.parts[state.activeCat]]
    || SHAPE_TIPS.faceShape[state.parts.faceShape];
  document.getElementById('shape-tip-text').textContent = tip;

  const hint = document.getElementById('designer-hint');
  if (hint) {
    hint.textContent = `${tip} • Dica: misture formas para criar contraste!`;
  }
}

function setAngle(angle) {
  state.angle = angle;
  document.querySelectorAll('.angle-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.angle === angle);
  });
  updateStage();
}

function setZoom(val) {
  state.zoom = Math.max(0.7, Math.min(1.9, Number(val)));
  document.getElementById('zoom-slider').value = state.zoom;
  document.getElementById('character-svg').style.transform = `scale(${state.zoom})`;
}

// --- Fases (1: Criador, 2: Poses) ---
function setPhase(phase) {
  state.phase = phase;
  const isP2 = phase === 2;
  document.getElementById('phase1-actions').classList.toggle('hidden', isP2);
  document.getElementById('phase2-actions').classList.toggle('hidden', !isP2);
  document.getElementById('phase1-panel').classList.toggle('hidden', isP2);
  document.getElementById('phase2-panel').classList.toggle('hidden', !isP2);
  document.getElementById('desktop-cat-rail').classList.toggle('hidden', isP2);

  if (isP2) {
    setZoom(1);
    setAngle('front');
    renderPoses();
  }
}

function renderPoses() {
  const grid = document.getElementById('poses-grid');
  grid.innerHTML = '';
  POSES.forEach(p => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `pose-card ${state.pose === p.id ? 'active' : ''}`;
    card.innerHTML = `
      <span class="pose-emoji">${p.icon}</span>
      <div>
        <span class="pose-title">${p.name}</span>
        <span class="pose-desc">${p.desc}</span>
      </div>
    `;
    card.onclick = () => {
      pushHistory();
      state.pose = p.id;
      renderPoses();
      updateStage();
    };
    grid.appendChild(card);
  });
}

// --- Galeria de OCs ---
function renderGallery() {
  const grid = document.getElementById('gallery-grid');
  const sort = document.getElementById('gallery-sort').value;
  const items = [...galleryItems];
  if (sort === 'likes') items.sort((a, b) => b.likes - a.likes);

  grid.innerHTML = '';
  items.forEach((item, idx) => {
    const card = document.createElement('div');
    card.className = 'gallery-card';

    const thumb = document.createElement('div');
    thumb.className = 'gallery-thumb';
    thumb.title = 'Clique para carregar este personagem';
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 320 440');
    renderCharacterSVG(svg, { ...item, angle: 'front' }, `gal-${idx}`);
    thumb.appendChild(svg);
    thumb.onclick = () => {
      pushHistory();
      state.parts = { ...DEFAULT_PARTS, ...item.parts };
      state.colors = { ...DEFAULT_COLORS, ...item.colors };
      state.pose = item.pose || 'idle';
      renderAll();
      document.getElementById('gallery-drawer').classList.remove('open');
      showToast(`"${item.name}" carregado para editar!`);
    };

    const meta = document.createElement('div');
    meta.className = 'gallery-meta';
    meta.innerHTML = `<span class="gallery-name">${item.name}</span>`;

    const likeBtn = document.createElement('button');
    likeBtn.type = 'button';
    likeBtn.className = `like-btn ${item.liked ? 'liked' : ''}`;
    likeBtn.innerHTML = `<span>${item.liked ? '♥' : '♡'}</span><span>${item.likes}</span>`;
    likeBtn.onclick = () => {
      item.liked = !item.liked;
      item.likes += item.liked ? 1 : -1;
      saveGallery();
      renderGallery();
    };

    meta.appendChild(likeBtn);
    card.appendChild(thumb);
    card.appendChild(meta);
    grid.appendChild(card);
  });
}

function postToGallery() {
  const nextNum = galleryItems.length + 1;
  const newOc = {
    id: `oc-${Date.now()}`,
    name: `Minha OC #${nextNum}`,
    likes: 1,
    liked: true,
    pose: state.pose,
    parts: { ...state.parts },
    colors: { ...state.colors }
  };
  galleryItems.unshift(newOc);
  saveGallery();
  renderGallery();
  showToast('Personagem postado na Galeria!');
}

// --- Aleatório e Download ---
function randomizeCharacter() {
  pushHistory();
  CATEGORIES.forEach(cat => {
    const opt = cat.options[Math.floor(Math.random() * cat.options.length)];
    state.parts[cat.id] = opt.id;
    state.colors[cat.id] = SWATCHES[Math.floor(Math.random() * SWATCHES.length)];
  });
  // Mantém cabeça e corpo combinando na maioria das vezes para ficar harmônico
  if (Math.random() > 0.3) {
    state.colors.faceShape = state.colors.bodyShape;
  }
  renderAll();
  showToast('Novo personagem aleatório criado!');
}

function downloadSVG() {
  const svgEl = document.getElementById('character-svg');
  const serializer = new XMLSerializer();
  const source = serializer.serializeToString(svgEl);
  const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
  triggerDownload(URL.createObjectURL(blob), `oc-${state.pose}.svg`);
}

function downloadPNG() {
  const svgEl = document.getElementById('character-svg');
  const serializer = new XMLSerializer();
  const source = serializer.serializeToString(svgEl);
  const svgBlob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);
  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1408;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(512, 590, 40, 512, 620, 720);
    grad.addColorStop(0, '#161624');
    grad.addColorStop(1, '#040406');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);
    canvas.toBlob(pngBlob => {
      if (pngBlob) triggerDownload(URL.createObjectURL(pngBlob), `oc-${state.pose}.png`);
    }, 'image/png');
  };
  img.src = url;
}

function triggerDownload(url, filename) {
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// --- Eventos ---
function bindEvents() {
  document.getElementById('btn-random').onclick = randomizeCharacter;
  document.getElementById('btn-undo').onclick = undo;
  document.getElementById('btn-to-poses').onclick = () => setPhase(2);
  document.getElementById('btn-back-edit').onclick = () => setPhase(1);
  document.getElementById('btn-download-svg').onclick = downloadSVG;
  document.getElementById('btn-download-png').onclick = downloadPNG;
  document.getElementById('btn-post-gallery').onclick = postToGallery;
  document.getElementById('btn-post-desktop').onclick = postToGallery;

  document.getElementById('btn-open-gallery').onclick = () => {
    document.getElementById('gallery-drawer').classList.add('open');
  };
  document.getElementById('btn-close-gallery').onclick = () => {
    document.getElementById('gallery-drawer').classList.remove('open');
  };
  document.getElementById('gallery-sort').onchange = renderGallery;

  document.getElementById('btn-sync-skin').onclick = () => {
    applyHexColor(state.colors.bodyShape, true, true);
    showToast('Cor do rosto igualada ao corpo');
  };

  // Toggle mobile opções <-> cores
  document.getElementById('btn-mobile-color-toggle').onclick = () => {
    state.mobileColorOpen = !state.mobileColorOpen;
    document.getElementById('phase1-panel').classList.toggle('mobile-show-colors', state.mobileColorOpen);
    document.getElementById('btn-mobile-color-toggle').classList.toggle('active', state.mobileColorOpen);
    if (state.mobileColorOpen) {
      drawColorWheel();
      positionWheelCursor();
    }
  };

  // Abas do seletor de cores
  document.querySelectorAll('.color-tab').forEach(tab => {
    tab.onclick = () => {
      document.querySelectorAll('.color-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      document.querySelectorAll('.color-mode-panel').forEach(p => p.classList.remove('active'));
      document.getElementById(`cmode-${tab.dataset.cmode}`).classList.add('active');
    };
  });

  // Roda de cores pointer events (mouse e toque)
  const wheelCanvas = document.getElementById('color-wheel-canvas');
  wheelCanvas.addEventListener('pointerdown', e => {
    isDraggingWheel = true;
    wheelCanvas.setPointerCapture(e.pointerId);
    pushHistory();
    pickWheelPoint(e.clientX, e.clientY, false);
  });
  wheelCanvas.addEventListener('pointermove', e => {
    if (isDraggingWheel) pickWheelPoint(e.clientX, e.clientY, false);
  });
  wheelCanvas.addEventListener('pointerup', () => { isDraggingWheel = false; });
  wheelCanvas.addEventListener('pointercancel', () => { isDraggingWheel = false; });

  document.getElementById('wheel-brightness').addEventListener('input', e => {
    wheelVal = Number(e.target.value) / 100;
    drawColorWheel();
    const { r, g, b } = hsvToRgb(wheelHue, wheelSat, wheelVal);
    applyHexColor(rgbToHex(r, g, b), false, false);
  });

  // Inputs Hex / RGB / CMYK
  document.getElementById('input-hex').addEventListener('change', e => {
    let val = e.target.value.trim();
    if (!val.startsWith('#')) val = '#' + val;
    applyHexColor(val, true, true);
  });

  ['in-r', 'in-g', 'in-b'].forEach(id => {
    document.getElementById(id).addEventListener('change', () => {
      const r = clampInt(document.getElementById('in-r').value, 0, 255);
      const g = clampInt(document.getElementById('in-g').value, 0, 255);
      const b = clampInt(document.getElementById('in-b').value, 0, 255);
      applyHexColor(rgbToHex(r, g, b), true, true);
    });
  });

  ['in-c', 'in-m', 'in-y', 'in-k'].forEach(id => {
    document.getElementById(id).addEventListener('change', () => {
      const c = clampInt(document.getElementById('in-c').value, 0, 100) / 100;
      const m = clampInt(document.getElementById('in-m').value, 0, 100) / 100;
      const y = clampInt(document.getElementById('in-y').value, 0, 100) / 100;
      const k = clampInt(document.getElementById('in-k').value, 0, 100) / 100;
      const r = Math.round(255 * (1 - c) * (1 - k));
      const g = Math.round(255 * (1 - m) * (1 - k));
      const b = Math.round(255 * (1 - y) * (1 - k));
      applyHexColor(rgbToHex(r, g, b), true, true);
    });
  });

  // Ângulos e Zoom
  document.querySelectorAll('.angle-btn').forEach(btn => {
    btn.onclick = () => setAngle(btn.dataset.angle);
  });
  document.getElementById('btn-reset-view').onclick = () => {
    setAngle('front');
    setZoom(1);
  };
  document.getElementById('zoom-slider').addEventListener('input', e => setZoom(e.target.value));
  document.getElementById('btn-zoom-out').onclick = () => setZoom(state.zoom - 0.15);
  document.getElementById('btn-zoom-in').onclick = () => setZoom(state.zoom + 0.15);
}

function clampInt(val, min, max) {
  const n = parseInt(val, 10);
  if (Number.isNaN(n)) return min;
  return Math.max(min, Math.min(max, n));
}

function renderAll() {
  renderCategoryNavs();
  renderOptions();
  syncColorStudioFromState();
  updateStage();
  renderGallery();
}

bindEvents();
renderAll();
