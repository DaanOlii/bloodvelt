'use strict';

(() => {
  const catalog = aventureiroLeste;
  const panel = $('aventureiro');
  const hd = $('aventureiro-canvas').getContext('2d');
  const game = $('aventureiro-jogo').getContext('2d');
  const control = $('aventureiro-controle');
  const slider = $('aventureiro-angulo');
  const selections = new Map();
  const assets = new Map();
  const identity = new DOMMatrix();
  const { anchors, pieces: calibration } = corpoAventureiroLeste;
  const gallery = $('aventureiro-pecas');
  const layers = catalog.parts.map(part => ({ ...part, layer: calibration[part.id]?.layer ?? part.layer }))
    .sort((a, b) => a.layer - b.layer);
  const base = layers.filter(part => !part.item);
  const slots = new Map(catalog.slots.map(([, item]) => [item, catalog.parts.filter(part => part.item === item)]));
  const cards = new Map();
  const skeleton = [];
  function appendChain(ids, firstParent = null) {
    for (const id of ids) {
      skeleton.push([id, firstParent, ...anchors[id]]);
      firstParent = id;
    }
  }
  appendChain(['pelvis', 'lumbar', 'mid', 'chest', 'neck', 'head']);
  for (const { suffix } of sides) {
    appendChain(['clav', 'shoulder', 'elbow', 'wrist'].map(id => id + suffix), 'chest');
    appendChain(['hip', 'knee', 'ankle', 'toe'].map(id => id + suffix), 'pelvis');
  }
  let angles = {};
  for (const { id, name } of controls) {
    if (!id.startsWith('toe')) control.append(new Option(name, id));
  }
  control.value = 'shoulderR';

  for (const [category, item, name] of catalog.slots) {
    const label = document.createElement('label');
    const select = document.createElement('select');
    select.dataset.slot = category;
    select.append(new Option('Nenhum', ''), new Option(name, item));
    select.value = '';
    select.options[1].disabled = true;
    label.append(catalog.categories[category] + ' ', select);
    $('aventureiro-equipamentos').append(label);
    selections.set(category, select);
    select.addEventListener('change', render);
  }

  for (const part of base) {
    const card = document.createElement('figure');
    const caption = document.createElement('figcaption');
    caption.textContent = part.id.replaceAll('_', ' ');
    const state = document.createElement('span');
    state.textContent = 'Aguardando carregamento';
    card.append(state, caption);
    gallery.append(card);
    cards.set(part.id, state);
  }

  function softenSeams(image, fit) {
    if (!fit?.fadeTop && !fit?.fadeBottom) return image;
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const context = canvas.getContext('2d');
    context.drawImage(image, 0, 0);
    context.globalCompositeOperation = 'destination-in';
    for (const [range, from, to] of [[fit.fadeTop, 0, 1], [fit.fadeBottom, 1, 0]]) {
      if (!range) continue;
      const alpha = context.createLinearGradient(0, range[0], 0, range[1]);
      alpha.addColorStop(0, 'rgba(0, 0, 0,' + from + ')');
      alpha.addColorStop(1, 'rgba(0, 0, 0,' + to + ')');
      context.fillStyle = alpha;
      context.fillRect(0, 0, canvas.width, canvas.height);
    }
    return canvas;
  }

  function load(part) {
    if (assets.has(part.id)) return assets.get(part.id);
    const image = new Image();
    const entry = { state: 'loading', texture: image };
    assets.set(part.id, entry);
    image.src = 'aventureiro-hd/' + part.file;
    image.decode().then(() => {
      const [width, height] = part.dimensions;
      entry.state = image.naturalWidth === width && image.naturalHeight === height ? 'ready' : 'dimensions';
      if (entry.state !== 'ready') return;
      entry.texture = softenSeams(image, calibration[part.id]);
      const placeholder = cards.get(part.id);
      if (placeholder) {
        image.alt = part.attachment + ' · ' + part.id.replaceAll('_', ' ');
        placeholder.replaceWith(image);
      }
    }).catch(() => {
      entry.state = 'missing';
    }).finally(() => {
      const placeholder = cards.get(part.id);
      if (placeholder && entry.state !== 'ready') {
        placeholder.textContent = entry.state === 'dimensions' ? 'Dimensões divergentes' : 'PNG indisponível';
      }
      render();
    });
    return entry;
  }

  function pieceMatrix(part, pose) {
    const origin = anchors[part.joint];
    const fit = calibration[part.id];
    const [x, y] = fit?.pivot ?? part.pivot;
    let scale = fit?.scale ?? 1 / catalog.sourceDensity;
    let angle = fit?.angle ?? 0;
    if (fit?.next) {
      const end = anchors[fit.next];
      const [sourceX, sourceY] = fit.tip;
      const [dx, dy] = [end[0] - origin[0], end[1] - origin[1]];
      const [sx, sy] = [sourceX - x, sourceY - y];
      scale = Math.hypot(dx, dy) / Math.hypot(sx, sy);
      angle = (Math.atan2(dy, dx) - Math.atan2(sy, sx)) * 180 / Math.PI;
    }
    return pose[part.joint].translate(...origin).rotate(angle).scale(scale).translate(-x, -y);
  }

  function drawRig(context, device, pose) {
    if (!$('aventureiro-rig').checked) return;
    context.setTransform(device);
    context.strokeStyle = '#e1be82';
    line(context, ANCHOR[0] - 6, ANCHOR[1], ANCHOR[0] + 6, ANCHOR[1]);
    line(context, ANCHOR[0], ANCHOR[1] - 4, ANCHOR[0], ANCHOR[1] + 4);
    const points = Object.fromEntries(skeleton.map(([id, , x, y]) =>
      [id, pose[id].transformPoint({ x, y })]));
    for (const [id, parent] of skeleton) {
      const { x, y } = points[id];
      context.strokeStyle = context.fillStyle = controls.find(point => point.id === id).color;
      if (parent) line(context, points[parent].x, points[parent].y, x, y);
      context.beginPath();
      context.arc(x, y, id === control.value ? 3.5 : 1.8, 0, Math.PI * 2);
      context.fill();
    }
  }

  function render() {
    if (panel.hidden) return;
    const showPieces = $('aventureiro-exibicao').value === 'pecas';
    gallery.hidden = !showPieces;
    $('aventureiro-montagem').hidden = showPieces;
    for (const select of selections.values()) {
      const option = select.options[1];
      const states = slots.get(option.value).map(part => load(part).state);
      option.disabled = states.some(state => state !== 'ready');
      if (option.disabled) select.value = '';
      select.disabled = option.disabled;
      select.title = option.disabled ? 'Equipamento indisponível neste lote de corpo e cabelo' : '';
    }
    const selected = new Set([...selections.values()].map(select => select.value).filter(Boolean));
    const active = layers.filter(part => !part.item || selected.has(part.item));
    const incomplete = new Set();
    for (const part of active) {
      const entry = load(part);
      if (entry.state !== 'ready' && part.item) incomplete.add(part.item);
    }
    // Equipamentos compostos entram na ordem de oclusão como um conjunto.
    // A mochila incompleta não deixa alças avulsas na vista.
    const drawable = active.filter(part => assets.get(part.id).state === 'ready' && !incomplete.has(part.item));
    const pose = modularPoseMatrices(skeleton, angles);
    const matrices = Object.fromEntries(drawable.map(part => [part.id, pieceMatrix(part, pose)]));
    const textures = drawable.map(({ id }) => ({ id, texture: assets.get(id).texture }));
    const overlay = (context, device) => drawRig(context, device, pose);
    renderModularSurface(hd, SIZE * catalog.sourceDensity, textures, matrices, identity, overlay);
    const gameSize = Math.max(1, Math.round(SIZE * GAME_SCALE * window.devicePixelRatio));
    renderModularSurface(game, gameSize, textures, matrices, identity, overlay);
    const missing = active.filter(({ id }) => assets.get(id).state === 'missing').length;
    const wrongSize = active.filter(({ id }) => assets.get(id).state === 'dimensions').length;
    const loading = active.length - missing - wrongSize - active.filter(({ id }) => assets.get(id).state === 'ready').length;
    $('aventureiro-status').textContent = [
      textures.length + ' de ' + active.length + ' camadas selecionadas visíveis.',
      missing ? missing + ' PNGs aguardam produção ou carregamento.' : '',
      wrongSize ? wrongSize + ' PNGs têm dimensões diferentes do manifesto.' : '',
      loading ? 'Carregando ' + loading + ' PNGs…' : '',
      [...selections.values()].some(select => select.disabled) ? 'Equipamentos sem PNGs completos estão desativados.' : '',
    ].filter(Boolean).join(' ');
  }

  function syncAngle() {
    slider.value = angles[control.value] ?? 0;
    $('aventureiro-angulo-valor').textContent = slider.value + '°';
    render();
  }
  $('abrir-aventureiro').addEventListener('click', render);
  $('aventureiro-exibicao').addEventListener('change', render);
  $('aventureiro-rig').addEventListener('change', render);
  window.addEventListener('resize', render);
  control.addEventListener('change', syncAngle);
  slider.addEventListener('input', () => {
    angles[control.value] = Number(slider.value);
    syncAngle();
  });
  $('aventureiro-neutra').addEventListener('click', () => {
    angles = {};
    syncAngle();
  });
  $('aventureiro-manifesto').addEventListener('click', () => {
    const manifest = {
      ...catalog,
      cell: [SIZE, SIZE], hd: [SIZE * catalog.sourceDensity, SIZE * catalog.sourceDensity],
      groundAnchor: ANCHOR, gameScale: GAME_SCALE, controls: anchors,
      productionControls: anatomicalSeeds.east, bodyPilotCalibration: calibration,
      overlapUnit: 'Pixels do PNG, na ordem proximal e distal, incluídos nas dimensões.',
    };
    const blob = new Blob([JSON.stringify(manifest, null, 2) + '\n'], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Bloodvelt-Aventureiro-HD-Leste.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
})();
