// Los rótulos que van ENCIMA del 3D. Se dibujan en HTML, no en el lienzo, para
// que el texto salga nítido y con el tamaño exacto del diseño (>= 36 px).
//
// Reglas del prompt que este módulo hace cumplir:
//   - como máximo 4-5 rótulos a la vez;
//   - cada rótulo con cifras lleva su SELLO de origen;
//   - si un valor no existe, dice «no disponible», no se rellena.

import * as THREE from 'three';
import { ORIGENES } from '../datos/tema.js';

const MAX_ROTULOS = 5;

export function crearRotulos(capa) {
  const vivos = new Map();
  const v = new THREE.Vector3();

  function nodo(r) {
    const el = document.createElement('div');
    el.className = 'rotulo' + (r.lado ? ' rotulo--' + r.lado : '');
    const o = ORIGENES[r.origen] || ORIGENES.nd;
    const lineas = (r.lineas || []).map(t => `<span class="rotulo__dato">${t}</span>`).join('');
    el.innerHTML =
      `<span class="rotulo__hilo"></span>` +
      `<span class="rotulo__punta"></span>` +
      `<span class="rotulo__caja">` +
        `<span class="rotulo__titulo">${r.titulo}</span>` +
        lineas +
        `<span class="sello" title="${o.ayuda}${r.fuente ? ' · ' + r.fuente : ''}">` +
          `${o.etiqueta}${r.fuente ? ' · ' + r.fuente : ''}</span>` +
      `</span>`;
    return el;
  }

  return {
    /** Declara qué rótulos existen en este paso. */
    definir(lista) {
      const quiero = (lista || []).slice(0, MAX_ROTULOS);
      if ((lista || []).length > MAX_ROTULOS) {
        console.warn(`[rotulos] el paso pide ${lista.length}; se muestran ${MAX_ROTULOS}. ` +
                     'Lo que no cabe va al guion de operación, no a la pantalla.');
      }
      const ids = new Set(quiero.map(r => r.id));
      for (const [id, reg] of vivos) {
        if (!ids.has(id)) { reg.el.remove(); vivos.delete(id); }
      }
      for (const r of quiero) {
        if (!vivos.has(r.id)) {
          const el = nodo(r);
          capa.appendChild(el);
          vivos.set(r.id, { el, r });
        }
      }
      return quiero.length;
    },

    /**
     * Recoloca cada rótulo sobre su ancla 3D.
     *
     * No basta con proyectar: la caja tiene un tamaño y, si se deja donde cae,
     * se sale del lienzo o se encabalga con la vecina. Aquí se hacen tres cosas,
     * en este orden:
     *   1. se proyecta el ancla y se decide a qué lado abre la caja;
     *   2. se empuja la caja dentro del área visible, dejando libre la banda de
     *      abajo a la izquierda, donde vive el rótulo fijo de la escena;
     *   3. si dos cajas se solapan, la de abajo baja hasta despegarse.
     * El hilo que une la caja con su punto se dibuja después, para que se siga
     * viendo a qué se refiere aunque la caja se haya movido.
     */
    colocar(camara, anclas, ancho, alto, protegidas = []) {
      const MARGEN = 14;
      const ZONA_FIJA = { x: 0, y: alto - 130, w: ancho * 0.56, h: 130 };
      const cajas = [];

      for (const [id, reg] of vivos) {
        const a = anclas[id];
        if (!a) { reg.el.style.display = 'none'; continue; }
        v.copy(a).project(camara);
        const px = (v.x * 0.5 + 0.5) * ancho;
        const py = (-v.y * 0.5 + 0.5) * alto;
        const dentro = v.z < 1 && px > -260 && px < ancho + 260 &&
                       py > -160 && py < alto + 160;
        reg.el.style.display = dentro ? '' : 'none';
        if (!dentro) continue;

        const caja = reg.el.querySelector('.rotulo__caja');
        const w = caja.offsetWidth || 300;
        const h = caja.offsetHeight || 150;
        const izq = px > ancho * 0.56;
        reg.el.classList.toggle('rotulo--izq', izq);

        // posición que tendría la esquina de la caja sin corregir
        let cx = izq ? px - 22 - w : px + 22;
        let cy = py - 26;

        cajas.push({ reg, px, py, cx, cy, w, h });
      }

      // Encajar: primero dentro del área y fuera del rótulo fijo, después
      // despegar las que se solapen, y AL FINAL volver a encajar. El orden
      // importa: si el despegue va el último, puede devolver una caja encima
      // del rótulo fijo, que es justo lo que se quería evitar.
      const choca = (c, z) => c.cx < z.x + z.w && z.x < c.cx + c.w &&
                              c.cy < z.y + z.h && z.y < c.cy + c.h;
      const encajar = c => {
        c.cx = Math.max(MARGEN, Math.min(c.cx, ancho - c.w - MARGEN));
        c.cy = Math.max(MARGEN, Math.min(c.cy, alto - c.h - MARGEN));
        if (c.cy + c.h > ZONA_FIJA.y && c.cx < ZONA_FIJA.x + ZONA_FIJA.w) {
          c.cy = Math.max(MARGEN, ZONA_FIJA.y - c.h - 10);
        }
        // Apartarse de lo que el paso pide no tapar: el componente del que se
        // está hablando tiene que verse mientras se habla de él.
        for (const z of protegidas) {
          if (!z || !choca(c, z)) continue;
          const opciones = [
            { cx: z.x + z.w + 16, cy: c.cy },
            { cx: z.x - c.w - 16, cy: c.cy },
            { cx: c.cx, cy: z.y + z.h + 16 },
            { cx: c.cx, cy: z.y - c.h - 16 },
          ].filter(o => o.cx >= MARGEN && o.cx + c.w <= ancho - MARGEN &&
                        o.cy >= MARGEN && o.cy + c.h <= alto - MARGEN &&
                        !(o.cy + c.h > ZONA_FIJA.y && o.cx < ZONA_FIJA.x + ZONA_FIJA.w));
          if (!opciones.length) continue;
          // la que menos mueva el rótulo respecto a donde estaba
          opciones.sort((a, b) =>
            (Math.abs(a.cx - c.cx) + Math.abs(a.cy - c.cy)) -
            (Math.abs(b.cx - c.cx) + Math.abs(b.cy - c.cy)));
          c.cx = opciones[0].cx; c.cy = opciones[0].cy;
        }
      };
      for (const c of cajas) encajar(c);

      cajas.sort((a, b) => a.cy - b.cy);
      for (let paso = 0; paso < 2; paso++) {
        for (let i = 0; i < cajas.length; i++) {
          for (let j = i + 1; j < cajas.length; j++) {
            const a = cajas[i], b = cajas[j];
            const chocan = a.cx < b.cx + b.w && b.cx < a.cx + a.w &&
                           a.cy < b.cy + b.h && b.cy < a.cy + a.h;
            if (!chocan) continue;
            // se separan en horizontal si hay sitio: mueve menos la vista que
            // apilarlas, y deja el circuito visible entre las dos
            const aIzq = a.cx + a.w / 2 < b.cx + b.w / 2;
            const destino = aIzq ? a.cx + a.w + 16 : a.cx - b.w - 16;
            if (destino >= MARGEN && destino + b.w <= ancho - MARGEN) b.cx = destino;
            else b.cy = a.cy + a.h + 14;
            encajar(b);
          }
        }
      }

      for (const c of cajas) {
        c.reg.el.style.transform = `translate(${c.px}px, ${c.py}px)`;
        const caja = c.reg.el.querySelector('.rotulo__caja');
        // la caja se posiciona respecto al punto, así que el desplazamiento se
        // expresa en relación a él
        caja.style.left = (c.cx - c.px) + 'px';
        caja.style.right = 'auto';
        caja.style.top = (c.cy - c.py) + 'px';
        // el hilo del punto a la caja
        const hilo = c.reg.el.querySelector('.rotulo__hilo');
        const dx = (c.cx + (c.cx > c.px ? 0 : c.w)) - c.px;
        const dy = (c.cy + c.h / 2) - c.py;
        const largo = Math.hypot(dx, dy);
        hilo.style.width = largo + 'px';
        hilo.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`;
      }
    },

    limpiar() {
      for (const [, reg] of vivos) reg.el.remove();
      vivos.clear();
    },
  };
}
