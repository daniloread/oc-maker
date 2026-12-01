// Renderizador SVG 2D Cartoon / Toon conectado (cabeça, pescoço, tronco, braços e pernas unidos)
// Suporta 14 categorias, 4 ângulos (front, left, right, back) e 10 poses iniciais.

function hexToRgb(hex) {
  const clean = (hex || '#f4f4f8').replace('#', '');
  const full = clean.length === 3
    ? clean.split('').map(c => c + c).join('')
    : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255
  };
}

function shadeHex(hex, percent) {
  const { r, g, b } = hexToRgb(hex);
  const t = percent < 0 ? 0 : 255;
  const p = Math.abs(percent) / 100;
  const nr = Math.round((t - r) * p + r);
  const ng = Math.round((t - g) * p + g);
  const nb = Math.round((t - b) * p + b);
  return '#' + [nr, ng, nb].map(v => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('');
}

function getOutlineColor(hex) {
  const { r, g, b } = hexToRgb(hex);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum < 0.16 ? '#475569' : '#14151f';
}

function get2DPoseSpec(pose) {
  const spec = {
    rootTx: 'translate(0,0)',
    headRot: 0,
    frontArmL: false,
    frontArmR: false,
    armL: { d: 'M135,224 Q114,254 122,282', sleeve: 'M135,224 Q126,238 122,248', hx: 122, hy: 282, tx: 129, ty: 279 },
    armR: { d: 'M185,224 Q206,254 198,282', sleeve: 'M185,224 Q194,238 198,248', hx: 198, hy: 282, tx: 191, ty: 279 },
    legL: { d: 'M146,291 Q142,334 140,374', pants: 'M146,291 Q143,328 141,364', fx: 136, fy: 379, dir: -1 },
    legR: { d: 'M174,291 Q178,334 180,374', pants: 'M174,291 Q177,328 179,364', fx: 184, fy: 379, dir: 1 }
  };

  switch (pose) {
    case 'wave':
      spec.headRot = 5;
      spec.armR = { d: 'M185,224 Q218,204 222,164', sleeve: 'M185,224 Q200,214 210,202', hx: 222, hy: 164, tx: 214, ty: 166 };
      break;
    case 'hero':
      spec.frontArmL = true;
      spec.frontArmR = true;
      spec.armL = { d: 'M135,224 Q104,246 134,274', sleeve: 'M135,224 Q122,235 119,246', hx: 134, hy: 274, tx: 136, ty: 266 };
      spec.armR = { d: 'M185,224 Q216,246 186,274', sleeve: 'M185,224 Q198,235 201,246', hx: 186, hy: 274, tx: 184, ty: 266 };
      break;
    case 'jump':
      spec.rootTx = 'translate(0,-22)';
      spec.armL = { d: 'M135,224 Q106,196 102,160', sleeve: 'M135,224 Q120,210 112,196', hx: 102, hy: 160, tx: 110, ty: 163 };
      spec.armR = { d: 'M185,224 Q214,196 218,160', sleeve: 'M185,224 Q200,210 208,196', hx: 218, hy: 160, tx: 210, ty: 163 };
      spec.legL = { d: 'M146,291 Q128,328 124,358', pants: 'M146,291 Q134,318 128,348', fx: 119, fy: 363, dir: -1 };
      spec.legR = { d: 'M174,291 Q192,328 196,358', pants: 'M174,291 Q186,318 192,348', fx: 201, fy: 363, dir: 1 };
      break;
    case 'run':
      spec.rootTx = 'rotate(6 160 270)';
      spec.frontArmL = true;
      spec.armL = { d: 'M135,224 Q112,248 138,266', sleeve: 'M135,224 Q124,236 123,248', hx: 138, hy: 266, tx: 141, ty: 258 };
      spec.armR = { d: 'M185,224 Q212,242 218,264', sleeve: 'M185,224 Q198,233 207,245', hx: 218, hy: 264, tx: 211, ty: 258 };
      spec.legL = { d: 'M146,291 Q124,332 118,366', pants: 'M146,291 Q132,322 122,356', fx: 113, fy: 371, dir: -1 };
      spec.legR = { d: 'M174,291 Q194,330 206,362', pants: 'M174,291 Q188,320 200,352', fx: 211, fy: 367, dir: 1 };
      break;
    case 'cool':
      spec.headRot = -4;
      spec.frontArmL = true;
      spec.frontArmR = true;
      spec.armL = { d: 'M135,224 Q120,256 172,254', sleeve: 'M135,224 Q128,240 134,250', hx: 172, hy: 254, tx: 168, ty: 246 };
      spec.armR = { d: 'M185,224 Q200,256 148,256', sleeve: 'M185,224 Q192,240 186,250', hx: 148, hy: 256, tx: 152, ty: 248 };
      break;
    case 'villain':
      spec.headRot = -7;
      spec.armL = { d: 'M135,224 Q102,202 106,166', sleeve: 'M135,224 Q118,214 112,200', hx: 106, hy: 166, tx: 114, ty: 169 };
      spec.armR = { d: 'M185,224 Q216,244 212,276', sleeve: 'M185,224 Q198,234 206,248', hx: 212, hy: 276, tx: 204, ty: 274 };
      break;
    case 'think':
      spec.headRot = 6;
      spec.frontArmL = true;
      spec.frontArmR = true;
      spec.armL = { d: 'M135,224 Q110,250 136,274', sleeve: 'M135,224 Q122,237 121,248', hx: 136, hy: 274, tx: 138, ty: 266 };
      spec.armR = { d: 'M185,224 Q214,240 176,196', sleeve: 'M185,224 Q200,232 201,222', hx: 176, hy: 196, tx: 172, ty: 189 };
      break;
    case 'dance':
      spec.rootTx = 'translate(0,-6)';
      spec.armL = { d: 'M135,224 Q104,198 112,162', sleeve: 'M135,224 Q120,210 114,196', hx: 112, hy: 162, tx: 120, ty: 165 };
      spec.armR = { d: 'M185,224 Q218,238 206,272', sleeve: 'M185,224 Q200,231 208,244', hx: 206, hy: 272, tx: 198, ty: 270 };
      spec.legL = { d: 'M146,291 Q128,332 132,370', pants: 'M146,291 Q134,322 132,360', fx: 127, fy: 375, dir: -1 };
      spec.legR = { d: 'M174,291 Q194,332 188,368', pants: 'M174,291 Q188,322 189,358', fx: 194, fy: 373, dir: 1 };
      break;
    case 'victory':
      spec.armL = { d: 'M135,224 Q110,186 114,146', sleeve: 'M135,224 Q120,204 116,186', hx: 114, hy: 146, tx: 122, ty: 150 };
      spec.armR = { d: 'M185,224 Q210,186 206,146', sleeve: 'M185,224 Q200,204 204,186', hx: 206, hy: 146, tx: 198, ty: 150 };
      break;
    default:
      break;
  }
  return spec;
}

function renderCharacterSVG(svgEl, charState, uidPrefix = 'm') {
  const p = charState.parts;
  const c = charState.colors;
  const angle = charState.angle || 'front';
  const pose = charState.pose || 'idle';

  if (angle === 'right') {
    svgEl.innerHTML = renderProfile2D(p, c, pose, false);
    return;
  }
  if (angle === 'left') {
    svgEl.innerHTML = `<g transform="translate(320,0) scale(-1,1)">${renderProfile2D(p, c, pose, true)}</g>`;
    return;
  }

  const isBack = angle === 'back';
  const spec = get2DPoseSpec(pose);
  const outBody = getOutlineColor(c.bodyShape);
  const outHead = getOutlineColor(c.faceShape);
  const outTop = getOutlineColor(c.top);
  const outBot = getOutlineColor(c.bottom);
  const outShoe = getOutlineColor(c.shoes);

  // Tronco conectado
  let torsoPath = 'M134,214 Q160,206 186,214 Q192,256 184,296 Q160,304 136,296 Q128,256 134,214 Z';
  if (p.bodyShape === 'square') {
    torsoPath = 'M129,212 L191,212 L187,297 L133,297 Z';
  } else if (p.bodyShape === 'triangle') {
    torsoPath = 'M124,210 L196,210 L176,297 L144,297 Z';
  }

  // Função para desenhar braço conectado sem costura no ombro/punho
  function drawConnectedArm(arm) {
    const handFill = p.accGeneral === 'gloves' ? c.accGeneral : c.bodyShape;
    const handOut = p.accGeneral === 'gloves' ? getOutlineColor(c.accGeneral) : outBody;
    const hasLongSleeve = p.top === 'hoodie' || p.top === 'jacket' || p.top === 'striped';
    const hasShortSleeve = p.top === 'tshirt';
    const sleevePath = hasLongSleeve ? arm.d : hasShortSleeve ? arm.sleeve : '';

    return `
      <g>
        <!-- Contorno externo unificado do braço + mão -->
        <path d="${arm.d}" fill="none" stroke="${outBody}" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="${arm.hx}" cy="${arm.hy}" r="10.5" fill="${handOut}"/>
        <circle cx="${arm.tx}" cy="${arm.ty}" r="5.2" fill="${handOut}"/>
        <!-- Preenchimento interno do braço -->
        <path d="${arm.d}" fill="none" stroke="${c.bodyShape}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>
        ${sleevePath ? `
          <path d="${sleevePath}" fill="none" stroke="${outTop}" stroke-width="19" stroke-linecap="round"/>
          <path d="${sleevePath}" fill="none" stroke="${c.top}" stroke-width="13" stroke-linecap="round"/>
        ` : ''}
        <!-- Mão conectada -->
        <circle cx="${arm.hx}" cy="${arm.hy}" r="7.5" fill="${handFill}"/>
        <circle cx="${arm.tx}" cy="${arm.ty}" r="3.4" fill="${handFill}"/>
        ${p.accGeneral === 'bracelets' ? `<circle cx="${arm.hx}" cy="${arm.hy}" r="9" fill="none" stroke="${c.accGeneral}" stroke-width="3.2" stroke-dasharray="14 28"/>` : ''}
      </g>
    `;
  }

  // Função para desenhar perna conectada + sapato 2D
  function drawConnectedLeg(leg) {
    const hasPants = p.bottom === 'pants' || p.bottom === 'stripedPants';
    const hasShorts = p.bottom === 'shorts';
    const legOut = hasPants ? outBot : outBody;

    let pantsOverlay = '';
    if (hasPants) {
      pantsOverlay = `
        <path d="${leg.pants}" fill="none" stroke="${outBot}" stroke-width="22" stroke-linecap="round"/>
        <path d="${leg.pants}" fill="none" stroke="${c.bottom}" stroke-width="16" stroke-linecap="round"/>
        ${p.bottom === 'stripedPants' ? `<path d="${leg.pants}" fill="none" stroke="#ffffff" stroke-width="15" stroke-dasharray="5 10" opacity="0.75"/>` : ''}
      `;
    } else if (hasShorts) {
      pantsOverlay = `
        <path d="${leg.d}" fill="none" stroke="${outBot}" stroke-width="22" stroke-dasharray="36 200" stroke-linecap="round"/>
        <path d="${leg.d}" fill="none" stroke="${c.bottom}" stroke-width="16" stroke-dasharray="36 200" stroke-linecap="round"/>
      `;
    }

    const shoeHtml = draw2DShoe(p.shoes, leg.fx, leg.fy, leg.dir, c, outBody, outShoe);

    return `
      <g>
        <path d="${leg.d}" fill="none" stroke="${legOut}" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="${leg.d}" fill="none" stroke="${c.bodyShape}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
        ${pantsOverlay}
        ${shoeHtml}
      </g>
    `;
  }

  // Roupa Superior
  let topHtml = '';
  if (p.top !== 'none') {
    let detail = '';
    if (p.top === 'jacket') {
      detail = `<line x1="160" y1="212" x2="160" y2="297" stroke="${outTop}" stroke-width="3"/>`;
    } else if (p.top === 'hoodie') {
      detail = `<rect x="145" y="260" width="30" height="18" rx="5" fill="rgba(0,0,0,0.22)" stroke="${outTop}" stroke-width="2"/>`;
    } else if (p.top === 'vest') {
      detail = `<polygon points="160,212 146,242 174,242" fill="#ffffff" stroke="${outTop}" stroke-width="2.4"/>`;
    } else if (p.top === 'striped') {
      detail = `
        <line x1="133" y1="238" x2="187" y2="238" stroke="#ffffff" stroke-width="6" opacity="0.8"/>
        <line x1="133" y1="262" x2="187" y2="262" stroke="#ffffff" stroke-width="6" opacity="0.8"/>
        <line x1="136" y1="284" x2="184" y2="284" stroke="#ffffff" stroke-width="5" opacity="0.8"/>
      `;
    }
    topHtml = `<path d="${torsoPath}" fill="${c.top}" stroke="${outTop}" stroke-width="3.2" stroke-linejoin="round"/>${detail}`;
  }

  const skirtHtml = p.bottom === 'skirt'
    ? `<path d="M134,274 L186,274 L200,322 Q160,332 120,322 Z" fill="${c.bottom}" stroke="${outBot}" stroke-width="3.2" stroke-linejoin="round"/>`
    : '';

  // Acessórios Gerais de Costas / Tronco (Asas, Capa, Cachecol, Gravata)
  const accGenOut = getOutlineColor(c.accGeneral);
  const backAccHtml = p.accGeneral === 'wings'
    ? `<g fill="${c.accGeneral}" stroke="${accGenOut}" stroke-width="3" stroke-linejoin="round">
         <path d="M138,224 Q76,184 82,232 Q88,270 138,252 Z"/>
         <path d="M182,224 Q244,184 238,232 Q232,270 182,252 Z"/>
       </g>`
    : p.accGeneral === 'cape'
      ? `<path d="M132,210 L188,210 L212,336 Q160,348 108,336 Z" fill="${c.accGeneral}" stroke="${accGenOut}" stroke-width="3.2" stroke-linejoin="round"/>`
      : '';

  let neckAccHtml = '';
  if (p.accGeneral === 'scarf') {
    neckAccHtml = `
      <rect x="132" y="194" width="56" height="19" rx="9.5" fill="${c.accGeneral}" stroke="${accGenOut}" stroke-width="3"/>
      <rect x="166" y="206" width="16" height="44" rx="7" fill="${c.accGeneral}" stroke="${accGenOut}" stroke-width="3"/>
    `;
  } else if (p.accGeneral === 'bowtie' && !isBack) {
    neckAccHtml = `
      <polygon points="160,211 141,200 141,222" fill="${c.accGeneral}" stroke="${accGenOut}" stroke-width="2.6" stroke-linejoin="round"/>
      <polygon points="160,211 179,200 179,222" fill="${c.accGeneral}" stroke="${accGenOut}" stroke-width="2.6" stroke-linejoin="round"/>
      <circle cx="160" cy="211" r="5" fill="${c.accGeneral}" stroke="${accGenOut}" stroke-width="2.4"/>
    `;
  }

  // Cabeça 2D conectada ao pescoço
  let headShapeHtml = `<ellipse cx="160" cy="128" rx="70" ry="65" fill="${c.faceShape}" stroke="${outHead}" stroke-width="3.4"/>`;
  if (p.faceShape === 'square') {
    headShapeHtml = `<rect x="92" y="64" width="136" height="128" rx="30" fill="${c.faceShape}" stroke="${outHead}" stroke-width="3.4"/>`;
  } else if (p.faceShape === 'triangle') {
    headShapeHtml = `<path d="M90,96 Q160,52 230,96 Q226,158 176,192 Q160,198 144,192 Q94,158 90,96 Z" fill="${c.faceShape}" stroke="${outHead}" stroke-width="3.4" stroke-linejoin="round"/>`;
  } else if (p.faceShape === 'cat') {
    headShapeHtml = `<ellipse cx="160" cy="131" rx="72" ry="61" fill="${c.faceShape}" stroke="${outHead}" stroke-width="3.4"/>`;
  }

  // Orelhas
  const earsHtml = render2DEars(p, c, outHead);
  const faceDetails = isBack ? '' : renderFrontFaceDetails(p, c, outHead);
  const headAccHtml = render2DHeadAccessory(p.accHead, c.accHead, isBack);

  svgEl.innerHTML = `
    <!-- Sombra plana 2D no chão -->
    <ellipse cx="160" cy="392" rx="54" ry="10" fill="rgba(0,0,0,0.45)"/>
    <g transform="${spec.rootTx}">
      ${!isBack ? backAccHtml : ''}
      ${drawConnectedLeg(spec.legL)}
      ${drawConnectedLeg(spec.legR)}
      ${!spec.frontArmL ? drawConnectedArm(spec.armL) : ''}
      ${!spec.frontArmR ? drawConnectedArm(spec.armR) : ''}

      <!-- Tronco e Roupa -->
      <path d="${torsoPath}" fill="${c.bodyShape}" stroke="${outBody}" stroke-width="3.2" stroke-linejoin="round"/>
      ${topHtml}
      ${skirtHtml}
      ${isBack ? backAccHtml : ''}

      <!-- Pescoço conectado (une cabeça ao tronco sem buracos) -->
      <rect x="148" y="182" width="24" height="36" rx="10" fill="${c.bodyShape}" stroke="${outBody}" stroke-width="3.2"/>
      <ellipse cx="160" cy="197" rx="11" ry="5" fill="rgba(0,0,0,0.18)"/>

      ${spec.frontArmL ? drawConnectedArm(spec.armL) : ''}
      ${spec.frontArmR ? drawConnectedArm(spec.armR) : ''}
      ${neckAccHtml}

      <!-- Cabeça -->
      <g transform="rotate(${spec.headRot} 160 192)">
        ${earsHtml}
        ${headShapeHtml}
        ${faceDetails}
        ${headAccHtml}
      </g>
    </g>
  `;
}

function draw2DShoe(shoeType, fx, fy, dir, c, outBody, outShoe) {
  const toeShift = dir * 5;
  if (shoeType === 'none') {
    return `<ellipse cx="${fx + toeShift}" cy="${fy}" rx="17" ry="10" fill="${c.bodyShape}" stroke="${outBody}" stroke-width="3"/>`;
  }
  if (shoeType === 'boots') {
    return `
      <rect x="${fx - 12}" y="${fy - 22}" width="24" height="22" rx="5" fill="${c.shoes}" stroke="${outShoe}" stroke-width="3"/>
      <ellipse cx="${fx + toeShift}" cy="${fy + 1}" rx="18" ry="10" fill="${c.shoes}" stroke="${outShoe}" stroke-width="3"/>
    `;
  }
  if (shoeType === 'sandals') {
    return `
      <ellipse cx="${fx + toeShift}" cy="${fy}" rx="17" ry="10" fill="${c.bodyShape}" stroke="${outBody}" stroke-width="3"/>
      <rect x="${fx + toeShift - 16}" y="${fy + 3}" width="32" height="6" rx="3" fill="${c.shoes}" stroke="${outShoe}" stroke-width="2.5"/>
      <path d="M${fx + toeShift - 10},${fy + 3} Q${fx + toeShift},${fy - 8} ${fx + toeShift + 10},${fy + 3}" fill="none" stroke="${c.shoes}" stroke-width="3.5"/>
    `;
  }
  // sneakers
  return `
    <ellipse cx="${fx + toeShift}" cy="${fy}" rx="18" ry="11" fill="${c.shoes}" stroke="${outShoe}" stroke-width="3"/>
    <path d="M${fx + toeShift - 15},${fy + 4} Q${fx + toeShift},${fy + 10} ${fx + toeShift + 15},${fy + 4}" fill="none" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round"/>
  `;
}

function render2DEars(p, c, outHead) {
  const earCol = c.faceShape;
  const accOut = getOutlineColor(c.accEars);
  if (p.accEars === 'catEars' || p.accEars === 'catHoops') {
    let html = `
      <polygon points="98,104 102,48 138,80" fill="${earCol}" stroke="${outHead}" stroke-width="3.2" stroke-linejoin="round"/>
      <polygon points="222,104 218,48 182,80" fill="${earCol}" stroke="${outHead}" stroke-width="3.2" stroke-linejoin="round"/>
      <polygon points="106,94 108,63 128,80" fill="rgba(0,0,0,0.18)"/>
      <polygon points="214,94 212,63 192,80" fill="rgba(0,0,0,0.18)"/>
    `;
    if (p.accEars === 'catHoops') {
      html += `<circle cx="99" cy="72" r="6" fill="none" stroke="${c.accEars}" stroke-width="3.2"/>`;
    }
    return html;
  }
  if (p.accEars === 'none') return '';
  let html = `
    <circle cx="89" cy="134" r="11" fill="${earCol}" stroke="${outHead}" stroke-width="3"/>
    <circle cx="231" cy="134" r="11" fill="${earCol}" stroke="${outHead}" stroke-width="3"/>
  `;
  if (p.accEars === 'hoops') {
    html += `
      <circle cx="86" cy="147" r="6.5" fill="none" stroke="${c.accEars}" stroke-width="3.2"/>
      <circle cx="234" cy="147" r="6.5" fill="none" stroke="${c.accEars}" stroke-width="3.2"/>
    `;
  } else if (p.accEars === 'piercings') {
    html += `
      <circle cx="85" cy="129" r="3" fill="${c.accEars}" stroke="${accOut}" stroke-width="1"/>
      <circle cx="84" cy="137" r="3" fill="${c.accEars}" stroke="${accOut}" stroke-width="1"/>
      <circle cx="235" cy="129" r="3" fill="${c.accEars}" stroke="${accOut}" stroke-width="1"/>
      <circle cx="236" cy="137" r="3" fill="${c.accEars}" stroke="${accOut}" stroke-width="1"/>
    `;
  }
  return html;
}

function renderFrontFaceDetails(p, c, strokeMain) {
  let html = '';
  const eyeCol = c.eyes;

  if (p.eyes === 'classic') {
    html += `
      <ellipse cx="131" cy="128" rx="19" ry="22" fill="#ffffff" stroke="#14151f" stroke-width="3"/>
      <ellipse cx="133" cy="128" rx="14.5" ry="18" fill="${eyeCol}"/>
      <circle cx="127" cy="120" r="4" fill="#ffffff"/>
      <ellipse cx="189" cy="128" rx="19" ry="22" fill="#ffffff" stroke="#14151f" stroke-width="3"/>
      <ellipse cx="187" cy="128" rx="14.5" ry="18" fill="${eyeCol}"/>
      <circle cx="181" cy="120" r="4" fill="#ffffff"/>
    `;
  } else if (p.eyes === 'chill') {
    html += `
      <ellipse cx="131" cy="130" rx="18" ry="18" fill="#ffffff" stroke="#14151f" stroke-width="2.8"/>
      <ellipse cx="132" cy="132" rx="13" ry="14" fill="${eyeCol}"/>
      <path d="M111,125 L151,125" stroke="#14151f" stroke-width="4" stroke-linecap="round"/>
      <ellipse cx="189" cy="130" rx="18" ry="18" fill="#ffffff" stroke="#14151f" stroke-width="2.8"/>
      <ellipse cx="188" cy="132" rx="13" ry="14" fill="${eyeCol}"/>
      <path d="M169,125 L209,125" stroke="#14151f" stroke-width="4" stroke-linecap="round"/>
    `;
  } else if (p.eyes === 'sleepy') {
    html += `
      <path d="M114,129 Q131,142 148,129" fill="none" stroke="${eyeCol}" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M172,129 Q189,142 206,129" fill="none" stroke="${eyeCol}" stroke-width="4.5" stroke-linecap="round"/>
    `;
  } else if (p.eyes === 'stars') {
    html += `
      <circle cx="131" cy="128" r="19" fill="#ffffff" stroke="#14151f" stroke-width="2.8"/>
      <circle cx="131" cy="128" r="15" fill="${eyeCol}"/>
      <polygon points="131,116 134.5,124 143,124 136,129.5 138.5,138 131,133 123.5,138 126,129.5 119,124 127.5,124" fill="#ffffff"/>
      <circle cx="189" cy="128" r="19" fill="#ffffff" stroke="#14151f" stroke-width="2.8"/>
      <circle cx="189" cy="128" r="15" fill="${eyeCol}"/>
      <polygon points="189,116 192.5,124 201,124 194,129.5 196.5,138 189,133 181.5,138 184,129.5 177,124 185.5,124" fill="#ffffff"/>
    `;
  } else if (p.eyes === 'sharp') {
    html += `
      <polygon points="111,114 148,129 116,140" fill="${eyeCol}" stroke="#14151f" stroke-width="2.6" stroke-linejoin="round"/>
      <circle cx="128" cy="128" r="4" fill="#ffffff"/>
      <polygon points="209,114 172,129 204,140" fill="${eyeCol}" stroke="#14151f" stroke-width="2.6" stroke-linejoin="round"/>
      <circle cx="192" cy="128" r="4" fill="#ffffff"/>
    `;
  } else if (p.eyes === 'wink') {
    html += `
      <ellipse cx="131" cy="128" rx="18" ry="21" fill="#ffffff" stroke="#14151f" stroke-width="2.8"/>
      <ellipse cx="132" cy="128" rx="14" ry="17" fill="${eyeCol}"/>
      <circle cx="127" cy="120" r="4" fill="#ffffff"/>
      <path d="M172,130 Q189,115 206,130" fill="none" stroke="${eyeCol}" stroke-width="4.5" stroke-linecap="round"/>
    `;
  } else if (p.eyes === 'drawnArchUp') {
    const irisCol = shadeHex(eyeCol, 28);
    const dotCol = shadeHex(eyeCol, -45);
    html += `
      <path d="M113,142 Q113,106 131,106 Q149,106 149,142 Z" fill="#ffffff" stroke="#14151f" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M121,142 Q121,114 135,114 Q147,114 147,142 Z" fill="${irisCol}" stroke="#14151f" stroke-width="1.6"/>
      <circle cx="122" cy="137" r="4.2" fill="${dotCol}"/>
      <path d="M171,142 Q171,106 189,106 Q207,106 207,142 Z" fill="#ffffff" stroke="#14151f" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M179,142 Q179,114 193,114 Q205,114 205,142 Z" fill="${irisCol}" stroke="#14151f" stroke-width="1.6"/>
      <circle cx="180" cy="137" r="4.2" fill="${dotCol}"/>
    `;
  } else if (p.eyes === 'drawnChevron') {
    html += `
      <path d="M112,114 L144,128 L112,142" fill="none" stroke="${eyeCol}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
      <ellipse cx="128" cy="150" rx="5.5" ry="2.6" fill="${eyeCol}"/>
      <path d="M208,114 L176,128 L208,142" fill="none" stroke="${eyeCol}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
      <ellipse cx="192" cy="150" rx="5.5" ry="2.6" fill="${eyeCol}"/>
    `;
  } else if (p.eyes === 'drawnArchDown') {
    const irisCol = shadeHex(eyeCol, 28);
    const dotCol = shadeHex(eyeCol, -45);
    html += `
      <path d="M112,114 L150,114 Q151,150 131,150 Q111,150 112,114 Z" fill="#ffffff" stroke="#14151f" stroke-width="2.8" stroke-linejoin="round"/>
      <circle cx="133" cy="133" r="13.5" fill="${irisCol}" stroke="#14151f" stroke-width="1.6"/>
      <circle cx="123" cy="142" r="4.2" fill="${dotCol}"/>
      <path d="M170,114 L208,114 Q209,150 189,150 Q169,150 170,114 Z" fill="#ffffff" stroke="#14151f" stroke-width="2.8" stroke-linejoin="round"/>
      <circle cx="191" cy="133" r="13.5" fill="${irisCol}" stroke="#14151f" stroke-width="1.6"/>
      <circle cx="181" cy="142" r="4.2" fill="${dotCol}"/>
    `;
  }

  // Acessórios rosto (sob olhos/nariz)
  if (p.accFace === 'blush') {
    html += `
      <ellipse cx="110" cy="152" rx="11" ry="6" fill="#fb7185" opacity="0.55"/>
      <ellipse cx="210" cy="152" rx="11" ry="6" fill="#fb7185" opacity="0.55"/>
    `;
  } else if (p.accFace === 'scar') {
    html += `<path d="M196,99 L206,119 L199,126 L209,148" fill="none" stroke="${c.accFace}" stroke-width="3.6" stroke-linecap="round"/>`;
  } else if (p.accFace === 'bandaid') {
    html += `<rect x="184" y="146" width="24" height="10" rx="4" transform="rotate(-16 196 151)" fill="#fde68a" stroke="#b45309" stroke-width="1.8"/>`;
  }

  // Nariz
  if (p.nose === 'dot') {
    html += `<circle cx="160" cy="147" r="3.6" fill="${c.nose}"/>`;
  } else if (p.nose === 'triangle') {
    html += `<polygon points="160,141 154,151 166,151" fill="${c.nose}"/>`;
  } else if (p.nose === 'button') {
    html += `<ellipse cx="160" cy="147" rx="6" ry="4" fill="${c.nose}"/>`;
  } else if (p.nose === 'sharp') {
    html += `<path d="M159,135 L165,151 L155,151" fill="none" stroke="${c.nose}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/>`;
  }

  // Piercing Nariz
  if (p.accNose === 'ring') {
    html += `<circle cx="167" cy="150" r="4.5" fill="none" stroke="${c.accNose}" stroke-width="2.6"/>`;
  } else if (p.accNose === 'septum') {
    html += `<path d="M154,152 A6,6 0 0,0 166,152" fill="none" stroke="${c.accNose}" stroke-width="2.8" stroke-linecap="round"/>`;
  } else if (p.accNose === 'stud') {
    html += `<circle cx="165" cy="146" r="2.8" fill="${c.accNose}"/>`;
  }

  // Boca
  if (p.mouth === 'smile') {
    html += `<path d="M146,162 Q160,174 174,162" fill="none" stroke="${c.mouth}" stroke-width="4" stroke-linecap="round"/>`;
  } else if (p.mouth === 'flat') {
    html += `<line x1="147" y1="166" x2="173" y2="166" stroke="${c.mouth}" stroke-width="4" stroke-linecap="round"/>`;
  } else if (p.mouth === 'cat') {
    html += `<path d="M144,164 Q152,171 160,163 Q168,171 176,164" fill="none" stroke="${c.mouth}" stroke-width="3.8" stroke-linecap="round"/>`;
  } else if (p.mouth === 'smirk') {
    html += `<path d="M146,167 Q163,168 176,158" fill="none" stroke="${c.mouth}" stroke-width="4" stroke-linecap="round"/>`;
  } else if (p.mouth === 'open') {
    html += `<ellipse cx="160" cy="166" rx="7" ry="8.5" fill="${c.mouth}"/>`;
  } else if (p.mouth === 'fang') {
    html += `
      <path d="M146,162 Q160,173 174,162" fill="none" stroke="${c.mouth}" stroke-width="3.8" stroke-linecap="round"/>
      <polygon points="165,166 168,173 171,165" fill="#ffffff" stroke="${c.mouth}" stroke-width="1"/>
    `;
  }

  // Acessórios Boca
  if (p.accMouth === 'mask') {
    html += `
      <path d="M112,148 Q160,142 208,148 L202,184 Q160,198 118,184 Z" fill="${c.accMouth}" stroke="${strokeMain}" stroke-width="2.6"/>
      <line x1="114" y1="156" x2="94" y2="146" stroke="${c.accMouth}" stroke-width="3"/>
      <line x1="206" y1="156" x2="226" y2="146" stroke="${c.accMouth}" stroke-width="3"/>
    `;
  } else if (p.accMouth === 'beard') {
    html += `<path d="M104,146 Q160,158 216,146 Q212,199 160,204 Q108,199 104,146 Z" fill="${c.accMouth}" stroke="${strokeMain}" stroke-width="2.6"/>`;
  } else if (p.accMouth === 'mustache') {
    html += `<path d="M134,160 Q147,149 160,158 Q173,149 186,160 Q173,167 160,161 Q147,167 134,160 Z" fill="${c.accMouth}" stroke="${strokeMain}" stroke-width="2"/>`;
  } else if (p.accMouth === 'fakeBeard') {
    html += `
      <path d="M124,158 Q160,166 196,158 L184,194 L160,186 L136,194 Z" fill="${c.accMouth}" stroke="${strokeMain}" stroke-width="2.4"/>
      <line x1="124" y1="159" x2="94" y2="140" stroke="rgba(255,255,255,0.55)" stroke-width="2" stroke-dasharray="3,2"/>
      <line x1="196" y1="159" x2="226" y2="140" stroke="rgba(255,255,255,0.55)" stroke-width="2" stroke-dasharray="3,2"/>
    `;
  }

  // Óculos por cima
  if (p.accFace === 'roundGlasses') {
    html += `
      <circle cx="131" cy="128" r="23" fill="rgba(255,255,255,0.12)" stroke="${c.accFace}" stroke-width="3.6"/>
      <circle cx="189" cy="128" r="23" fill="rgba(255,255,255,0.12)" stroke="${c.accFace}" stroke-width="3.6"/>
      <line x1="154" y1="128" x2="166" y2="128" stroke="${c.accFace}" stroke-width="3.6"/>
    `;
  } else if (p.accFace === 'shades') {
    html += `
      <rect x="104" y="110" width="52" height="34" rx="10" fill="${c.accFace}" stroke="#14151f" stroke-width="2.8"/>
      <rect x="164" y="110" width="52" height="34" rx="10" fill="${c.accFace}" stroke="#14151f" stroke-width="2.8"/>
      <line x1="156" y1="122" x2="164" y2="122" stroke="${c.accFace}" stroke-width="4"/>
    `;
  }

  return html;
}

function render2DHeadAccessory(type, color, isBack) {
  if (type === 'none') return '';
  const out = getOutlineColor(color);
  if (type === 'tophat') {
    return `
      <ellipse cx="160" cy="70" rx="64" ry="12" fill="${color}" stroke="${out}" stroke-width="3"/>
      <rect x="122" y="18" width="76" height="52" rx="6" fill="${color}" stroke="${out}" stroke-width="3"/>
      <rect x="122" y="56" width="76" height="10" fill="rgba(255,255,255,0.24)"/>
    `;
  }
  if (type === 'headphones') {
    return `
      <path d="M84,126 A76,76 0 0,1 236,126" fill="none" stroke="${out}" stroke-width="15" stroke-linecap="round"/>
      <path d="M84,126 A76,76 0 0,1 236,126" fill="none" stroke="${color}" stroke-width="9" stroke-linecap="round"/>
      <rect x="72" y="108" width="22" height="44" rx="10" fill="${color}" stroke="${out}" stroke-width="3"/>
      <rect x="226" y="108" width="22" height="44" rx="10" fill="${color}" stroke="${out}" stroke-width="3"/>
    `;
  }
  if (type === 'starClip') {
    const sx = isBack ? 120 : 200;
    return `
      <polygon points="${sx},60 ${sx + 6},74 ${sx + 21},75 ${sx + 9},84 ${sx + 13},99 ${sx},90 ${sx - 13},99 ${sx - 9},84 ${sx - 21},75 ${sx - 6},74"
        fill="${color}" stroke="${out}" stroke-width="2.6" stroke-linejoin="round"/>
    `;
  }
  if (type === 'bow') {
    const bx = isBack ? 160 : 202;
    const by = isBack ? 80 : 68;
    return `
      <g transform="translate(${bx},${by}) rotate(${isBack ? 0 : 22})">
        <polygon points="0,0 -22,-14 -22,14" fill="${color}" stroke="${out}" stroke-width="2.8" stroke-linejoin="round"/>
        <polygon points="0,0 22,-14 22,14" fill="${color}" stroke="${out}" stroke-width="2.8" stroke-linejoin="round"/>
        <circle cx="0" cy="0" r="6" fill="${color}" stroke="${out}" stroke-width="2.6"/>
      </g>
    `;
  }
  if (type === 'cap') {
    return `
      <path d="M92,92 A68,54 0 0,1 228,92 Z" fill="${color}" stroke="${out}" stroke-width="3"/>
      <path d="${isBack ? 'M122,88 L198,88' : 'M138,88 L244,88 Q252,96 238,101 L138,98 Z'}" fill="${color}" stroke="${out}" stroke-width="3"/>
    `;
  }
  if (type === 'crown') {
    return `<polygon points="116,68 122,32 144,52 160,24 176,52 198,32 204,68" fill="${color}" stroke="${out}" stroke-width="3" stroke-linejoin="round"/>`;
  }
  if (type === 'wizard') {
    return `
      <ellipse cx="160" cy="72" rx="82" ry="14" fill="${color}" stroke="${out}" stroke-width="3"/>
      <polygon points="116,70 164,4 204,70" fill="${color}" stroke="${out}" stroke-width="3" stroke-linejoin="round"/>
    `;
  }
  if (type === 'beanie') {
    return `
      <path d="M98,84 A62,50 0 0,1 222,84 Z" fill="${color}" stroke="${out}" stroke-width="3"/>
      <rect x="92" y="76" width="136" height="22" rx="11" fill="${shadeHex(color, -14)}" stroke="${out}" stroke-width="3"/>
    `;
  }
  if (type === 'flowerCrown') {
    return `
      <path d="M96,82 Q160,64 224,82" fill="none" stroke="#22c55e" stroke-width="6" stroke-linecap="round"/>
      <circle cx="112" cy="76" r="11" fill="${color}" stroke="${out}" stroke-width="2.4"/>
      <circle cx="112" cy="76" r="4" fill="#fde047"/>
      <circle cx="160" cy="68" r="13" fill="${color}" stroke="${out}" stroke-width="2.4"/>
      <circle cx="160" cy="68" r="5" fill="#fde047"/>
      <circle cx="208" cy="76" r="11" fill="${color}" stroke="${out}" stroke-width="2.4"/>
      <circle cx="208" cy="76" r="4" fill="#fde047"/>
    `;
  }
  if (type === 'antennas') {
    return `
      <line x1="138" y1="68" x2="114" y2="26" stroke="${out}" stroke-width="5" stroke-linecap="round"/>
      <line x1="182" y1="68" x2="206" y2="26" stroke="${out}" stroke-width="5" stroke-linecap="round"/>
      <circle cx="114" cy="26" r="9" fill="${color}" stroke="${out}" stroke-width="2.8"/>
      <circle cx="206" cy="26" r="9" fill="${color}" stroke="${out}" stroke-width="2.8"/>
    `;
  }
  return '';
}

function renderSideEye(eyeStyle, eyeCol) {
  if (eyeStyle === 'drawnArchUp') {
    const irisCol = shadeHex(eyeCol, 28);
    const dotCol = shadeHex(eyeCol, -45);
    return `
      <path d="M185,140 Q185,108 199,108 Q212,108 212,140 Z" fill="#ffffff" stroke="#14151f" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M192,140 Q192,116 202,116 Q210,116 210,140 Z" fill="${irisCol}" stroke="#14151f" stroke-width="1.4"/>
      <circle cx="193" cy="135" r="3.4" fill="${dotCol}"/>
    `;
  }
  if (eyeStyle === 'drawnChevron') {
    return `
      <path d="M210,114 L186,127 L210,140" fill="none" stroke="${eyeCol}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      <ellipse cx="198" cy="148" rx="5" ry="2.4" fill="${eyeCol}"/>
    `;
  }
  if (eyeStyle === 'drawnArchDown') {
    const irisCol = shadeHex(eyeCol, 28);
    const dotCol = shadeHex(eyeCol, -45);
    return `
      <path d="M185,112 L212,112 Q213,146 199,146 Q184,146 185,112 Z" fill="#ffffff" stroke="#14151f" stroke-width="2.6" stroke-linejoin="round"/>
      <circle cx="201" cy="130" r="10.5" fill="${irisCol}" stroke="#14151f" stroke-width="1.4"/>
      <circle cx="194" cy="138" r="3.4" fill="${dotCol}"/>
    `;
  }
  return `
    <ellipse cx="198" cy="126" rx="13" ry="20" fill="#ffffff" stroke="#14151f" stroke-width="2.6"/>
    <ellipse cx="201" cy="126" rx="9.5" ry="16" fill="${eyeCol}"/>
  `;
}

// Perfil 2D conectado (olhando para a direita; para Lado Esquerdo é espelhado)
function renderProfile2D(p, c, pose, isMirroredLeft) {
  const outBody = getOutlineColor(c.bodyShape);
  const outHead = getOutlineColor(c.faceShape);
  const outTop = getOutlineColor(c.top);
  const outBot = getOutlineColor(c.bottom);
  const outShoe = getOutlineColor(c.shoes);

  const rootTx = pose === 'jump' ? 'translate(0,-22)' : pose === 'run' ? 'rotate(6 160 270)' : pose === 'dance' ? 'translate(0,-6)' : 'translate(0,0)';
  const legSpread = pose === 'run' ? 20 : pose === 'jump' ? 12 : 6;
  const armRPath = pose === 'wave' || pose === 'victory'
    ? 'M162,224 Q192,202 200,162'
    : pose === 'think'
      ? 'M162,224 Q192,232 204,190'
      : 'M162,224 Q174,256 170,282';
  const armEnd = pose === 'wave' || pose === 'victory'
    ? [200, 162]
    : pose === 'think'
      ? [204, 190]
      : [170, 282];

  const legFillOut = p.bottom === 'pants' || p.bottom === 'stripedPants' ? outBot : outBody;
  const legFillIn = p.bottom === 'pants' || p.bottom === 'stripedPants' ? c.bottom : c.bodyShape;
  const torsoFill = p.top === 'none' ? c.bodyShape : c.top;
  const torsoOut = p.top === 'none' ? outBody : outTop;
  const handFill = p.accGeneral === 'gloves' ? c.accGeneral : c.bodyShape;
  const handOut = p.accGeneral === 'gloves' ? getOutlineColor(c.accGeneral) : outBody;

  return `
    <ellipse cx="160" cy="392" rx="44" ry="10" fill="rgba(0,0,0,0.45)"/>
    <g transform="${rootTx}">
      <!-- Capa / Asas atrás no perfil -->
      ${p.accGeneral === 'cape' ? `<path d="M142,212 L106,330 L146,336 Z" fill="${c.accGeneral}" stroke="${getOutlineColor(c.accGeneral)}" stroke-width="3" stroke-linejoin="round"/>` : ''}
      ${p.accGeneral === 'wings' ? `<path d="M140,224 Q82,190 92,236 Q102,268 144,252 Z" fill="${c.accGeneral}" stroke="${getOutlineColor(c.accGeneral)}" stroke-width="3"/>` : ''}

      <!-- Perna traseira -->
      <path d="M154,291 Q${152 - legSpread},334 ${150 - legSpread},374" fill="none" stroke="${legFillOut}" stroke-width="20" stroke-linecap="round"/>
      <path d="M154,291 Q${152 - legSpread},334 ${150 - legSpread},374" fill="none" stroke="${legFillIn}" stroke-width="14" stroke-linecap="round"/>
      ${draw2DShoe(p.shoes, 152 - legSpread, 378, 1, c, outBody, outShoe)}

      <!-- Perna dianteira -->
      <path d="M164,291 Q${166 + legSpread},334 ${168 + legSpread},374" fill="none" stroke="${legFillOut}" stroke-width="20" stroke-linecap="round"/>
      <path d="M164,291 Q${166 + legSpread},334 ${168 + legSpread},374" fill="none" stroke="${legFillIn}" stroke-width="14" stroke-linecap="round"/>
      ${draw2DShoe(p.shoes, 172 + legSpread, 379, 1, c, outBody, outShoe)}

      <!-- Tronco perfil conectado -->
      <path d="M140,214 Q162,206 180,214 Q188,256 178,296 Q160,302 142,296 Q134,256 140,214 Z" fill="${torsoFill}" stroke="${torsoOut}" stroke-width="3.2" stroke-linejoin="round"/>
      ${p.bottom === 'skirt' ? `<path d="M140,274 L182,274 L194,322 Q160,330 132,322 Z" fill="${c.bottom}" stroke="${outBot}" stroke-width="3"/>` : ''}

      <!-- Pescoço perfil conectado -->
      <rect x="150" y="182" width="22" height="36" rx="9" fill="${c.bodyShape}" stroke="${outBody}" stroke-width="3.2"/>
      ${p.accGeneral === 'scarf' ? `<rect x="138" y="194" width="46" height="18" rx="9" fill="${c.accGeneral}" stroke="${getOutlineColor(c.accGeneral)}" stroke-width="3"/>` : ''}

      <!-- Braço dianteiro conectado -->
      <path d="${armRPath}" fill="none" stroke="${outBody}" stroke-width="17" stroke-linecap="round"/>
      <circle cx="${armEnd[0]}" cy="${armEnd[1]}" r="10.5" fill="${handOut}"/>
      <path d="${armRPath}" fill="none" stroke="${c.bodyShape}" stroke-width="11" stroke-linecap="round"/>
      <circle cx="${armEnd[0]}" cy="${armEnd[1]}" r="7.5" fill="${handFill}"/>

      <!-- Cabeça perfil -->
      <g>
        ${p.accEars === 'catEars' || p.accEars === 'catHoops'
          ? `<polygon points="142,80 150,42 174,76" fill="${c.faceShape}" stroke="${outHead}" stroke-width="3.2" stroke-linejoin="round"/>` : ''}
        <ellipse cx="162" cy="128" rx="66" ry="64" fill="${c.faceShape}" stroke="${outHead}" stroke-width="3.4"/>
        ${renderSideEye(p.eyes, c.eyes)}
        ${p.nose !== 'none' ? `<path d="M224,136 Q236,142 224,150" fill="${c.faceShape}" stroke="${outHead}" stroke-width="3" stroke-linecap="round"/>` : ''}
        <path d="M204,164 Q218,170 225,161" fill="none" stroke="${c.mouth}" stroke-width="3.8" stroke-linecap="round"/>
        ${p.accFace === 'roundGlasses' ? `<circle cx="198" cy="126" r="21" fill="rgba(255,255,255,0.12)" stroke="${c.accFace}" stroke-width="3.4"/><line x1="150" y1="126" x2="177" y2="126" stroke="${c.accFace}" stroke-width="3.4"/>` : ''}
        ${render2DHeadAccessory(p.accHead, c.accHead, false)}
      </g>
    </g>
  `;
}
