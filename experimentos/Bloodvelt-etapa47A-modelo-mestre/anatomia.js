'use strict';

// Coordenadas projetadas nos PNGs V2. Esquerda e direita usam os sufixos L/R do rig.
// Vistas de perfil e três quartos mantêm os pontos do lado encoberto.
const anatomicalSeeds = {
  east: {
    head: [140, 57], neck: [137, 77], chest: [136, 92], mid: [137, 108],
    lumbar: [138, 124], pelvis: [137, 142],
    clavR: [133, 81], shoulderR: [129, 89], elbowR: [126, 117], wristR: [134, 142],
    hipR: [133, 147], kneeR: [130, 180], ankleR: [128, 219], toeR: [150, 231],
    clavL: [139, 82], shoulderL: [135, 89], elbowL: [133, 115], wristL: [140, 138],
    hipL: [138, 145], kneeL: [137, 177], ankleL: [137, 205], toeL: [152, 217],
  },
  south: {
    head: [128, 57], neck: [128, 75], chest: [128, 91], mid: [128, 108],
    lumbar: [128, 124], pelvis: [128, 140],
    clavR: [117, 81], shoulderR: [107, 87], elbowR: [99, 114], wristR: [96, 141],
    hipR: [115, 145], kneeR: [111, 178], ankleR: [111, 218], toeR: [107, 232],
    clavL: [139, 81], shoulderL: [149, 87], elbowL: [156, 114], wristL: [157, 139],
    hipL: [141, 145], kneeL: [144, 177], ankleL: [144, 217], toeL: [147, 232],
  },
  southeast: {
    head: [132, 57], neck: [130, 75], chest: [130, 94], mid: [130, 109],
    lumbar: [129, 127], pelvis: [128, 143],
    clavR: [119, 82], shoulderR: [111, 89], elbowR: [104, 117], wristR: [108, 141],
    hipR: [119, 148], kneeR: [116, 179], ankleR: [115, 218], toeR: [128, 233],
    clavL: [138, 81], shoulderL: [145, 88], elbowL: [151, 109], wristL: [156, 133],
    hipL: [139, 141], kneeL: [141, 174], ankleL: [141, 209], toeL: [155, 221],
  },
};

const obscuredControls = {
  east: ['clavL', 'shoulderL', 'elbowL', 'wristL', 'hipL', 'kneeL', 'ankleL'],
  southeast: ['clavL', 'hipL'],
};
const visibleLandmarks = {
  east: ['elbowR', 'wristR', 'toeR', 'toeL'],
  south: ['elbowL', 'elbowR', 'wristL', 'wristR', 'toeL', 'toeR'],
  southeast: ['elbowR', 'wristL', 'wristR', 'toeL', 'toeR'],
};
