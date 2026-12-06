'use strict';

// Marcos dos recortes da 47C.2 com os ajustes de composição da 47C.3.
// No par [pivô, extremidade], os pontos estão em pixels do PNG fornecido.
const escalaGrupoCabeca = 0.92;
const corpoAventureiroLeste = {
  anchors: {
    head: [137, 61], neck: [136, 78], chest: [136, 93], mid: [137, 109],
    lumbar: [137, 125], pelvis: [136, 141],
    clavR: [132, 87], shoulderR: [125, 93], elbowR: [124, 120], wristR: [133, 147],
    clavL: [138, 87], shoulderL: [135, 93], elbowL: [134, 118], wristL: [139, 143],
    hipR: [130, 146], kneeR: [132, 182], ankleR: [127, 225], toeR: [151, 237],
    hipL: [137, 145], kneeL: [140, 181], ankleL: [136, 220], toeL: [158, 231],
  },
  pieces: {
    cabeca: { pivot: [74, 77], scale: 0.226 * escalaGrupoCabeca, fadeBottom: [130, 153] },
    pescoco: { pivot: [55, 65], scale: 0.197, layer: 95, fadeTop: [11, 29], fadeBottom: [76, 98] },
    tronco: { pivot: [101, 90], scale: 0.224, fadeTop: [24, 55], fadeBottom: [226, 268] },
    pelve: { pivot: [101, 66], scale: 0.199, fadeTop: [4, 47], fadeBottom: [133, 153] },
    braco_superior_d: { pivot: [82, 53], tip: [53, 182], next: 'elbowR', fadeBottom: [188, 208] },
    antebraco_d: { pivot: [48, 32], tip: [119, 157], next: 'wristR', fadeTop: [5, 37] },
    mao_d: { pivot: [41, 21], scale: 0.160, angle: -2, fadeTop: [4, 32] },
    braco_superior_e: { pivot: [50, 52], tip: [107, 171], next: 'elbowL', fadeBottom: [181, 196] },
    antebraco_e: { pivot: [92, 30], tip: [40, 144], next: 'wristL', fadeTop: [4, 34] },
    mao_e: { pivot: [84, 23], scale: 0.151, angle: -29, fadeTop: [4, 31] },
    coxa_d: { pivot: [75, 32], tip: [91, 198], next: 'kneeR', fadeTop: [4, 17] },
    canela_d: { pivot: [86, 30], tip: [55, 213], next: 'ankleR', fadeTop: [6, 47] },
    pe_d: { pivot: [56, 64], scale: 0.212, fadeTop: [10, 42] },
    coxa_e: { pivot: [90, 32], tip: [65, 197], next: 'kneeL', fadeTop: [4, 17] },
    canela_e: { pivot: [53, 25], tip: [70, 175], next: 'ankleL', fadeTop: [4, 43] },
    pe_e: { pivot: [44, 52], scale: 0.191, fadeTop: [8, 36] },
    cabelo_atras: { pivot: [105, 102], scale: 0.208 * escalaGrupoCabeca },
    cabelo_frente: { pivot: [90, 100], scale: 0.213 * escalaGrupoCabeca },
  },
};
