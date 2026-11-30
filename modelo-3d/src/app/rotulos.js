// Los rótulos que van ENCIMA del 3D. Se dibujan en HTML, no en el lienzo, para
// que el texto salga nítido y con el tamaño exacto del diseño (>= 36 px).
//
// Reglas del prompt que este módulo hace cumplir:
//   - como máximo 4-5 rótulos a la vez;
//   - cada rótulo con cifras lleva su SELLO de origen;
//   - si un valor no existe, dice «no disponible», no se rellena.

import * as THREE from 'three';
import { ORIGENES } from '../datos/tema.js';
import { duro } from '../datos/cifras.js';

const MAX_ROTULOS = 5;

export function crearRotulos(capa) {
  const vivos = new Map();
  const v = new THREE.Vector3();
  // C10 · B: qué tarjetas se enseñan. Una tarjeta plegada deja solo su punto
  // (el círculo); un clic en el punto la abre o la cierra (lo decide main.js).
  let verTarjeta = () => true;
  let alPunto = null;
  capa.addEventListener('click', ev => {
    const pt = ev.target.closest('.rotulo__punta');
    if (!pt || !alPunto) return;
    const el = pt.closest('.rotulo');
    if (el && el.dataset.id) { ev.stopPropagation(); alPunto(el.dataset.id); }
  });

  function nodo(r) {
    const el = document.createElement('div');
    el.className = 'rotulo' + (r.lado ? ' rotulo--' + r.lado : '') + (r.ancho ? ' rotulo--ancho' : '');
    el.dataset.id = r.id;
    const o = ORIGENES[r.origen] || ORIGENES.nd;
    const lineas = (r.lineas || [])
      .map(t => `<span class="rotulo__dato">${duro(t)}</span>`).join('') +
      // `chips` (C7 · E): una línea con su muestra de color, para leyendas.
      // Seguidas y partiendo línea donde haga falta: una por renglón hacía la
      // leyenda de siete clases más alta que la zona libre.
      (r.chips && r.chips.length
        ? `<span class="rotulo__dato rotulo__chips">` + r.chips
            .map(c => `<span class="rotulo__chipt"><i class="rotulo__chip" ` +
                      `style="background:${c.color}"></i>${duro(c.texto)}</span>`).join('') +
          `</span>`
        : '') +
      (r.pie || []).map(t => `<span class="rotulo__dato">${duro(t)}</span>`).join('');
    // El sello se parte solo por « · »; dentro de cada trozo, «tabla 3.1» y
    // «anexo A» van con espacio duro.
    const fuente = r.fuente ? ' · ' + duro(r.fuente) : '';
    el.innerHTML =
      `<span class="rotulo__hilo"></span>` +
      `<span class="rotulo__punta"></span>` +
      `<span class="rotulo__caja">` +
        `<span class="rotulo__titulo">${duro(r.titulo)}</span>` +
        lineas +
        `<span class="sello" title="${o.ayuda}${fuente}">` +
          `${o.etiqueta}${fuente}</span>` +
      `</span>`;
    return el;
  }

  return {
    /** C10 · B: `fn(id)` dice si la tarjeta de ese rótulo se enseña. */
    tarjetas(fn) { verTarjeta = fn || (() => true); },
    /** C10 · B: qué hacer al pulsar un punto (recibe el id del rótulo). */
    alPulsarPunto(fn) { alPunto = fn; },
    /** Para las pruebas: los ids vivos y si su tarjeta está a la vista. */
    estado() {
      return [...vivos].map(([id, reg]) => ({ id, punto: reg.el.style.display !== 'none',
        tarjeta: reg.el.style.display !== 'none' && !reg.el.classList.contains('rotulo--plegado') }));
    },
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
        // Mismo id con otro contenido (la cámara de congelados es «Cámara de
        // congelados» en un paso y «Sin alarma» en el siguiente): se rehace.
        // Antes se reutilizaba la tarjeta vieja y el texto no cambiaba.
        const viejo = vivos.get(r.id);
        if (viejo && JSON.stringify(viejo.r) !== JSON.stringify(r)) {
          viejo.el.remove(); vivos.delete(r.id);
        }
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
    colocar(camara, anclas, ancho, alto, protegidas = [], vedadas = []) {
      const MARGEN = 14;
      // Zonas donde NINGUNA caja puede quedarse: el rótulo fijo de la escena y,
      // desde la distribución «escenario completo», el panel flotante y la
      // franja, que están encima del 3D y taparían cualquier rótulo que caiga
      // debajo.
      // La lista llega entera desde fuera (panel, franja y rótulo fijo): sus
      // posiciones se leen del DOM, que es donde están de verdad. Antes la del
      // rótulo fijo iba escrita a mano aquí y al moverlo dejó de coincidir.
      const VEDADAS = vedadas.filter(Boolean);
      const cajas = [];
      const soloPuntos = [];          // C10 · B: los de las tarjetas plegadas

      for (const [id, reg] of vivos) {
        const a = anclas[id];
        if (!a) { reg.el.style.display = 'none'; continue; }
        v.copy(a).project(camara);
        const px = (v.x * 0.5 + 0.5) * ancho;
        const py = (-v.y * 0.5 + 0.5) * alto;
        // Un punto que cae debajo de la BARRA (la zona vedada pegada arriba)
        // no señala nada visible: pasa solo mientras la cámara viaja entre
        // pasos, y el punto quedaba encima de los botones. Se esconde.
        const bajoLaBarra = VEDADAS.some(z => z.y <= 1 &&
          px >= z.x && px <= z.x + z.w && py >= z.y && py <= z.y + z.h);
        const dentro = v.z < 1 && px > -260 && px < ancho + 260 &&
                       py > -160 && py < alto + 160 && !bajoLaBarra;
        reg.el.style.display = dentro ? '' : 'none';
        if (!dentro) continue;
        // C10 · B: plegada, solo el punto; no ocupa sitio ni empuja a nadie.
        const plegada = !verTarjeta(id);
        reg.el.classList.toggle('rotulo--plegado', plegada);
        if (plegada) {
          reg.el.style.transform = `translate(${px}px, ${py}px)`;
          soloPuntos.push({ px, py });
          continue;
        }

        const caja = reg.el.querySelector('.rotulo__caja');
        const w = caja.offsetWidth || 300;
        const h = caja.offsetHeight || 150;
        // Por defecto la caja abre hacia el lado con más sitio. Un rótulo puede
        // forzarlo con `lado: 'der'` o `'izq'`: en la línea de tiempo, el hito
        // de la derecha tiene que abrir a la derecha o se pone encima del
        // anterior y el orden deja de leerse.
        // `lado: 'arriba'` saca la caja AL CIELO, centrada sobre su punto y
        // unida a él por el hilo: es lo que pide un edificio ancho y bajo, en
        // el que cualquier caja a un costado se le echa encima a la fachada.
        const arriba = reg.r.lado === 'arriba';
        const forzado = reg.r.lado === 'der' ? false : reg.r.lado === 'izq' ? true : null;
        const izq = forzado === null ? px > ancho * 0.56 : forzado;
        reg.el.classList.toggle('rotulo--izq', izq && !arriba);

        // posición que tendría la esquina de la caja sin corregir
        let cx = arriba ? px - w / 2 : izq ? px - 22 - w : px + 22;
        let cy = arriba ? py - 46 - h : py - 26;

        cajas.push({ reg, px, py, cx, cy, w, h, lado: reg.r.lado || null });
      }

      // Encajar: primero dentro del área y fuera del rótulo fijo, después
      // despegar las que se solapen, y AL FINAL volver a encajar. El orden
      // importa: si el despegue va el último, puede devolver una caja encima
      // del rótulo fijo, que es justo lo que se quería evitar.
      const choca = (c, z) => c.cx < z.x + z.w && z.x < c.cx + c.w &&
                              c.cy < z.y + z.h && z.y < c.cy + c.h;
      const libre = c => !VEDADAS.some(z => choca(c, z));
      const encajar = c => {
        c.cx = Math.max(MARGEN, Math.min(c.cx, ancho - c.w - MARGEN));
        c.cy = Math.max(MARGEN, Math.min(c.cy, alto - c.h - MARGEN));
        // Salir de cada zona vedada por el lado que menos mueva la caja y que
        // la deje dentro del lienzo.
        for (const z of VEDADAS) {
          if (!choca(c, z)) continue;
          // Con el lado forzado no se cruza el punto: antes, al salir del
          // panel, la caja acababa al otro lado de su propio punto.
          const salidas = [
            ...(c.lado === 'der' ? [] : [{ cx: z.x - c.w - 12, cy: c.cy }]),
            ...(c.lado === 'izq' ? [] : [{ cx: z.x + z.w + 12, cy: c.cy }]),
            { cx: c.cx, cy: z.y - c.h - 12 },
            // Bajar también vale para una caja de cielo: la barra de arriba es
            // zona vedada y la única salida es hacia abajo. Quedarse escondida
            // debajo de la barra es peor que bajar un poco. Lo que sí evita
            // una caja de cielo es que la EMPUJE hacia abajo otra tarjeta: eso
            // se decide en el despegue, que la aparta de lado.
            { cx: c.cx, cy: z.y + z.h + 12 },
          ].filter(o => o.cx >= MARGEN && o.cx + c.w <= ancho - MARGEN &&
                        o.cy >= MARGEN && o.cy + c.h <= alto - MARGEN);
          if (!salidas.length) continue;
          salidas.sort((a, b) =>
            (Math.abs(a.cx - c.cx) + Math.abs(a.cy - c.cy)) -
            (Math.abs(b.cx - c.cx) + Math.abs(b.cy - c.cy)));
          c.cx = salidas[0].cx; c.cy = salidas[0].cy;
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
                        libre({ ...c, cx: o.cx, cy: o.cy }));
          if (!opciones.length) continue;
          // la que menos mueva el rótulo respecto a donde estaba
          opciones.sort((a, b) =>
            (Math.abs(a.cx - c.cx) + Math.abs(a.cy - c.cy)) -
            (Math.abs(b.cx - c.cx) + Math.abs(b.cy - c.cy)));
          c.cx = opciones[0].cx; c.cy = opciones[0].cy;
        }
      };
      for (const c of cajas) encajar(c);

      // Despegar las que se solapen. Se colocan de arriba abajo y cada una
      // busca el primer sitio libre: debajo de la que estorba, encima, a su
      // derecha o a su izquierda, y se queda con el que menos la mueva. Antes
      // se empujaba solo una vez y, con el panel y la franja vedados, dos
      // fichas podían quedarse una encima de otra; lo canta `capturas.mjs`.
      cajas.sort((a, b) => a.cy - b.cy);
      const solapa = (a, b) => a.cx < b.cx + b.w && b.cx < a.cx + a.w &&
                               a.cy < b.cy + b.h && b.cy < a.cy + a.h;
      const colocadas = [];
      for (const c of cajas) {
        for (let intento = 0; intento < 8; intento++) {
          const choque = colocadas.find(o => solapa(c, o));
          if (!choque) break;
          // La caja que pidió cielo se aparta DE LADO; las demás, primero
          // hacia abajo, que es lo que menos las mueve de su punto.
          const aLados = [{ cx: choque.cx + choque.w + 14, cy: c.cy },
                          { cx: choque.cx - c.w - 14, cy: c.cy }];
          const candidatos = c.lado === 'arriba'
            ? [...aLados, { cx: c.cx, cy: choque.cy - c.h - 14 }]
            : [
            { cx: c.cx, cy: choque.cy + choque.h + 14 },
            { cx: c.cx, cy: choque.cy - c.h - 14 },
            // Mover en horizontal solo si el rótulo no tiene lado forzado.
            ...(c.lado === 'der' || c.lado === 'izq' ? [] : aLados),
          ].filter(o => o.cx >= MARGEN && o.cx + c.w <= ancho - MARGEN &&
                        o.cy >= MARGEN && o.cy + c.h <= alto - MARGEN &&
                        libre({ ...c, cx: o.cx, cy: o.cy }) &&
                        !colocadas.some(o2 => solapa({ ...c, cx: o.cx, cy: o.cy }, o2)));
          if (!candidatos.length) {
            // Nada libre del todo: al menos salir de encima de la que estorba.
            const abajo = choque.cy + choque.h + 14;
            if (c.lado === 'arriba') c.cx = Math.max(MARGEN, choque.cx - c.w - 14);
            else if (abajo + c.h <= alto - MARGEN) c.cy = abajo;
            else c.cy = Math.max(MARGEN, choque.cy - c.h - 14);
            encajar(c);
            break;
          }
          candidatos.sort((a, b) =>
            (Math.abs(a.cx - c.cx) + Math.abs(a.cy - c.cy)) -
            (Math.abs(b.cx - c.cx) + Math.abs(b.cy - c.cy)));
          c.cx = candidatos[0].cx; c.cy = candidatos[0].cy;
        }
        colocadas.push(c);
      }

      // Ninguna caja puede quedarse encima de un punto de anclaje: ni del suyo
      // ni del de otro rótulo. El punto se come una letra y deja de verse de
      // qué cuelga cada caja. La auditoría de C3 lo encontró en «placa no
      // legible» y en «Minuto 0»; `capturas.mjs` lo comprueba desde entonces.
      const RADIO = 13;
      const puntas = [...cajas, ...soloPuntos].map(c => ({ x: c.px - RADIO, y: c.py - RADIO,
                                                         w: RADIO * 2, h: RADIO * 2 }));
      const sobrePunta = (cx, cy, c) => puntas.some(p =>
        cx < p.x + p.w && p.x < cx + c.w && cy < p.y + p.h && p.y < cy + c.h);
      const sobreOtra = (cx, cy, c) => cajas.some(o => o !== c &&
        cx < o.cx + o.w && o.cx < cx + c.w && cy < o.cy + o.h && o.cy < cy + c.h);
      for (const c of cajas) {
        if (!sobrePunta(c.cx, c.cy, c)) continue;
        // Las salidas se calculan también RESPECTO AL PUNTO QUE ESTORBA: con
        // tres rótulos juntos, moverse solo respecto al propio no basta.
        const estorban = puntas.filter(p =>
          c.cx < p.x + p.w && p.x < c.cx + c.w && c.cy < p.y + p.h && p.y < c.cy + c.h);
        const abajoVale = c.lado !== 'arriba';
        const salidas = [
          ...(c.lado === 'izq' ? [] : [{ cx: c.px + 22, cy: c.cy }]),
          ...(c.lado === 'der' ? [] : [{ cx: c.px - 22 - c.w, cy: c.cy }]),
          ...(abajoVale ? [{ cx: c.cx, cy: c.py + 24 }] : []),
          { cx: c.cx, cy: c.py - 24 - c.h },
          ...(abajoVale ? [{ cx: c.cx, cy: c.cy + c.h + 16 }] : []),
          { cx: c.cx, cy: c.cy - c.h - 16 },
          ...estorban.flatMap(p => [
            { cx: p.x + p.w + 14, cy: c.cy }, { cx: p.x - c.w - 14, cy: c.cy },
            { cx: c.cx, cy: p.y + p.h + 14 }, { cx: c.cx, cy: p.y - c.h - 14 },
          ]),
        ].filter(o => o.cx >= MARGEN && o.cx + c.w <= ancho - MARGEN &&
                      o.cy >= MARGEN && o.cy + c.h <= alto - MARGEN &&
                      libre({ ...c, cx: o.cx, cy: o.cy }) &&
                      !sobreOtra(o.cx, o.cy, c) && !sobrePunta(o.cx, o.cy, c));
        if (!salidas.length) continue;
        salidas.sort((a, b) =>
          (Math.abs(a.cx - c.cx) + Math.abs(a.cy - c.cy)) -
          (Math.abs(b.cx - c.cx) + Math.abs(b.cy - c.cy)));
        c.cx = salidas[0].cx; c.cy = salidas[0].cy;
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
        // Con la caja en el cielo el hilo sale del CENTRO DE SU BASE y baja
        // hasta el punto; de lado, de la cara que mira al punto.
        const porArriba = c.lado === 'arriba' && c.cy + c.h <= c.py;
        const dx = porArriba ? (c.cx + c.w / 2) - c.px
                             : (c.cx + (c.cx > c.px ? 0 : c.w)) - c.px;
        const dy = porArriba ? (c.cy + c.h) - c.py : (c.cy + c.h / 2) - c.py;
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
