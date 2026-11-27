// Vista 2D de respaldo, en SVG. Mismos datos, mismos pasos, mismas teclas.
//
// Se usa cuando no hay WebGL, cuando se pierde el contexto, o cuando se fuerza
// con V. No es un dibujo distinto: es el mismo circuito visto de frente, con los
// mismos rótulos y los mismos sellos, para que la sustentación no dependa de
// que la tarjeta gráfica del salón colabore.

import { ORIGENES } from '../datos/tema.js';
import { CICLO_RF01, COMPONENTES_RF01, num, numMil } from '../datos/cifras.js';

const W = 1180, H = 760;

// Reparto: el circuito vive en la banda central y las cuatro fichas van a las
// esquinas, unidas a su punto por una línea guía. Así ninguna ficha tapa un
// componente ni a otra ficha, que es lo que pasaba cuando cada una se colocaba
// junto a su marca.
const CAJA_W = 322, CAJA_H = 196;

const CAJA = {
  compresor:   { cx: 250, cy: 470, r: 72,  forma: 'circulo' },
  condensador: { x: 390, y: 190, w: 400, h: 100, forma: 'serpentin' },
  valvula:     { cx: 930, cy: 470, r: 62,  forma: 'valvula' },
  evaporador:  { x: 420, y: 500, w: 380, h: 100, forma: 'serpentin' },
};

// Dónde se escribe el nombre de cada componente, lejos de las fichas.
// Dónde va el nombre de cada componente. Las coordenadas están elegidas para
// que ningún nombre se salga del lienzo ni caiga encima de una ficha: el del
// compresor se escribe sobre él y alineado a la izquierda, no a su izquierda,
// porque ahí no cabía.
const NOMBRE = {
  compresor:   { x: 30,  y: 344, anchor: 'start' },
  condensador: { x: 590, y: 140, anchor: 'middle' },
  valvula:     { x: 930, y: 352, anchor: 'middle' },
  evaporador:  { x: 610, y: 638, anchor: 'middle' },
};

const PUNTO = {
  p1: { x: 370, y: 550 },
  p2: { x: 250, y: 320 },
  p3: { x: 930, y: 320 },
  p4: { x: 868, y: 550 },
};

// Las cuatro esquinas, una por punto.
const FICHA = {
  p2: { x: 22,            y: 20 },
  p3: { x: W - CAJA_W - 22, y: 20 },
  p1: { x: 22,            y: H - CAJA_H - 20 },
  p4: { x: W - CAJA_W - 22, y: H - CAJA_H - 20 },
};

const TRAMOS = [
  { lado: 'baja', d: 'M 420 550 L 322 550' },                 // evaporador -> compresor
  { lado: 'alta', d: 'M 250 398 L 250 240 L 390 240' },       // compresor -> condensador
  { lado: 'alta', d: 'M 790 240 L 930 240 L 930 408' },       // condensador -> válvula
  { lado: 'baja', d: 'M 930 532 L 930 550 L 800 550' },       // válvula -> evaporador
];

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function crear2D(contenedor) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.setAttribute('class', 'svg2d');
  contenedor.appendChild(svg);

  function serpentin(c, color) {
    const n = 7, paso = c.w / n;
    let d = `M ${c.x} ${c.y + c.h / 2}`;
    for (let i = 0; i < n; i++) {
      const x0 = c.x + i * paso;
      const arriba = i % 2 === 0;
      d += ` L ${x0 + paso * 0.5} ${arriba ? c.y + 10 : c.y + c.h - 10}` +
           ` L ${x0 + paso} ${c.y + c.h / 2}`;
    }
    return `<path d="${d}" fill="none" stroke="${color}" stroke-width="9"
             stroke-linejoin="round" stroke-linecap="round"/>`;
  }

  function dibujarComponente(id, tema) {
    const c = CAJA[id];
    const meta = COMPONENTES_RF01.find(k => k.id === id);
    const alta = id === 'condensador' || id === 'valvula';
    const color = alta ? tema.alta : tema.baja;
    let cuerpo = '';
    if (c.forma === 'circulo') {
      cuerpo = `<circle cx="${c.cx}" cy="${c.cy}" r="${c.r}"
                 fill="${tema.metal}" stroke="${tema.metalOscuro}" stroke-width="5"/>
                <path d="M ${c.cx - 26} ${c.cy - 30} l 44 30 l -44 30 z"
                 fill="${tema.metalOscuro}"/>`;
    } else if (c.forma === 'valvula') {
      cuerpo = `<path d="M ${c.cx - 40} ${c.cy - 40} L ${c.cx + 40} ${c.cy + 40}
                 L ${c.cx + 40} ${c.cy - 40} L ${c.cx - 40} ${c.cy + 40} Z"
                 fill="${tema.metal}" stroke="${tema.metalOscuro}" stroke-width="5"/>
                <rect x="${c.cx - 10}" y="${c.cy - 70}" width="20" height="30" rx="5"
                 fill="${tema.metalOscuro}"/>`;
    } else {
      cuerpo = `<rect x="${c.x - 14}" y="${c.y - 8}" width="${c.w + 28}" height="${c.h + 16}"
                 rx="10" fill="${tema.aislante}" stroke="${tema.metalOscuro}" stroke-width="4"/>` +
               serpentin(c, color);
    }
    const o = ORIGENES[meta.origen] || ORIGENES.nd;
    const n = NOMBRE[id];
    // En el sello solo cabe el primer tramo de la fuente; el texto completo va
    // en el <title>, que el navegador enseña al pasar el ratón. Cortar es
    // preferible a que se salga del lienzo.
    const fuenteCorta = meta.fuente.split(',')[0];
    return cuerpo +
      `<text class="svg2d__nombre" x="${n.x}" y="${n.y}" text-anchor="${n.anchor}"
        fill="${tema.texto}">${esc(meta.nombre)}</text>` +
      `<text class="svg2d__sello" x="${n.x}" y="${n.y + 36}" text-anchor="${n.anchor}"
        fill="${tema.textoTenue}"><title>${esc(o.ayuda + ' · ' + meta.fuente)}</title>` +
      `${esc(o.etiqueta + ' · ' + fuenteCorta)}</text>`;
  }

  function dibujarPunto(id, tema) {
    const p = PUNTO[id], f = FICHA[id];
    const d = CICLO_RF01.puntos[Number(id.slice(1)) - 1];
    const color = d.lado === 'alta' ? tema.alta : tema.baja;
    const o = ORIGENES[CICLO_RF01.origen];
    // la línea guía sale del borde de la ficha que mira al punto
    const gx = p.x > f.x + CAJA_W / 2 ? f.x + CAJA_W : f.x;
    const gy = f.y + CAJA_H / 2;
    return `<line x1="${gx}" y1="${gy}" x2="${p.x}" y2="${p.y}" stroke="${color}"
             stroke-width="4" opacity="0.65"/>
      <circle cx="${p.x}" cy="${p.y}" r="15" fill="${color}"
       stroke="${tema.fondo3d}" stroke-width="5"/>
      <rect x="${f.x}" y="${f.y}" width="${CAJA_W}" height="${CAJA_H}" rx="12"
       fill="${tema.tarjeta}"/>
      <rect x="${f.x}" y="${f.y}" width="10" height="${CAJA_H}" rx="5" fill="${color}"/>
      <text class="svg2d__rot-t" x="${f.x + 26}" y="${f.y + 44}" fill="${tema.tarjetaTexto}">Punto ${d.n}</text>
      <text class="svg2d__rot-d" x="${f.x + 26}" y="${f.y + 88}" fill="${tema.tarjetaTexto}">${numMil(d.P, 1)} kPa</text>
      <text class="svg2d__rot-d" x="${f.x + 26}" y="${f.y + 128}" fill="${tema.tarjetaTexto}">${num(d.T, 2)} °C</text>
      <text class="svg2d__rot-d" x="${f.x + 26}" y="${f.y + 168}" fill="${tema.tarjetaTexto}">${numMil(d.h, 3)} kJ/kg</text>
      <text class="svg2d__rot-s" x="${f.x + CAJA_W - 16}" y="${f.y + 30}" text-anchor="end"
       fill="${tema.tarjetaTenue}">${esc(o.etiqueta)}</text>`;
  }

  return {
    /** Dibuja el paso. `visible` decide si la vista 2D está en uso. */
    pintar(entrada, tema) {
      const { paso, escena, pendiente } = entrada;
      if (pendiente) {
        svg.innerHTML =
          `<rect width="${W}" height="${H}" fill="${tema.fondo3d}"/>
           <text class="svg2d__nombre" x="${W / 2}" y="${H / 2}" text-anchor="middle"
            fill="${tema.textoTenue}">${esc(escena.pendiente)}</text>`;
        return;
      }
      const tubos = TRAMOS.map(t =>
        `<path d="${t.d}" fill="none" stroke="${t.lado === 'alta' ? tema.alta : tema.baja}"
          stroke-width="11" stroke-linejoin="round" stroke-linecap="round"/>`).join('');
      const comps = Object.keys(CAJA).map(id => dibujarComponente(id, tema)).join('');
      const puntos = (paso.muestra?.puntos || [])
        .map(i => dibujarPunto('p' + (i + 1), tema)).join('');
      svg.innerHTML =
        `<rect width="${W}" height="${H}" fill="${tema.fondo3d}"/>` +
        tubos + comps + puntos +
        // El rótulo fijo va abajo y al centro, en la franja que las fichas de
        // las esquinas dejan libre. Que la vista es de respaldo ya lo dice el
        // distintivo de la esquina superior, así que aquí no se repite.
        (escena.rotuloFijo
          ? `<rect x="352" y="${H - 80}" width="476" height="74" rx="12"
               fill="${tema.tarjeta}"/>
             <text class="svg2d__fijo" x="590" y="${H - 48}" text-anchor="middle"
               fill="${tema.tarjetaTexto}">${esc(CICLO_RF01.titulo)}</text>
             <text class="svg2d__fijo-s" x="590" y="${H - 16}" text-anchor="middle"
               fill="${tema.tarjetaTenue}">presiones absolutas · calculado, ${esc(CICLO_RF01.fuente)}</text>`
          : '');
    },
    svg,
  };
}
