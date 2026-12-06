'use strict';

(() => {
  const panel = $('articulacao');
  const image = images.get('east');
  const source = $('pose-original').getContext('2d');
  const painted = $('pose-articulada').getContext('2d');
  const gameSource = $('pose-original-jogo').getContext('2d');
  const gamePainted = $('pose-articulada-jogo').getContext('2d');
  const frame = document.createElement('canvas');
  frame.width = frame.height = SIZE;
  const frameContext = frame.getContext('2d');
  const identity = new DOMMatrix();

  // Máscaras no PNG original. As margens internas se sobrepõem no pescoço,
  // cintura, cotovelo, joelho e bota para que as peças se cubram em flexão.
  const upperArm = 'M 118 108 Q 118 96 121 87 Q 125 79 133 82 Q 142 84 142 94 Q 138 104 137 113 L 136 123 L 119 124 Q 116 116 118 108 Z';
  const lowerArm = 'M 118 115 Q 126 114 136 116 L 138 127 L 138 140 Q 146 147 145 153 L 141 159 L 130 159 Q 125 152 125 145 L 120 136 Z';
  const armMasks = [upperArm, lowerArm];
  // Perfil da sola na arte doadora. A bota esquerda usa essa silhueta em uma peça rígida.
  const soleR = [[119, 235], [132, 240], [145, 238], [151, 234]];
  const soleL = [[138, 221], [149, 224], [156, 222]];
  const parts = [
    { id: 'footL', path: 'M 137 207 L 143 210 Q 158 212 159 220 L 151 225 L 137 224 Z' },
    { id: 'thighR', path: 'M 115 136 L 151 136 L 148 166 Q 145 174 139 184 L 116 186 L 114 173 Z',
      cut: armMasks, sample: [135, 160, 10, 12] },
    { id: 'shinR', path: 'M 117 172 L 144 173 L 140 191 L 138 219 L 116 224 L 113 207 Z' },
    { id: 'footR', path: 'M 117 213 Q 124 212 138 214 L 139 222 Q 153 224 155 235 L 151 241 L 112 241 L 113 225 Z' },
    { id: 'pelvis', path: 'M 115 125 L 158 124 L 160 147 L 151 149 L 149 158 L 116 160 Z',
      cut: armMasks, sample: [139, 126, 11, 12] },
    { id: 'torso', path: 'M 116 67 L 135 65 L 150 72 L 157 98 L 161 136 L 116 137 L 92 130 L 93 82 Z',
      cut: armMasks, sample: [138, 98, 10, 14] },
    { id: 'head', path: 'M 114 40 L 157 40 L 156 69 L 147 77 Q 134 72 121 75 L 112 74 Z' },
    { id: 'upperArm', path: upperArm },
    { id: 'lowerArm', path: lowerArm },
  ];

  const groups = [
    ['Corpo', [
      ['head', 'Cabeça', -14, 14], ['torso', 'Tronco', -14, 14],
    ]],
    ['Braço direito', [
      ['upperArm', 'Elevação', -34, 20], ['lowerArm', 'Cotovelo', -42, 8],
    ]],
    ['Perna direita', [
      ['thighR', 'Coxa', -24, 24], ['shinR', 'Joelho', 0, 35], ['footR', 'Tornozelo', -22, 22],
    ]],
    ['Perna esquerda', [
      ['thighL', 'Coxa', -24, 24], ['shinL', 'Joelho', 0, 35], ['footL', 'Tornozelo', -22, 22],
    ]],
    ['Braço esquerdo', [
      ['upperArmL', 'Elevação', -72, 16], ['lowerArmL', 'Cotovelo', -52, 8],
    ]],
  ];
  const sliders = new Map();
  let pieces;
  let complementary;
  let animation = null;
  let start = null;
  const status = $('pose-status');
  const diagnosticParts = [
    { id: 'upperArmL', name: 'Manga', pivot: 'shoulderL', bounds: [127, 83, 16, 31], color: '#ffe0a3' },
    { id: 'elbowL', name: 'Junção', pivot: 'elbowL', bounds: [129, 111, 8, 8], color: '#98e4aa' },
    { id: 'lowerArmL', name: 'Antebraço', pivot: 'elbowL', bounds: [129, 115, 16, 25], color: '#83d8fa' },
    { id: 'handL', name: 'Mão', pivot: 'wristL', bounds: [135, 135, 15, 15], color: '#faaac8' },
  ];
  const diagnosticContext = $('pose-diagnostico-canvas').getContext('2d');

  for (const [name, entries] of groups) {
    const group = document.createElement('fieldset');
    const legend = document.createElement('legend');
    legend.textContent = name;
    group.append(legend);
    for (const [id, label, min, max] of entries) {
      const row = document.createElement('label');
      row.className = 'slider';
      const text = document.createElement('span');
      text.textContent = label;
      const input = document.createElement('input');
      input.id = 'pose-' + id;
      input.type = 'range';
      input.min = min;
      input.max = max;
      input.value = 0;
      const output = document.createElement('output');
      output.htmlFor = input.id;
      output.textContent = '0°';
      row.append(text, input, output);
      group.append(row);
      sliders.set(id, { input, output });
      input.addEventListener('input', () => {
        stopDemo();
        setAngle(id, Number(input.value));
        renderPose();
      });
    }
    $('amplitudes').append(group);
  }

  function setAngle(id, value) {
    const { input, output } = sliders.get(id);
    input.value = Math.round(value);
    output.textContent = input.value + '°';
  }

  function textureLayer() {
    const layer = document.createElement('canvas');
    layer.width = layer.height = SIZE;
    return layer;
  }

  function buildPieces(enhanced = false) {
    return parts.map(({ id, path, cut, sample }) => {
      const layer = textureLayer();
      const context = layer.getContext('2d');
      const outline = new Path2D(path);
      context.save();
      context.clip(outline);
      context.drawImage(image, 0, 0);
      if (cut) {
        context.globalCompositeOperation = 'destination-out';
        for (const arm of cut) context.fill(new Path2D(arm));
        context.globalCompositeOperation = 'destination-over';
        if (enhanced && id === 'torso') {
          // Faixas separadas do lenço e do colete preservam a transição dos materiais.
          context.drawImage(image, 136, 75, 13, 9, 117, 79, 26, 12);
          context.drawImage(image, 139, 92, 11, 30, 116, 90, 27, 38);
          context.drawImage(image, 139, 124, 12, 12, 118, 125, 25, 13);
        } else if (enhanced && id === 'pelvis') {
          context.drawImage(image, 141, 125, 10, 15, 119, 125, 26, 17);
          context.drawImage(image, 142, 143, 8, 15, 124, 141, 22, 19);
        } else context.drawImage(image, ...sample, 119, 83, 24, 75);
      }
      context.restore();
      return { id, layer };
    });
  }

  // Transfere uma peça visível entre pares de marcos anatômicos da vista Leste.
  // As máscaras usam as coordenadas de autoria. A pose usa os pivôs editáveis.
  function transfer(from, to) {
    const seeds = anatomicalSeeds.east;
    const [x, y] = seeds[from + 'R'];
    const [endX, endY] = seeds[to + 'R'];
    const [leftX, leftY] = seeds[from + 'L'];
    const [leftEndX, leftEndY] = seeds[to + 'L'];
    const dx = endX - x;
    const dy = endY - y;
    const lx = leftEndX - leftX;
    const ly = leftEndY - leftY;
    const angle = (Math.atan2(ly, lx) - Math.atan2(dy, dx)) * 180 / Math.PI;
    const length = Math.hypot(lx, ly) / Math.hypot(dx, dy);
    const axis = Math.atan2(dy, dx) * 180 / Math.PI;
    return identity.translate(leftX, leftY).rotate(angle + axis).scale(length, 0.86)
      .rotate(-axis).translate(-x, -y);
  }

  function bootPlacement() {
    const { ankleL, ankleR } = anatomicalSeeds.east;
    // Perspectiva do lado distante por escala uniforme. A rotação fica a cargo do tornozelo.
    return identity.translate(...ankleL).scale(0.88).translate(-ankleR[0], -ankleR[1]);
  }

  function buildLeftArm() {
    // Silhuetas próprias na célula de Leste. Reutilizam amostras de material,
    // sem transportar os contornos nem os detalhes anatômicos do braço direito.
    const pieces = [
      ['upperArmL',
        'M 129 90 Q 130 83 136 83 Q 142 84 143 90 Q 142 98 139 105 L 139 111 Q 136 114 129 112 L 127 108 Q 128 100 129 90 Z',
        [121, 86, 15, 25], [127, 83, 16, 31]],
      ['elbowL',
        // A junção ocupa apenas a vizinhança do eixo; a pele distal pertence ao antebraço.
        'M 133 111 Q 137 111 137 115 Q 137 119 133 119 Q 129 119 129 115 Q 129 111 133 111 Z',
        [122, 117, 11, 8], [129, 111, 8, 8]],
      ['lowerArmL',
        'M 130 116 Q 133 114 138 116 Q 140 120 142 125 L 144.5 135 Q 145 138 142 139.3 L 138 140 Q 136 138 135 133 L 132 125 Q 130 121 130 116 Z',
        [124, 127, 10, 15], [130, 121, 16, 20]],
    ].map(([id, path, sample, destination]) => {
      const layer = textureLayer();
      const context = layer.getContext('2d');
      context.clip(new Path2D(path));
      context.fillStyle = '#8b5a42';
      context.fillRect(0, 0, SIZE, SIZE);
      if (id === 'lowerArmL') {
        // A pele faz a transição do cotovelo até a borda superior da braçadeira.
        context.drawImage(image, 122, 117, 11, 8, 128, 113, 15, 27);
        context.save();
        context.clip(new Path2D('M 130 123 Q 135 121 140 120 L 145 135 Q 145 137 144 137.5 L 137 139 L 135 135 Z'));
        context.drawImage(image, ...sample, ...destination);
        context.strokeStyle = '#4b3428';
        context.lineWidth = 1.15;
        context.stroke(new Path2D('M 130 123 Q 135 122 141 120 M 135 137 Q 139 138.5 145 136'));
        context.strokeStyle = 'rgba(181, 137, 98, 0.56)';
        context.lineWidth = 0.7;
        context.stroke(new Path2D('M 132 124 Q 137 123 141 122 M 137 136 Q 141 137 144 135'));
        context.restore();
      } else {
        context.drawImage(image, ...sample, ...destination);
      }
      context.fillStyle = 'rgba(36, 27, 24, 0.20)';
      context.fillRect(0, 0, SIZE, SIZE);
      return { id, layer };
    });

    const hand = textureLayer();
    const context = hand.getContext('2d');
    const { wristL: [x, y], elbowL: [elbowX, elbowY] } = anatomicalSeeds.east;
    context.translate(x, y);
    context.rotate(-Math.atan2(x - elbowX, y - elbowY));
    // Mão esquerda relaxada, vista oblíqua dorsal. O polegar sai do bordo
    // radial ao lado do indicador, no topo do gesto quando o braço avança.
    const outline = new Path2D('M -2.6 -1.7 Q 0 -2.4 2.7 -1.1 L 3.4 1.4 Q 4.9 1.8 5.4 3.2 Q 6 4.5 4.8 5.5 L 3.7 5.9 Q 4.6 7.8 3.5 9.8 Q 2.8 10.7 1.8 10.2 Q 0.9 11.6 -0.2 10.8 Q -1.3 11.2 -2 10 Q -3.4 10.4 -3.8 8.5 L -4.3 5.6 Q -4.5 2.3 -2.6 -1.7 Z');
    const skin = context.createLinearGradient(-5, 7, 5, 2);
    skin.addColorStop(0, '#57382a');
    skin.addColorStop(0.36, '#8d5b41');
    skin.addColorStop(0.69, '#ac7a58');
    skin.addColorStop(1, '#c59a73');
    context.fillStyle = skin;
    context.fill(outline);
    context.clip(outline);
    context.globalAlpha = 0.25;
    context.drawImage(image, 124, 117, 8, 7, -4.5, 0.2, 10, 10);
    context.globalAlpha = 1;
    context.fillStyle = 'rgba(78, 46, 32, 0.35)';
    context.fill(new Path2D('M 4.9 5.1 Q 2.4 4.7 1.4 7.6 Q 2.5 6.4 3.9 6.3 Z M -4.3 7 Q -1 9.5 3.8 8.7 L 3 11.5 L -4 12 Z'));
    context.strokeStyle = '#684333';
    context.lineWidth = 0.62;
    context.stroke(new Path2D('M 1.9 10.5 L 1.4 8.1 M -0.2 10.9 L -0.8 8.6 M -2 10.3 L -2.4 8.3'));
    context.strokeStyle = '#c49a76';
    context.stroke(new Path2D('M 3.7 2.4 Q 4.9 2.9 4.9 4.2 M 2.1 7.5 L 2.6 8.1 M 0 7.4 L 0.6 8 M -1.8 7.4 L -1.4 7.9'));
    return [...pieces, { id: 'handL', layer: hand }];
  }

  function buildComplementary() {
    const near = buildPieces(true);
    const byId = Object.fromEntries(near.map(({ id, layer }) => [id, layer]));
    function farPiece(id, transform, donor) {
      const layer = textureLayer();
      const context = layer.getContext('2d');
      context.setTransform(transform);
      context.drawImage(donor, 0, 0);
      context.resetTransform();
      context.globalCompositeOperation = 'source-atop';
      context.fillStyle = 'rgba(34, 26, 23, 0.24)';
      context.fillRect(0, 0, SIZE, SIZE);
      context.globalCompositeOperation = 'source-over';
      byId[id] = layer;
      return { id, layer };
    }

    const leftArm = buildLeftArm();
    for (const { id, layer } of leftArm) byId[id] = layer;
    const far = [
      farPiece('thighL', transfer('hip', 'knee'), byId.thighR),
      farPiece('shinL', transfer('knee', 'ankle'), byId.shinR),
      farPiece('footL', bootPlacement(), byId.footR),
      ...leftArm,
    ];

    function jointOverlap(parent, child, joint, rx, ry) {
      const layer = textureLayer();
      const context = layer.getContext('2d');
      const [x, y] = anatomicalSeeds.east[joint];
      context.beginPath();
      context.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      context.clip();
      context.drawImage(byId[parent] ?? byId[child], 0, 0);
      context.globalCompositeOperation = 'destination-over';
      context.drawImage(byId[child], 0, 0);
      return { id: parent, layer };
    }

    return [
      jointOverlap('pelvis', 'thighL', 'hipL', 9, 10),
      jointOverlap('thighL', 'shinL', 'kneeL', 8, 9),
      jointOverlap('shinL', 'footL', 'ankleL', 8, 9),
      ...far,
      ...near.filter(({ id }) => !['footL', 'upperArm', 'lowerArm'].includes(id)),
      jointOverlap('upperArm', 'lowerArm', 'elbowR', 8, 8),
      ...near.filter(({ id }) => id === 'upperArm' || id === 'lowerArm'),
    ];
  }

  function transforms(angles, points, enhanced) {
    function hinge(parent, joint, id) {
      const { x, y } = points[joint];
      return parent.translate(x, y).rotate(angles[id]).translate(-x, -y);
    }
    const torso = hinge(identity, 'lumbar', 'torso');
    const upperArm = hinge(torso, 'shoulderR', 'upperArm');
    const thighR = hinge(identity, 'hipR', 'thighR');
    const shinR = hinge(thighR, 'kneeR', 'shinR');
    const thighL = hinge(identity, 'hipL', 'thighL');
    const shinL = hinge(thighL, 'kneeL', 'shinL');
    const upperArmL = enhanced ? hinge(torso, 'shoulderL', 'upperArmL') : torso;
    const lowerArmL = enhanced ? hinge(upperArmL, 'elbowL', 'lowerArmL') : torso;
    return {
      pelvis: identity, torso, head: hinge(torso, 'neck', 'head'),
      upperArm, lowerArm: hinge(upperArm, 'elbowR', 'lowerArm'),
      upperArmL, elbowL: upperArmL, lowerArmL, handL: lowerArmL,
      thighR, shinR, footR: hinge(shinR, 'ankleR', 'footR'),
      thighL, shinL, footL: hinge(shinL, 'ankleL', 'footL'),
    };
  }

  function support(matrices, enhanced) {
    // Perfil aproximado da sola direita e ponta visível da bota esquerda.
    // A sola direita é a referência horizontal. O ponto mais baixo limita a penetração no chão.
    const projectedR = soleR.map(([x, y]) => matrices.footR.transformPoint({ x, y }));
    const leftSoleMatrix = enhanced ? matrices.footL.multiply(bootPlacement()) : matrices.footL;
    const projectedL = (enhanced ? soleR : soleL).map(([x, y]) => leftSoleMatrix.transformPoint({ x, y }));
    return identity.translate(132 - projectedR[1].x, ANCHOR[1] - Math.max(...[...projectedR, ...projectedL].map(p => p.y)));
  }

  function drawGuides(context, points, matrices, root) {
    if ($('pose-solo').checked) {
      context.strokeStyle = '#e1be82';
      context.setLineDash([4, 4]);
      line(context, 0, ANCHOR[1], SIZE, ANCHOR[1]);
      context.setLineDash([]);
      line(context, ANCHOR[0], ANCHOR[1] - 4, ANCHOR[0], ANCHOR[1] + 4);
    }
    if (!points || !$('pose-controles').checked) return;
    const owner = {
      head: 'head', neck: 'head', chest: 'torso', mid: 'torso', lumbar: 'torso', pelvis: 'pelvis',
      clavR: 'torso', shoulderR: 'upperArm', elbowR: 'lowerArm', wristR: 'lowerArm',
      clavL: 'torso', shoulderL: 'upperArmL', elbowL: 'lowerArmL', wristL: 'lowerArmL',
      hipR: 'thighR', kneeR: 'shinR', ankleR: 'footR', toeR: 'footR',
      hipL: 'thighL', kneeL: 'shinL', ankleL: 'footL', toeL: 'footL',
    };
    for (const { id, color } of controls) {
      const { x, y } = root.multiply(matrices[owner[id]]).transformPoint(points[id]);
      context.beginPath();
      context.arc(x, y, 2, 0, Math.PI * 2);
      context.fillStyle = context.strokeStyle = color;
      if (obscuredControls.east.includes(id)) context.stroke();
      else context.fill();
    }
  }

  function renderPose() {
    if (panel.hidden) return;
    if (!image.complete || image.naturalWidth !== SIZE || image.naturalHeight !== SIZE) {
      status.textContent = image.complete ? 'PNG de Leste indisponível.' : 'Carregando PNG de Leste…';
      return;
    }
    if (!pieces) {
      pieces = buildPieces();
      complementary = buildComplementary();
    }
    const enhanced = $('pose-cobertura').checked;
    const angles = Object.fromEntries([...sliders].map(([id, { input }]) => [id, Number(input.value)]));
    const points = calibration.east;
    const matrices = transforms(angles, points, enhanced);
    const root = support(matrices, enhanced);
    const resting = Object.entries(angles).every(([id, value]) =>
      value === 0 || (!enhanced && (id === 'upperArmL' || id === 'lowerArmL')));

    source.clearRect(0, 0, SIZE, SIZE);
    source.drawImage(image, 0, 0);
    frameContext.clearRect(0, 0, SIZE, SIZE);
    if (resting && animation === null) frameContext.drawImage(image, 0, 0);
    else {
      // O braço distante sempre é composto antes do tronco. Sua visibilidade
      // muda com o contorno do corpo, inclusive quando cruza a borda do colete.
      for (const { id, layer } of enhanced ? complementary : pieces) {
        frameContext.setTransform(root.multiply(matrices[id]));
        frameContext.drawImage(layer, 0, 0);
      }
      frameContext.resetTransform();
    }
    painted.clearRect(0, 0, SIZE, SIZE);
    painted.drawImage(frame, 0, 0);
    for (const [context, art] of [[gameSource, image], [gamePainted, frame]]) {
      context.clearRect(0, 0, context.canvas.width, context.canvas.height);
      context.drawImage(art, 0, 0, SIZE * GAME_SCALE, SIZE * GAME_SCALE);
    }
    drawGuides(source);
    drawGuides(painted, points, matrices, root);
    renderDiagnostic(enhanced, points, matrices, root);
  }

  function renderDiagnostic(enhanced, points, matrices, root) {
    const selection = $('pose-camada').value;
    const enabled = enhanced && $('pose-diagnostico').checked;
    $('pose-diagnostico-painel').hidden = !enabled;
    if (!enabled) return;
    const context = diagnosticContext;
    context.resetTransform();
    context.clearRect(0, 0, SIZE, SIZE);
    // Mostra os recortes no espaço da pose, antes da oclusão pelo tronco.
    const visible = diagnosticParts.filter(({ id }) => selection === 'all' || id === selection);
    for (const { id } of visible) {
      const { layer } = complementary.find(piece => piece.id === id);
      context.setTransform(root.multiply(matrices[id]));
      context.drawImage(layer, 0, 0);
    }
    for (const { id, name, pivot, bounds, color } of visible) {
      const matrix = root.multiply(matrices[id]);
      context.setTransform(matrix);
      context.strokeStyle = color;
      context.setLineDash([2, 2]);
      context.strokeRect(...bounds);
      context.setLineDash([]);
      context.resetTransform();
      const { x, y } = matrix.transformPoint(points[pivot]);
      line(context, x - 3, y, x + 3, y);
      line(context, x, y - 3, x, y + 3);
      // Junção e antebraço compartilham o pivô. Rótulos em lados opostos.
      const left = id === 'elbowL';
      context.font = '10px system-ui';
      context.textAlign = left ? 'right' : 'left';
      context.fillStyle = color;
      context.fillText(name, x + (left ? -5 : 5), y - 4);
    }
  }

  function stopDemo() {
    if (animation !== null) cancelAnimationFrame(animation);
    animation = start = null;
    $('pose-demo').setAttribute('aria-pressed', 'false');
    $('pose-demo').textContent = 'Demonstrar movimentos';
    $('pose-flexao-lenta').setAttribute('aria-pressed', 'false');
    $('pose-flexao-lenta').textContent = 'Flexão lenta do cotovelo';
  }

  function demonstrate(now) {
    start ??= now;
    const t = ((now - start) % 7400) / 7400;
    const gesture = t < 0.5 ? Math.sin(t * 2 * Math.PI) ** 2 : 0;
    const step = t >= 0.5 ? Math.sin((t - 0.5) * 2 * Math.PI) ** 2 : 0;
    const demo = {
      head: 9 * gesture - 4 * step, torso: -6 * gesture + 6 * step,
      upperArm: -25 * gesture + 10 * step, lowerArm: -29 * gesture - 6 * step,
      thighR: 6 * step, shinR: 8 * step, footR: -12 * step,
      thighL: -18 * step, shinL: 25 * step, footL: -12 * step,
      upperArmL: -20 * gesture - 18 * step, lowerArmL: -16 * gesture - 9 * step,
    };
    for (const [id, value] of Object.entries(demo)) setAngle(id, value);
    renderPose();
    animation = requestAnimationFrame(demonstrate);
  }

  function demonstrateElbow(now) {
    start ??= now;
    const time = Math.min(1, (now - start) / 12000);
    const { input } = sliders.get('lowerArmL');
    const lowest = Number(input.min);
    const highest = Number(input.max);
    const progress = (1 - Math.cos(time * 2 * Math.PI)) / 2;
    setAngle('lowerArmL', highest + (lowest - highest) * progress);
    renderPose();
    if (time < 1) animation = requestAnimationFrame(demonstrateElbow);
    else stopDemo();
  }

  function switchMode(articulated) {
    $('calibrador').hidden = articulated;
    panel.hidden = !articulated;
    $('abrir-articulacao').setAttribute('aria-pressed', articulated);
    $('abrir-calibrador').setAttribute('aria-pressed', !articulated);
    if (articulated) renderPose();
    else stopDemo();
  }

  $('abrir-articulacao').addEventListener('click', () => switchMode(true));
  $('abrir-calibrador').addEventListener('click', () => switchMode(false));
  $('pose-demo').addEventListener('click', () => {
    const active = $('pose-demo').getAttribute('aria-pressed') === 'true';
    stopDemo();
    if (active) return;
    $('pose-demo').setAttribute('aria-pressed', 'true');
    $('pose-demo').textContent = 'Pausar demonstração';
    animation = requestAnimationFrame(demonstrate);
  });
  $('pose-flexao-lenta').addEventListener('click', () => {
    const active = $('pose-flexao-lenta').getAttribute('aria-pressed') === 'true';
    stopDemo();
    if (active) return;
    for (const id of sliders.keys()) setAngle(id, id === 'upperArmL' ? -62 : 0);
    $('pose-flexao-lenta').setAttribute('aria-pressed', 'true');
    $('pose-flexao-lenta').textContent = 'Pausar flexão lenta';
    animation = requestAnimationFrame(demonstrateElbow);
  });
  $('pose-reset').addEventListener('click', () => {
    stopDemo();
    for (const id of sliders.keys()) setAngle(id, 0);
    renderPose();
  });
  const inspectionPoses = {
    rest: {},
    raised: { upperArmL: -36 },
    extended: { upperArmL: -72, lowerArmL: 8 },
    flexed: { upperArmL: -43, lowerArmL: -52 },
    compare: { upperArmL: -62, lowerArmL: -16, upperArm: -56, lowerArm: -20 },
  };
  function applyInspection(name) {
    stopDemo();
    const inspection = inspectionPoses[name];
    for (const id of sliders.keys()) setAngle(id, inspection[id] ?? 0);
    renderPose();
  }
  for (const button of $('pose-inspecoes').querySelectorAll('button')) {
    button.addEventListener('click', () => applyInspection(button.dataset.pose));
  }
  $('pose-solo').addEventListener('change', renderPose);
  $('pose-controles').addEventListener('change', renderPose);
  $('pose-diagnostico').addEventListener('change', renderPose);
  $('pose-camada').addEventListener('change', renderPose);
  $('pose-cobertura').addEventListener('change', syncCoverage);
  function syncCoverage() {
    const enhanced = $('pose-cobertura').checked;
    $('pose-legenda').textContent = (enhanced ? 'Cobertura 47A.4E' : 'Recortes 47A.3') + ' · 256 × 256 px';
    if (!enhanced && $('pose-flexao-lenta').getAttribute('aria-pressed') === 'true') stopDemo();
    $('pose-flexao-lenta').disabled = $('pose-diagnostico').disabled = !enhanced;
    for (const id of ['upperArmL', 'lowerArmL']) sliders.get(id).input.disabled = !enhanced;
    status.textContent = enhanced
      ? 'Braço esquerdo com silhuetas próprias e materiais da V2. A mão esquerda foi desenhada para a vista lateral.'
      : 'Na versão 47A.3, somente a ponta visível da bota esquerda é desenhada.';
    renderPose();
  }
  image.addEventListener('load', renderPose);
  image.addEventListener('error', renderPose);
  syncCoverage();
})();
