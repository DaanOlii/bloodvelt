'use strict';

function modularPoseMatrices(skeleton, angles) {
  const identity = new DOMMatrix();
  const result = {};
  for (const [id, parent, x, y] of skeleton) {
    const base = parent ? result[parent] : identity;
    result[id] = base.translate(x, y).rotate(angles[id] ?? 0).translate(-x, -y);
  }
  return result;
}

function renderModularSurface(context, size, parts, matrices, ground, overlay) {
  if (context.canvas.width !== size || context.canvas.height !== size) {
    context.canvas.width = context.canvas.height = size;
  }
  context.resetTransform();
  context.clearRect(0, 0, size, size);
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = 'high';
  const device = new DOMMatrix().scale(size / SIZE);
  const projection = device.multiply(ground);
  for (const { id, texture } of parts) {
    context.setTransform(projection.multiply(matrices[id]));
    context.drawImage(texture, 0, 0);
  }
  if (overlay) overlay(context, device, ground);
  context.resetTransform();
}
