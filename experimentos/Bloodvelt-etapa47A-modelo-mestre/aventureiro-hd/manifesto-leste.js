'use strict';

const aventureiroLeste = (() => {
  const density = 4;
  const orientation = 'Leste, olhando para a direita; lado anatômico direito próximo da câmera';
  const categories = {
    corpo: 'Corpo', cabelo: 'Cabelo', vestimentas: 'Vestimentas', armaduras: 'Armaduras',
    acessorios: 'Acessórios', mochilas: 'Mochilas', armas: 'Armas',
  };
  const attachments = {
    head: 'Cabeça', neck: 'Pescoço', chest: 'Tronco', pelvis: 'Pelve',
    shoulderL: 'Braço superior esquerdo', elbowL: 'Antebraço esquerdo', wristL: 'Mão esquerda',
    hipL: 'Coxa esquerda', kneeL: 'Canela esquerda', ankleL: 'Pé esquerdo',
    shoulderR: 'Braço superior direito', elbowR: 'Antebraço direito', wristR: 'Mão direita',
    hipR: 'Coxa direita', kneeR: 'Canela direita', ankleR: 'Pé direito',
  };
  // Caixa em pixels da célula lógica [x, y, largura, altura]. Margens de
  // sobreposição em pixels do PNG [proximal, distal], incluídas na dimensão.
  // A arte das camadas deve respeitar a caixa comum para que os pivôs coincidam.
  const sheets = [
    ['corpo', 'cabeca', 'head', 170, [119, 38, 40, 40], [16, 16]],
    ['corpo', 'pescoco', 'neck', 140, [124, 64, 28, 28], [16, 16]],
    ['corpo', 'tronco', 'chest', 100, [109, 72, 51, 73], [20, 24]],
    ['corpo', 'pelve', 'pelvis', 72, [112, 123, 49, 39], [24, 20]],
    ['corpo', 'braco_superior_e', 'shoulderL', 27, [118, 76, 32, 50], [16, 16]],
    ['corpo', 'antebraco_e', 'elbowL', 32, [117, 106, 35, 43], [16, 12]],
    ['corpo', 'mao_e', 'wristL', 37, [128, 131, 29, 35], [12, 0]],
    ['corpo', 'coxa_e', 'hipL', 42, [119, 135, 36, 55], [20, 16]],
    ['corpo', 'canela_e', 'kneeL', 47, [121, 167, 33, 50], [16, 16]],
    ['corpo', 'pe_e', 'ankleL', 52, [122, 196, 40, 31], [16, 0]],
    ['corpo', 'coxa_d', 'hipR', 62, [111, 136, 37, 56], [20, 16]],
    ['corpo', 'canela_d', 'kneeR', 67, [112, 171, 35, 61], [16, 16]],
    ['corpo', 'pe_d', 'ankleR', 70, [112, 208, 47, 37], [16, 0]],
    ['corpo', 'braco_superior_d', 'shoulderR', 200, [109, 75, 39, 53], [16, 16]],
    ['corpo', 'antebraco_d', 'elbowR', 218, [108, 108, 40, 47], [16, 12]],
    ['corpo', 'mao_d', 'wristR', 240, [119, 135, 34, 35], [12, 0]],
    ['cabelo', 'cabelo_atras', 'head', 158, [114, 35, 46, 44], [12, 0]],
    ['cabelo', 'cabelo_frente', 'head', 177, [114, 35, 46, 44], [12, 0]],
    ['vestimentas', 'camisa_tronco', 'chest', 106, [106, 71, 57, 76], [20, 24], 'traje'],
    ['vestimentas', 'colete', 'chest', 115, [106, 71, 57, 76], [16, 20], 'traje'],
    ['vestimentas', 'manga_e', 'shoulderL', 29, [116, 75, 36, 53], [16, 16], 'traje'],
    ['vestimentas', 'manga_d', 'shoulderR', 205, [108, 74, 42, 56], [16, 16], 'traje'],
    ['vestimentas', 'calca_pelve', 'pelvis', 76, [110, 123, 53, 41], [24, 20], 'traje'],
    ['vestimentas', 'calca_coxa_e', 'hipL', 44, [118, 134, 39, 58], [20, 16], 'traje'],
    ['vestimentas', 'calca_coxa_d', 'hipR', 64, [110, 135, 39, 58], [20, 16], 'traje'],
    ['vestimentas', 'calca_canela_e', 'kneeL', 49, [120, 166, 36, 53], [16, 16], 'traje'],
    ['vestimentas', 'calca_canela_d', 'kneeR', 69, [111, 170, 38, 63], [16, 16], 'traje'],
    ['vestimentas', 'bota_e', 'ankleL', 55, [118, 186, 45, 43], [24, 0], 'traje'],
    ['vestimentas', 'bota_d', 'ankleR', 78, [108, 194, 53, 52], [24, 0], 'traje'],
    ['vestimentas', 'cinto_e_bolsa', 'pelvis', 135, [109, 122, 55, 40], [12, 0], 'traje'],
    ['armaduras', 'peitoral', 'chest', 121, [103, 69, 63, 80], [16, 20], 'armadura'],
    ['armaduras', 'ombreira_e', 'shoulderL', 30, [112, 72, 47, 40], [16, 8], 'armadura'],
    ['armaduras', 'ombreira_d', 'shoulderR', 211, [103, 70, 54, 44], [16, 8], 'armadura'],
    ['armaduras', 'bracadeira_e', 'elbowL', 35, [116, 106, 39, 46], [12, 12], 'armadura'],
    ['armaduras', 'bracadeira_d', 'elbowR', 223, [107, 107, 43, 51], [12, 12], 'armadura'],
    ['acessorios', 'cachecol_atras', 'neck', 94, [113, 63, 50, 48], [16, 0], 'cachecol'],
    ['acessorios', 'cachecol_frente', 'neck', 151, [113, 63, 50, 48], [16, 0], 'cachecol'],
    ['mochilas', 'mochila_e_rolo', 'chest', 12, [87, 62, 61, 71], [16, 0], 'mochila'],
    ['mochilas', 'alca_e', 'chest', 119, [105, 70, 57, 69], [16, 12], 'mochila'],
    ['mochilas', 'alca_d', 'chest', 124, [105, 70, 57, 69], [16, 12], 'mochila'],
    ['armas', 'arma_mao_d', 'wristR', 236, [90, 119, 118, 100], [12, 0], 'arma'],
  ];
  const parts = sheets.map(([category, name, joint, layer, box, overlap, item]) => {
    const [x, y, width, height] = box;
    const [jointX, jointY] = anatomicalSeeds.east[joint];
    return {
      id: name, file: category + '/' + name + '_leste.png', category, item,
      dimensions: [width * density, height * density], orientation, joint,
      attachment: attachments[joint],
      pivot: [(jointX - x) * density, (jointY - y) * density],
      layer, overlap,
    };
  }).sort((a, b) => a.layer - b.layer);

  return {
    direction: 'east', sourceDensity: density, categories, parts,
    slots: [
      ['vestimentas', 'traje', 'Traje original', true],
      ['armaduras', 'armadura', 'Conjunto de armadura', false],
      ['acessorios', 'cachecol', 'Cachecol', true],
      ['mochilas', 'mochila', 'Mochila com alças', false],
      ['armas', 'arma', 'Arma de mão direita', false],
    ],
  };
})();
