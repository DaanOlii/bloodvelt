'use strict';

const SIZE = 256;
const ANCHOR = [128, 240];
const GAME_SCALE = 0.48;
const STORAGE_KEY = 'bloodvelt:47a:calibracao:v1';
const INITIAL_SCALE = 0.64;
const ASSETS = '../../client/src/assets/entities/player/base_v2/';
// Ângulos do Studio 46 e limites exclusivos medidos onde o alfa dos PNGs V2 é maior que zero.
const views = [
  ['east', 'Leste', 0, [98, 42, 157, 240]],
  ['south', 'Sul', 90, [89, 42, 166, 240]],
  ['southeast', 'Sudeste', 45, [92, 41, 163, 240]],
  ['southwest', 'Sudoeste', 135, [92, 40, 164, 240]],
  ['west', 'Oeste', 180, [98, 40, 157, 240]],
  ['northwest', 'Noroeste', 225, [91, 43, 165, 240]],
  ['north', 'Norte', 270, [88, 42, 168, 240]],
  ['northeast', 'Nordeste', 315, [93, 45, 162, 240]],
];
const trunk = [
  ['head', 'Cabeça'], ['neck', 'Pescoço'], ['chest', 'Peito'],
  ['mid', 'Meio do tronco'], ['lumbar', 'Lombar'], ['pelvis', 'Pelve'],
];
const limbs = [
  ['clav', 'Clavícula'], ['shoulder', 'Ombro'], ['elbow', 'Cotovelo'], ['wrist', 'Punho'],
  ['hip', 'Quadril'], ['knee', 'Joelho'], ['ankle', 'Tornozelo'], ['toe', 'Ponta do pé'],
];
const sides = [
  { suffix: 'L', label: 'E', name: 'esquerdo', color: '#75dafa' },
  { suffix: 'R', label: 'D', name: 'direito', color: '#ffab85' },
];
const controls = [
  ...trunk.map(([id, name], index) => ({
    id, name, region: index < 2 ? 'Cabeça' : 'Tronco', side: 'center', color: '#eee9dd',
  })),
  ...sides.flatMap(({ suffix, label, name, color }) =>
    limbs.map(([id, part], index) => ({
      id: id + suffix, name: part + ' · lado ' + name, region: index < 4 ? 'Braços' : 'Pernas',
      side: suffix, label, color,
    }))),
];
const chains = [
  trunk.map(([id]) => id),
  ...sides.flatMap(({ suffix }) => [
    ['chest', ...['clav', 'shoulder', 'elbow', 'wrist'].map(id => id + suffix)],
    ['pelvis', ...['hip', 'knee', 'ankle', 'toe'].map(id => id + suffix)],
  ]),
];

const $ = id => document.getElementById(id);
const original = $('original');
const compared = $('comparado');
const preview = $('jogo');
const originalContext = original.getContext('2d');
const previewContext = preview.getContext('2d');
const status = $('status');
let direction = 'east';
let selected = 'head';
let drag = null;

function pixel(value) {
  return Math.round(Math.max(0, Math.min(SIZE, value)) * 10) / 10;
}

function initialProjection() {
  const rig = new BloodveltRig.Rig();
  rig.auto = false;
  const { joints } = rig.step(0);
  return Object.fromEntries(views.map(([id, , angle]) => {
    const radians = angle * Math.PI / 180;
    const cos = Math.cos(radians);
    const sin = Math.sin(radians);
    const points = controls.map(({ id }) => {
      const { x, y, z } = joints[id];
      return [id, {
        x: pixel(ANCHOR[0] + INITIAL_SCALE * (x * cos - z * sin)),
        y: pixel(ANCHOR[1] + INITIAL_SCALE * (y + 0.36 * (x * sin + z * cos))),
      }];
    });
    return [id, Object.fromEntries(points)];
  }));
}

const baseline = initialProjection();
const initial = structuredClone(baseline);
for (const [view, points] of Object.entries(anatomicalSeeds)) {
  for (const [id, [x, y]] of Object.entries(points)) initial[view][id] = { x, y };
}
let calibration = structuredClone(initial);
const history = Object.fromEntries(views.map(([id]) => [id, { undo: [], redo: [] }]));
try {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) calibration = validateCalibration(JSON.parse(saved));
  $('persistencia').textContent = 'Salvamento local ativo. Importe um JSON para substituir as oito vistas.';
} catch {
  $('persistencia').textContent = 'Dados locais indisponíveis ou inválidos. Exporte o JSON para guardar suas edições.';
}
const images = new Map();
for (const [id, name] of views) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = name;
  button.dataset.direction = id;
  button.addEventListener('click', () => {
    finishDrag();
    direction = id;
    sync();
  });
  $('direcoes').append(button);
  $('outra').append(new Option(name, id));

  const image = new Image();
  image.addEventListener('load', render);
  image.addEventListener('error', render);
  images.set(id, image);
  image.src = ASSETS + 'human_master_' + id + '.png';
}
function visibleControls() {
  const filter = $('filtro').value;
  return controls.filter(({ side }) => filter === 'all' || side === filter);
}

function refreshOptions() {
  const list = visibleControls();
  if (!list.some(({ id }) => id === selected)) selected = list[0].id;
  $('controle').replaceChildren();
  for (const region of ['Cabeça', 'Tronco', 'Braços', 'Pernas']) {
    const group = document.createElement('optgroup');
    group.label = region;
    for (const { id, name } of list.filter(control => control.region === region)) {
      group.append(new Option(name + ' (' + id + ')', id));
    }
    if (group.children.length) $('controle').append(group);
  }
}

function line(context, x1, y1, x2, y2) {
  context.beginPath();
  context.moveTo(x1, y1);
  context.lineTo(x2, y2);
  context.stroke();
}

function drawArt(context, scale, view, enabled) {
  context.resetTransform();
  context.clearRect(0, 0, context.canvas.width, context.canvas.height);
  context.setTransform(scale, 0, 0, scale, 0, 0);
  if (!enabled) return;
  const image = images.get(view);
  if (image.naturalWidth === SIZE && image.naturalHeight === SIZE) {
    context.globalAlpha = Number($('arte').value) / 100;
    context.imageSmoothingEnabled = true;
    context.drawImage(image, 0, 0);
    context.globalAlpha = 1;
    return;
  }
  context.fillStyle = '#eee9dd';
  context.font = '15px system-ui';
  context.fillText(image.complete ? 'Arte V2 indisponível' : 'Carregando arte V2…', 14, 35);
}

function drawReferences(context, scale, view) {
  context.lineWidth = 1 / scale;
  if ($('grade').checked) {
    context.strokeStyle = '#c9d8c32a';
    for (let coordinate = 16; coordinate < SIZE; coordinate += 16) {
      line(context, coordinate, 0, coordinate, SIZE);
      line(context, 0, coordinate, SIZE, coordinate);
    }
    context.strokeRect(0.5 / scale, 0.5 / scale, SIZE - 1 / scale, SIZE - 1 / scale);
  }
  if ($('limites').checked) {
    const [, , , [left, top, right, bottom]] = views.find(([id]) => id === view);
    context.strokeStyle = '#a1e2a7';
    context.setLineDash([4 / scale, 3 / scale]);
    context.strokeRect(left, top, right - left, bottom - top);
    context.setLineDash([]);
  }
  context.strokeStyle = '#e1be82';
  const [x, y] = ANCHOR;
  line(context, x - 8, y, x + 8, y);
  line(context, x, y - 8, x, y + 8);
}

function drawControls(context, scale, points, view, active) {
  const visible = visibleControls();
  const ids = new Set(visible.map(({ id }) => id));
  context.globalAlpha = Number($('rig').value) / 100;
  if ($('conexoes').checked) {
    for (const chain of chains) {
      context.strokeStyle = controls.find(({ id }) => id === chain.at(-1)).color;
      for (let i = 1; i < chain.length; i++) {
        if (!ids.has(chain[i - 1]) || !ids.has(chain[i])) continue;
        const from = points[chain[i - 1]];
        const to = points[chain[i]];
        line(context, from.x, from.y, to.x, to.y);
      }
    }
  }
  const ordered = [...visible.filter(({ id }) => id !== selected), ...visible.filter(({ id }) => id === selected)];
  for (const { id, color, label } of ordered) {
    const { x, y } = points[id];
    const highlighted = active && id === selected;
    if (highlighted) {
      context.beginPath();
      context.strokeStyle = '#e1be82';
      context.lineWidth = 2 / scale;
      context.arc(x, y, 10 / scale, 0, Math.PI * 2);
      context.stroke();
      context.lineWidth = 1 / scale;
    }
    context.fillStyle = color;
    context.strokeStyle = highlighted ? '#ffffff' : color;
    context.beginPath();
    context.arc(x, y, (highlighted ? 6 : 4) / scale, 0, Math.PI * 2);
    if (!obscuredControls[view]?.includes(id)) context.fill();
    context.stroke();
    if ($('identificadores').checked || highlighted) {
      const caption = label ? id.slice(0, -1) + ' ' + label : id;
      const offset = 7 / scale;
      context.font = (11 / scale) + 'px system-ui';
      const width = context.measureText(caption).width;
      context.textAlign = 'left';
      const preferredX = x > SIZE / 2 ? x + offset : x - offset - width;
      const textX = Math.max(2 / scale, Math.min(SIZE - width - 2 / scale, preferredX));
      const textY = Math.max(12 / scale, y - 3 / scale);
      context.lineWidth = 3 / scale;
      context.strokeStyle = '#151917';
      context.strokeText(caption, textX, textY);
      context.fillText(caption, textX, textY);
      context.lineWidth = 1 / scale;
    }
  }
  context.globalAlpha = 1;
}

function render() {
  const mode = $('modo').value;
  const comparison = mode === 'compare';
  const other = $('outra').value;
  $('outra').disabled = comparison;
  $('comparacao').hidden = !comparison && !other;
  $('ativa-legenda').textContent = comparison ? 'Projeção calibrada · 256 × 256 px' : 'Vista ativa · 256 × 256 px';
  const zoom = Number($('zoom').value);
  const dimension = SIZE * zoom;
  $('zoom-valor').textContent = zoom.toLocaleString('pt-BR') + '×';
  drawView(original, originalContext, direction, calibration[direction], true);
  if (!$('comparacao').hidden) {
    const view = comparison ? direction : other;
    $('comparacao-legenda').textContent = comparison ? 'Projeção original do rig · 47A.1'
      : 'Comparação · ' + views.find(([id]) => id === view)[1];
    drawView(compared, compared.getContext('2d'), view, comparison ? baseline[view] : calibration[view], false);
  }
  drawArt(previewContext, GAME_SCALE, direction, true);

  function drawView(canvas, context, view, points, active) {
    if (canvas.width !== dimension || canvas.height !== dimension) canvas.width = canvas.height = dimension;
    drawArt(context, zoom, view, mode !== 'rig');
    if (mode === 'art') return;
    drawReferences(context, zoom, view);
    drawControls(context, zoom, points, view, active);
  }
}

function syncCoordinates() {
  const { x, y } = calibration[direction][selected];
  $('controle').value = selected;
  $('x').value = x;
  $('y').value = y;
  $('evidencia').textContent = evidence();
  const eligible = Boolean(symmetryPartner());
  $('simetria').disabled = !eligible;
  $('simetria-info').textContent = eligible ? 'Espelha o deslocamento no par anatômico.' :
    'Disponível apenas em Sul, para clavículas, ombros e quadris.';
  $('desfazer').disabled = !history[direction].undo.length;
  $('refazer').disabled = !history[direction].redo.length;
}

function evidence() {
  if (!anatomicalSeeds[direction]) return 'Projeção inicial do rig, sem calibração anatômica nesta vista.';
  if (obscuredControls[direction]?.includes(selected)) return 'Oculto · posição estimada (círculo vazio).';
  if (visibleLandmarks[direction].includes(selected)) return 'Estimado por um marco visível na arte.';
  return 'Estimado pela anatomia sob roupa, cabelo ou perspectiva.';
}

function sync() {
  const [, name, , [left, top, right, bottom]] = views.find(([id]) => id === direction);
  $('vista').textContent = name;
  $('limites-info').textContent = $('limites').checked
    ? 'Caixa alfa da silhueta · (' + left + ', ' + top + ') a (' + right + ', ' + bottom + ') px'
    : '';
  for (const button of $('direcoes').children) {
    button.setAttribute('aria-pressed', button.dataset.direction === direction);
  }
  syncCoordinates();
  render();
}

function symmetryPartner() {
  if (direction !== 'south' || !/^(clav|shoulder|hip)[LR]$/.test(selected)) return null;
  return selected.slice(0, -1) + (selected.endsWith('L') ? 'R' : 'L');
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(calibrationDocument()));
    $('persistencia').textContent = 'Ajustes salvos neste navegador. Importar substitui as oito vistas.';
  } catch {
    $('persistencia').textContent = 'Salvamento local indisponível. Exporte o JSON para guardar os ajustes.';
  }
}

function record(view, before) {
  if (JSON.stringify(before) === JSON.stringify(calibration[view])) return false;
  const { undo, redo } = history[view];
  undo.push(before);
  redo.length = 0;
  return true;
}

function updatePoint(x, y, before = structuredClone(calibration[direction])) {
  const next = { x: pixel(x), y: pixel(y) };
  const partner = $('simetria').checked && symmetryPartner();
  if (partner) {
    const origin = before[selected];
    const other = before[partner];
    calibration[direction][partner] = {
      x: pixel(other.x - (next.x - origin.x)),
      y: pixel(other.y + next.y - origin.y),
    };
  }
  calibration[direction][selected] = next;
  if (!drag && record(direction, before)) persist();
  syncCoordinates();
  render();
}

function canvasPoint(event) {
  const rect = original.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * SIZE / rect.width,
    y: (event.clientY - rect.top) * SIZE / rect.height,
  };
}

original.addEventListener('pointerdown', event => {
  if (drag || event.button !== 0 || $('modo').value === 'art' || Number($('rig').value) === 0) return;
  const { x, y } = canvasPoint(event);
  const points = calibration[direction];
  let closest = null;
  let minimum = 12 / Number($('zoom').value);
  for (const { id } of visibleControls()) {
    const distance = Math.hypot(points[id].x - x, points[id].y - y);
    if (distance < minimum || (distance === minimum && id === selected)) {
      closest = id;
      minimum = distance;
    }
  }
  if (!closest) return;
  selected = closest;
  drag = {
    id: event.pointerId, before: structuredClone(points),
    dx: points[selected].x - x, dy: points[selected].y - y,
  };
  original.focus({ preventScroll: true });
  original.setPointerCapture(event.pointerId);
  syncCoordinates();
  render();
});
original.addEventListener('pointermove', event => {
  if (drag?.id !== event.pointerId) return;
  const { x, y } = canvasPoint(event);
  updatePoint(x + drag.dx, y + drag.dy, drag.before);
});
function finishDrag() {
  if (!drag) return;
  const { id, before } = drag;
  drag = null;
  if (original.hasPointerCapture(id)) original.releasePointerCapture(id);
  if (record(direction, before)) persist();
  syncCoordinates();
}

for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  original.addEventListener(type, event => {
    if (drag?.id === event.pointerId) finishDrag();
  });
}

original.addEventListener('keydown', event => {
  const offsets = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  const offset = offsets[event.key];
  if (!offset || drag || $('modo').value === 'art' || event.altKey || event.ctrlKey || event.metaKey) return;
  event.preventDefault();
  const step = event.shiftKey ? 0.1 : 1;
  const { x, y } = calibration[direction][selected];
  updatePoint(x + offset[0] * step, y + offset[1] * step);
});

for (const id of ['zoom', 'arte', 'rig', 'grade', 'conexoes', 'identificadores', 'modo', 'outra']) {
  $(id).addEventListener('input', render);
}
$('limites').addEventListener('change', sync);
$('filtro').addEventListener('change', () => {
  finishDrag();
  refreshOptions();
  sync();
});
$('controle').addEventListener('change', event => {
  finishDrag();
  selected = event.target.value;
  syncCoordinates();
  render();
});
$('ajuste').addEventListener('submit', event => {
  event.preventDefault();
  finishDrag();
  updatePoint($('x').valueAsNumber, $('y').valueAsNumber);
});
$('desfazer').addEventListener('click', () => restoreHistory('undo', 'redo'));
$('refazer').addEventListener('click', () => restoreHistory('redo', 'undo'));

function restoreHistory(from, to) {
  finishDrag();
  const entry = history[direction];
  if (!entry[from].length) return;
  entry[to].push(calibration[direction]);
  calibration[direction] = entry[from].pop();
  persist();
  sync();
}

$('restaurar').addEventListener('click', () => {
  if (!confirm('Restaurar os 22 pontos desta vista aos valores iniciais da etapa 47A.2?')) return;
  finishDrag();
  const before = calibration[direction];
  calibration[direction] = structuredClone(initial[direction]);
  if (record(direction, before)) persist();
  sync();
  status.textContent = 'Vista restaurada.';
});

function isCoordinate(value) {
  return Number.isFinite(value) && value >= 0 && value <= SIZE;
}

function validateCalibration(data) {
  if (data?.schema !== 1 || data.asset !== 'human-v2-idle' || data.frameSize !== SIZE ||
      !Array.isArray(data.groundAnchor) || data.groundAnchor.length !== 2 ||
      data.groundAnchor[0] !== ANCHOR[0] || data.groundAnchor[1] !== ANCHOR[1]) {
    throw new Error('Formato de calibração V2 incompatível.');
  }
  if (Object.keys(data.views ?? {}).length !== views.length) {
    throw new Error('O JSON deve conter as oito vistas.');
  }
  return Object.fromEntries(views.map(([id, name]) => {
    const points = data.views[id];
    if (Object.keys(points ?? {}).length !== controls.length) {
      throw new Error(name + ' deve conter os 22 controles.');
    }
    return [id, Object.fromEntries(controls.map(({ id: control }) => {
      const point = points[control];
      if (!isCoordinate(point?.x) || !isCoordinate(point?.y)) {
        throw new Error(name + ' · coordenadas inválidas em ' + control + '.');
      }
      return [control, { x: pixel(point.x), y: pixel(point.y) }];
    }))];
  }));
}

function calibrationDocument() {
  return { schema: 1, asset: 'human-v2-idle', frameSize: SIZE, groundAnchor: ANCHOR, views: calibration };
}

$('exportar').addEventListener('click', () => {
  finishDrag();
  const blob = new Blob([JSON.stringify(calibrationDocument(), null, 2) + '\n'], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'Bloodvelt-calibracao-V2.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  status.textContent = 'A exportação contém as oito vistas.';
});
$('importar').addEventListener('click', () => $('json').click());
$('json').addEventListener('change', async event => {
  const file = event.target.files[0];
  event.target.value = '';
  if (!file) return;
  try {
    const imported = validateCalibration(JSON.parse(await file.text()));
    finishDrag();
    const before = calibration;
    calibration = imported;
    for (const [id] of views) record(id, before[id]);
    persist();
    sync();
    status.textContent = 'Calibração importada para as oito vistas.';
  } catch (error) {
    status.textContent = 'Importação recusada. ' + (error instanceof SyntaxError ? 'JSON inválido.' : error.message);
  }
});

refreshOptions();
sync();
