// Fusión de geometrías estáticas en una sola: lo mismo que
// BufferGeometryUtils.mergeGeometries de three.js, reducido a lo que usa este
// modelo (posición, normal y uv). three.js r184 se incrusta sin sus «addons»
// salvo OrbitControls, así que se hace aquí en unas líneas.
//
// Cada geometría tiene que llegar ya colocada (con `applyMatrix4`). El
// resultado se dibuja en UNA llamada con un solo material.

import * as THREE from 'three';

export function fusionar(geometrias) {
  const partes = geometrias.map(g => (g.index ? g.toNonIndexed() : g));
  const nombres = ['position', 'normal', 'uv', 'color']
    .filter(n => partes.every(g => g.getAttribute(n)));
  const salida = new THREE.BufferGeometry();
  for (const n of nombres) {
    const tam = partes[0].getAttribute(n).itemSize;
    const total = partes.reduce((s, g) => s + g.getAttribute(n).count * tam, 0);
    const datos = new Float32Array(total);
    let o = 0;
    for (const g of partes) {
      const a = g.getAttribute(n);
      datos.set(a.array.subarray(0, a.count * tam), o);
      o += a.count * tam;
    }
    salida.setAttribute(n, new THREE.BufferAttribute(datos, tam));
  }
  salida.computeBoundingBox();
  salida.computeBoundingSphere();
  return salida;
}

/** Una caja de ancho × alto × fondo colocada en (x, y, z), lista para fusionar. */
export function cajaEn(ancho, alto, fondo, x, y, z) {
  const g = new THREE.BoxGeometry(ancho, alto, fondo);
  g.translate(x, y, z);
  return g;
}
