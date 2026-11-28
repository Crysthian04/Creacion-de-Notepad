// Escena 5: el cierre. Cuatro placas, una por escena del recorrido, y la línea
// de para qué sirve el modelo.
//
// No hay ninguna cifra aquí: lo que se dice es de dónde salió cada cosa y para
// qué se usa. La línea del uso lleva el sello «propuesta del grupo», porque es
// una propuesta nuestra y no un dato del sitio.

import * as THREE from 'three';

/** Las cuatro escenas del recorrido, en orden. */
const PLACAS = [
  { id: 'p1', n: 1 }, { id: 'p2', n: 2 }, { id: 'p3', n: 3 }, { id: 'p4', n: 4 },
];
const PASO = 1.9;

export function crearEscena5() {
  const raiz = new THREE.Group();
  raiz.name = 'escena5';

  const mats = {
    placa: new THREE.MeshStandardMaterial({ roughness: 0.75, metalness: 0.05 }),
    placaFoco: new THREE.MeshStandardMaterial({ roughness: 0.6, metalness: 0.1 }),
    canto: new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0.3 }),
  };

  const placas = {};
  PLACAS.forEach((p, i) => {
    const g = new THREE.Group();
    g.position.set((i - (PLACAS.length - 1) / 2) * PASO, 1.5, 0);
    const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.05, 0.22), mats.placa);
    cuerpo.castShadow = true;
    cuerpo.receiveShadow = true;
    g.add(cuerpo);
    // Un canto de color abajo: las placas se leen como fichas, no como cajas.
    const canto = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.14, 0.24), mats.canto);
    canto.position.y = -0.58;
    g.add(canto);
    raiz.add(g);
    placas[p.id] = { grupo: g, cuerpo };
  });

  const anclas = {};
  PLACAS.forEach((p, i) => {
    anclas[p.id] = new THREE.Vector3(
      (i - (PLACAS.length - 1) / 2) * PASO, 2.25, 0);
  });
  anclas.uso = new THREE.Vector3(0, 0.55, 0.4);

  let foco = new Set();

  return {
    raiz, anclas,

    zona(id, camara, ancho, alto) {
      const p = placas[id];
      if (!p) return null;
      const c = new THREE.Box3().setFromObject(p.grupo);
      const v = new THREE.Vector3();
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const e of [c.min, c.max, new THREE.Vector3(c.min.x, c.max.y, c.max.z),
                       new THREE.Vector3(c.max.x, c.min.y, c.min.z)]) {
        v.copy(e).project(camara);
        const px = (v.x * 0.5 + 0.5) * ancho, py = (-v.y * 0.5 + 0.5) * alto;
        x0 = Math.min(x0, px); x1 = Math.max(x1, px);
        y0 = Math.min(y0, py); y1 = Math.max(y1, py);
      }
      return { x: x0, y: y0, w: x1 - x0, h: y1 - y0, id };
    },

    aplicarTema(tema) {
      mats.placa.color.set(tema.aislante);
      mats.placaFoco.color.set(tema.foco);
      mats.canto.color.set(tema.baja);
      for (const [id, p] of Object.entries(placas)) {
        p.cuerpo.material = foco.has(id) ? mats.placaFoco : mats.placa;
      }
    },

    mostrar(muestra = {}) {
      foco = new Set(muestra.foco || []);
      const hasta = muestra.hasta == null ? PLACAS.length : muestra.hasta;
      PLACAS.forEach((p, i) => {
        placas[p.id].grupo.visible = i < hasta;
        placas[p.id].cuerpo.material = foco.has(p.id) ? mats.placaFoco : mats.placa;
      });
    },

    actualizar() { /* el cierre no se mueve */ },

    dispose() {
      raiz.traverse(o => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) (Array.isArray(o.material) ? o.material : [o.material])
          .forEach(x => x.dispose());
      });
    },
  };
}
