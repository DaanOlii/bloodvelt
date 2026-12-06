'use strict';

(() => {
  const panel = $('modular');
  const ctx = $('v3-canvas').getContext('2d');
  const previous = $('v3-anterior').getContext('2d');
  const game = $('v3-jogo').getContext('2d');
  const detail = $('v3-detalhe').getContext('2d');
  const status = $('v3-status');
  const identity = new DOMMatrix();
  const model = 'bloodvelt-v3-revisao';
  const folder = 'Bloodvelt-V3-revisao/parts/';

  // Os IDs e a conectividade preservam os 22 controles do Studio. As posições
  // abaixo seguem os marcos de referencia-leste.png, reduzidos para a célula.
  const skeleton = [
    ['pelvis', null, 127, 137, 22], ['lumbar', 'pelvis', 126, 126, 22],
    ['mid', 'lumbar', 126, 110, 18], ['chest', 'mid', 128, 94, 18],
    ['neck', 'chest', 128, 77, 24], ['head', 'neck', 129, 60, 33],
    ['clavR', 'chest', 121, 88, 22], ['shoulderR', 'clavR', 118, 92, 105],
    ['elbowR', 'shoulderR', 118, 119, 105], ['wristR', 'elbowR', 127, 146, 50],
    ['clavL', 'chest', 128, 88, 22], ['shoulderL', 'clavL', 127, 92, 105],
    ['elbowL', 'shoulderL', 128, 118, 105], ['wristL', 'elbowL', 133, 143, 50],
    ['hipR', 'pelvis', 123, 145, 75], ['kneeR', 'hipR', 124, 183, 105],
    ['ankleR', 'kneeR', 117, 226, 45], ['toeR', 'ankleR', 140, 237, 0],
    ['hipL', 'pelvis', 132, 143, 75], ['kneeL', 'hipL', 134, 181, 105],
    ['ankleL', 'kneeL', 125, 222, 45], ['toeL', 'ankleL', 148, 233, 0],
  ];
  const neutral = Object.fromEntries(skeleton.map(([id, parent, x, y, range]) => [
    id, { x, y, parent, min: id.startsWith('knee') ? -6 : -range,
      max: id.startsWith('elbow') ? 8 : range },
  ]));
  const names = Object.fromEntries(controls.map(({ id, name }) => [id, name]));
  // Dissolve só a borda pintada dos cortes, dentro da área coberta pela peça vizinha.
  // O PNG original e o detalhe de edição continuam mostrando o recorte inteiro.
  const seamFades = {
    head: [[195, 222, 1, 0]],
    neck: [[86, 117, 1, 0]],
    torso: [[264, 291, 1, 0]],
    upper_arm_right: [[269, 289, 1, 0]],
    upper_arm_left: [[270, 290, 1, 0]],
    forearm_right: [[4, 32, 0, 1]],
    forearm_left: [[4, 32, 0, 1]],
    shin_right: [[5, 39, 0, 1]],
    shin_left: [[5, 39, 0, 1]],
    foot_right: [[0, 27, 0, 1]],
    foot_left: [[0, 27, 0, 1]],
  };

  // Ordem de pintura e encaixes no PNG original. As duplas de pontos
  // alinham o eixo de cada segmento sem esticar a imagem em um eixo só.
  const parts = [
    ['upper_arm_left', 'Braço superior E', 'shoulderL', [63, 59], 'elbowL', [98, 257]],
    ['forearm_left', 'Antebraço E', 'elbowL', [58, 31], 'wristL', [38, 260]],
    ['hand_left', 'Mão E', 'wristL', [72, 20], null, 0.086, 9],
    ['thigh_left', 'Coxa E', 'hipL', [76, 47], 'kneeL', [83, 262]],
    ['shin_left', 'Canela E', 'kneeL', [43, 21], 'ankleL', [44, 262]],
    ['foot_left', 'Pé E', 'ankleL', [49, 85], null, 0.148, 0],
    ['thigh_right', 'Coxa D', 'hipR', [80, 49], 'kneeR', [73, 260]],
    ['shin_right', 'Canela D', 'kneeR', [64, 23], 'ankleR', [60, 261]],
    ['foot_right', 'Pé D', 'ankleR', [49, 85], null, 0.154, 0],
    ['pelvis', 'Pelve', 'pelvis', [83, 70], null, 0.177, 0],
    ['torso', 'Tronco', 'lumbar', [80, 253], null, 0.181, 0],
    ['neck', 'Pescoço', 'neck', [82, 79], null, 0.129, 0],
    ['head', 'Cabeça', 'head', [115, 104], null, 0.151, 0],
    ['upper_arm_right', 'Braço superior D', 'shoulderR', [76, 56], 'elbowR', [58, 247]],
    ['forearm_right', 'Antebraço D', 'elbowR', [49, 27], 'wristR', [64, 265]],
    ['hand_right', 'Mão D', 'wristR', [35, 21], null, 0.088, -9],
  ].map(([id, name, joint, pivot, tip, scaleOrTip, angle = 0]) => {
    const from = neutral[joint];
    const to = neutral[tip];
    const [x, y] = pivot;
    const scale = tip ? Math.hypot(to.x - from.x, to.y - from.y) / Math.hypot(scaleOrTip[0] - x, scaleOrTip[1] - y)
      : scaleOrTip;
    const rotation = tip ? (Math.atan2(to.y - from.y, to.x - from.x) -
      Math.atan2(scaleOrTip[1] - y, scaleOrTip[0] - x)) * 180 / Math.PI : angle;
    const image = new Image();
    image.src = folder + id + '.png';
    return { id, name, joint, pivot, scale, rotation, image };
  });
  const defaults = Object.fromEntries(parts.map(({ id, pivot: [x, y] }) => [id, { x, y, scale: 1 }]));
  const neutralAngles = Object.fromEntries(skeleton.map(([id]) => [id, 0]));
  let configuration = structuredClone(defaults);
  let angles = { ...neutralAngles };
  let loaded = false;
  let notice = 'Carregando as 16 peças V3…';

  for (const { id, name, image } of parts) {
    $('v3-parte').append(new Option(name, id));
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.dataset.part = id;
    tile.setAttribute('aria-pressed', 'false');
    const thumbnail = new Image();
    thumbnail.src = image.src;
    thumbnail.alt = '';
    tile.append(thumbnail, name);
    tile.addEventListener('click', () => {
      $('v3-parte').value = id;
      syncPart();
    });
    $('v3-pecas').append(tile);
  }
  for (const { id, name } of controls) {
    if (neutral[id].min !== neutral[id].max) $('v3-controle').append(new Option(name, id));
  }
  $('v3-parte').value = 'torso';
  $('v3-controle').value = 'shoulderR';
  for (const id of ['v3-controle', 'v3-parte', 'v3-angulo', 'v3-neutra', 'v3-exportar', 'v3-importar']) {
    $(id).disabled = true;
  }
  $('v3-ajuste').querySelector('button').disabled = true;

  const viewButtons = [
    ['abrir-calibrador', 'calibrador'], ['abrir-articulacao', 'articulacao'], ['abrir-modular', 'modular'],
    ['abrir-aventureiro', 'aventureiro'],
  ];
  for (const [button, section] of viewButtons) {
    $(button).addEventListener('click', () => {
      if (section !== 'articulacao' && section !== 'calibrador' && !$('articulacao').hidden) {
        $('abrir-calibrador').click();
      }
      for (const [tab, target] of viewButtons) {
        $(tab).setAttribute('aria-pressed', target === section);
        $(target).hidden = target !== section;
      }
      if (section === 'modular') render();
    });
  }

  function textureMatrix(part, pose) {
    const joint = neutral[part.joint];
    const { x, y, scale } = configuration[part.id];
    return pose[part.joint].translate(joint.x, joint.y).rotate(part.rotation)
      .scale(part.scale * scale).translate(-x, -y);
  }

  function groundOffset(matrices) {
    const sole = [[16, 143], [55, 152], [118, 155], [166, 157], [202, 151]];
    const projected = ['foot_right', 'foot_left'].flatMap(id =>
      sole.map(([x, y]) => matrices[id].transformPoint({ x, y }).y));
    return ANCHOR[1] - Math.max(...projected);
  }

  function prepareTexture(part) {
    const edges = seamFades[part.id];
    if (!edges) return part.image;
    const layer = document.createElement('canvas');
    layer.width = part.image.naturalWidth;
    layer.height = part.image.naturalHeight;
    const context = layer.getContext('2d');
    context.drawImage(part.image, 0, 0);
    context.globalCompositeOperation = 'destination-in';
    for (const [start, end, from, to] of edges) {
      const alpha = context.createLinearGradient(0, start, 0, end);
      alpha.addColorStop(0, 'rgba(0, 0, 0, ' + from + ')');
      alpha.addColorStop(1, 'rgba(0, 0, 0, ' + to + ')');
      context.fillStyle = alpha;
      context.fillRect(0, 0, layer.width, layer.height);
    }
    return layer;
  }

  function paint(context, size, pose, matrices, ground) {
    const overlay = $('v3-rig').checked ? (target, device, offset) => drawRig(target, pose, device, offset) : null;
    renderModularSurface(context, size, parts, matrices, ground, overlay);
  }

  function render() {
    const gallery = $('v3-exibicao').value === 'pecas';
    $('v3-montagem').hidden = gallery;
    $('v3-pecas').hidden = !gallery;
    status.textContent = notice;
    if (!loaded || panel.hidden || gallery) return;

    const pose = modularPoseMatrices(skeleton, angles);
    const matrices = Object.fromEntries(parts.map(part => [part.id, textureMatrix(part, pose)]));
    const offset = groundOffset(matrices);
    const ground = identity.translate(0, offset);
    const selector = $('v3-resolucao');
    const option = selector.selectedOptions[0];
    const quality = option && !option.disabled ? option : selector.querySelector('[selected]');
    const resolution = Number(quality.value);
    $('v3-resolucao-legenda').textContent = quality.textContent;
    paint(previous, SIZE, pose, matrices, ground);
    paint(ctx, resolution, pose, matrices, ground);
    // A prévia mantém 0,48× em CSS e recebe seus próprios pixels físicos.
    // Ela é renderizada das mesmas peças, sem reduzir o canvas ampliado.
    const gameSize = Math.max(1, Math.round(SIZE * GAME_SCALE * window.devicePixelRatio));
    paint(game, gameSize, pose, matrices, ground);
  }

  function drawRig(context, pose, device, ground) {
    const selected = $('v3-controle').value;
    const points = Object.fromEntries(skeleton.map(([id, , x, y]) =>
      [id, ground.multiply(pose[id]).transformPoint({ x, y })]));
    context.setTransform(device);
    context.strokeStyle = '#e1be8270';
    line(context, ANCHOR[0] - 8, ANCHOR[1], ANCHOR[0] + 8, ANCHOR[1]);
    line(context, ANCHOR[0], ANCHOR[1] - 4, ANCHOR[0], ANCHOR[1] + 4);
    for (const { id, color } of controls) {
      const { x, y } = points[id];
      const parent = neutral[id].parent;
      context.strokeStyle = color;
      context.globalAlpha = 0.75;
      if (parent) line(context, x, y, points[parent].x, points[parent].y);
      context.fillStyle = id === selected ? '#e1be82' : color;
      context.beginPath();
      context.arc(x, y, id === selected ? 4 : 2, 0, Math.PI * 2);
      context.fill();
      context.globalAlpha = 1;
    }
  }

  function syncPart() {
    if (!loaded) return;
    const part = parts.find(({ id }) => id === $('v3-parte').value);
    const { image, id } = part;
    const { x, y, scale } = configuration[id];
    $('v3-x').value = x;
    $('v3-y').value = y;
    $('v3-x').max = image.naturalWidth;
    $('v3-y').max = image.naturalHeight;
    $('v3-escala').value = scale;
    for (const button of $('v3-pecas').children) {
      button.setAttribute('aria-pressed', button.dataset.part === id);
    }
    const { width, height } = detail.canvas;
    const zoom = Math.min((width - 12) / image.naturalWidth, (height - 12) / image.naturalHeight);
    const left = (width - image.naturalWidth * zoom) / 2;
    const top = (height - image.naturalHeight * zoom) / 2;
    detail.clearRect(0, 0, width, height);
    detail.imageSmoothingEnabled = true;
    detail.imageSmoothingQuality = 'high';
    detail.drawImage(image, left, top, image.naturalWidth * zoom, image.naturalHeight * zoom);
    detail.strokeStyle = '#e1be82';
    line(detail, left + x * zoom - 5, top + y * zoom, left + x * zoom + 5, top + y * zoom);
    line(detail, left + x * zoom, top + y * zoom - 5, left + x * zoom, top + y * zoom + 5);
  }

  function syncAngle() {
    const id = $('v3-controle').value;
    const { min, max } = neutral[id];
    $('v3-angulo').min = min;
    $('v3-angulo').max = max;
    $('v3-angulo').value = angles[id];
    $('v3-angulo-valor').textContent = angles[id] + '°';
  }

  $('v3-controle').addEventListener('change', () => {
    syncAngle();
    render();
  });
  $('v3-angulo').addEventListener('input', event => {
    angles[$('v3-controle').value] = Number(event.target.value);
    syncAngle();
    render();
  });
  $('v3-neutra').addEventListener('click', () => {
    angles = { ...neutralAngles };
    syncAngle();
    render();
  });
  $('v3-exibicao').addEventListener('change', render);
  $('v3-resolucao').addEventListener('change', render);
  $('v3-rig').addEventListener('change', render);
  window.addEventListener('resize', render);
  function watchDensity() {
    const density = window.matchMedia('(resolution: ' + window.devicePixelRatio + 'dppx)');
    density.addEventListener('change', () => {
      watchDensity();
      render();
    }, { once: true });
  }
  watchDensity();
  $('v3-parte').addEventListener('change', syncPart);
  $('v3-ajuste').addEventListener('submit', event => {
    event.preventDefault();
    configuration[$('v3-parte').value] = {
      x: $('v3-x').valueAsNumber, y: $('v3-y').valueAsNumber, scale: $('v3-escala').valueAsNumber,
    };
    syncPart();
    render();
  });

  function bounded(value, min, max) {
    return Number.isFinite(value) && min <= value && value <= max;
  }

  function decode(data) {
    if (data?.schema !== 1 || data?.model !== model || data.direction !== 'east' ||
        Object.keys(data.parts ?? {}).length !== parts.length ||
        Object.keys(data.angles ?? {}).length !== skeleton.length) {
      throw new Error('Configuração incompatível com a arte e os pivôs da revisão V3-r2 de Leste.');
    }
    const nextConfiguration = Object.fromEntries(parts.map(({ id, image }) => {
      const piece = data.parts[id];
      if (!bounded(piece?.x, 0, image.naturalWidth) || !bounded(piece?.y, 0, image.naturalHeight) ||
          !bounded(piece?.scale, 0.75, 1.25)) throw new Error('Pivô ou escala inválidos em ' + id + '.');
      return [id, { x: piece.x, y: piece.y, scale: piece.scale }];
    }));
    const nextAngles = Object.fromEntries(skeleton.map(([id]) => {
      const angle = data.angles[id];
      const { min, max } = neutral[id];
      if (!Number.isInteger(angle) || !bounded(angle, min, max)) throw new Error('Ângulo inválido em ' + id + '.');
      return [id, angle];
    }));
    return { nextConfiguration, nextAngles };
  }

  $('v3-exportar').addEventListener('click', () => {
    const data = { schema: 1, model, direction: 'east', parts: configuration, angles };
    const blob = new Blob([JSON.stringify(data, null, 2) + '\n'], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Bloodvelt-V3-r2-Leste.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  $('v3-importar').addEventListener('click', () => $('v3-json').click());
  $('v3-json').addEventListener('change', async event => {
    const file = event.target.files[0];
    event.target.value = '';
    if (!file) return;
    try {
      const { nextConfiguration, nextAngles } = decode(JSON.parse(await file.text()));
      configuration = nextConfiguration;
      angles = nextAngles;
      notice = 'Configuração V3 importada.';
      syncAngle();
      syncPart();
    } catch (error) {
      notice = 'Importação recusada. ' + error.message;
    }
    render();
  });

  Promise.all(parts.map(({ image }) => image.decode())).then(() => {
    if (skeleton.length !== controls.length || controls.some(({ id }) => !neutral[id])) {
      throw new Error('Estrutura modular incompatível com os 22 controles.');
    }
    for (const part of parts) part.texture = prepareTexture(part);
    loaded = true;
    for (const id of ['v3-controle', 'v3-parte', 'v3-angulo', 'v3-neutra', 'v3-exportar', 'v3-importar']) {
      $(id).disabled = false;
    }
    $('v3-ajuste').querySelector('button').disabled = false;
    notice = 'V3-r2 · pivôs calibrados sobre a referência de Leste.';
    syncPart();
    syncAngle();
    render();
  }).catch(error => {
    notice = 'Falha na montagem V3. ' + error.message;
    render();
  });
})();
