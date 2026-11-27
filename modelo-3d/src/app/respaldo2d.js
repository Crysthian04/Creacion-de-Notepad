// Vista 2D de respaldo, en SVG. Mismos datos, mismos pasos, mismas teclas.
//
// Se usa cuando no hay WebGL, cuando se pierde el contexto, o cuando se fuerza
// con V. No es un dibujo distinto: es el mismo circuito visto de frente, con
// los mismos rótulos y los mismos sellos, para que la sustentación no dependa
// de que la tarjeta gráfica del salón colabore.
//
// REPARTO (revisado tras la auditoría de C1)
// Las cuatro fichas van a las esquinas y el circuito ocupa la franja central,
// que queda libre de arriba abajo entre ellas. Los nombres de los componentes
// van donde no pasa ninguna tubería: el del condensador arriba, el del
// evaporador abajo, y los del compresor y la válvula DENTRO del lazo, a
// alturas distintas. El rótulo fijo va en el hueco del centro del lazo.
// `scripts/capturas.mjs` comprueba que nada de esto se cruce.

import { ORIGENES } from '../datos/tema.js';
import { CICLO_RF01, COMPONENTES_RF01, AVISO_ENFRIADORA, num, numMil } from '../datos/cifras.js';

const W = 1180, H = 760;
const FW = 316, FH = 210;          // ficha de un punto

// REPARTO
// Las cuatro fichas ocupan las esquinas: x 22..338 y 842..1158. El circuito
// vive ENTERO en la columna central (x 348..832), así que ninguna ficha puede
// taparlo. Los cuatro tramos de tubería son verticales; los tramos
// horizontales son los propios serpentines del condensador y del evaporador.
const IZQ = 400, DER = 780, ARR = 222, ABA = 572;

const CAJA = {
  compresor:   { cx: IZQ, cy: 400, r: 52, forma: 'compresor' },
  condensador: { x: IZQ, y: 190, w: DER - IZQ, h: 64, forma: 'serpentin' },
  valvula:     { cx: DER, cy: 400, r: 44, forma: 'valvula' },
  evaporador:  { x: IZQ, y: 540, w: DER - IZQ, h: 64, forma: 'serpentin' },
};

// Los nombres, en sitios por los que no pasa ninguna tubería. Tres van DENTRO
// del lazo, alineados a la izquierda desde x = 410: así ninguno alcanza el
// montante izquierdo (x = 390) ni el derecho (x = 790). El del evaporador va
// debajo, en la banda libre entre las dos fichas de abajo.
const NOMBRE = {
  condensador: { x: 590, y: 290, anchor: 'middle' },
  compresor:   { x: 480, y: 390, anchor: 'start' },
  valvula:     { x: 740, y: 470, anchor: 'end' },
  evaporador:  { x: 590, y: 676, anchor: 'middle' },
};

const PUNTO = {
  p1: { x: IZQ, y: 520 },   // succión, antes del compresor
  p2: { x: IZQ, y: 300 },   // descarga, después del compresor
  p3: { x: DER, y: 300 },   // líquido, a la salida del condensador
  p4: { x: DER, y: 520 },   // tras la válvula
};

const FICHA = {
  p2: { x: 22,          y: 16 },
  p3: { x: W - FW - 22, y: 16 },
  p1: { x: 22,          y: H - FH - 16 },
  p4: { x: W - FW - 22, y: H - FH - 16 },
};

// El rótulo fijo, en la banda de arriba que queda libre entre las dos fichas
// superiores. No cabe dentro del lazo: su primera línea mide 420 unidades y el
// hueco entre montantes es de 400, así que allí cruzaba las tuberías.
const FIJO = { x: 350, y: 16, w: 480, h: 134 };
const FIJO_LINEAS = [
  { txt: null, clase: 'svg2d__fijo',   dy: 44 },   // el título, de CICLO_RF01
  { txt: 'presiones absolutas',        clase: 'svg2d__fijo-s', dy: 84 },
  { txt: null,                         clase: 'svg2d__fijo-s', dy: 116 },  // el origen
];

const TRAMOS = [
  { lado: 'baja', d: `M ${IZQ} ${ABA} L ${IZQ} 452` },   // evaporador → compresor
  { lado: 'alta', d: `M ${IZQ} 348 L ${IZQ} ${ARR}` },   // compresor → condensador
  { lado: 'alta', d: `M ${DER} ${ARR} L ${DER} 356` },   // condensador → válvula
  { lado: 'baja', d: `M ${DER} 444 L ${DER} ${ABA}` },   // válvula → evaporador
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
      d += ` L ${x0 + paso * 0.5} ${arriba ? c.y + 8 : c.y + c.h - 8}` +
           ` L ${x0 + paso} ${c.y + c.h / 2}`;
    }
    return `<path d="${d}" fill="none" stroke="${color}" stroke-width="8"
             stroke-linejoin="round" stroke-linecap="round"/>`;
  }

  function dibujarComponente(id, tema) {
    const c = CAJA[id];
    const meta = COMPONENTES_RF01.find(k => k.id === id);
    const alta = id === 'condensador' || id === 'valvula';
    const color = alta ? tema.alta : tema.baja;
    let cuerpo = '';
    if (c.forma === 'compresor') {
      // Símbolo de compresor: círculo con un trapecio que se estrecha hacia la
      // descarga. Un triángulo se leía como un botón de reproducir.
      const { cx, cy, r } = c;
      cuerpo = `<circle class="svg2d__forma" data-que="compresor" cx="${cx}" cy="${cy}" r="${r}"
                 fill="${tema.metal}" stroke="${tema.metalOscuro}" stroke-width="5"/>
                <path d="M ${cx - 40} ${cy + 34} L ${cx + 40} ${cy + 34}
                         L ${cx + 22} ${cy - 34} L ${cx - 22} ${cy - 34} Z"
                 fill="${tema.metalOscuro}"/>`;
    } else if (c.forma === 'valvula') {
      const { cx, cy } = c;
      cuerpo = `<path class="svg2d__forma" data-que="válvula" d="M ${cx - 36} ${cy - 36} L ${cx + 36} ${cy + 36}
                 L ${cx + 36} ${cy - 36} L ${cx - 36} ${cy + 36} Z"
                 fill="${tema.metal}" stroke="${tema.metalOscuro}" stroke-width="5"/>
                <rect x="${cx - 9}" y="${cy - 62}" width="18" height="26" rx="5"
                 fill="${tema.metalOscuro}"/>`;
    } else {
      cuerpo = `<rect class="svg2d__forma" data-que="${id}" x="${c.x - 14}" y="${c.y - 8}"
                 width="${c.w + 28}" height="${c.h + 16}"
                 rx="10" fill="${tema.aislante}" stroke="${tema.metalOscuro}" stroke-width="4"/>` +
               serpentin(c, color);
    }
    const o = ORIGENES[meta.origen] || ORIGENES.nd;
    const n = NOMBRE[id];
    const fuenteCorta = meta.fuente.split(',')[0];
    return cuerpo +
      `<text class="svg2d__nombre" x="${n.x}" y="${n.y}" text-anchor="${n.anchor}"
        fill="${tema.texto}">${esc(meta.corto || meta.nombre)}</text>` +
      `<text class="svg2d__sello" x="${n.x}" y="${n.y + 36}" text-anchor="${n.anchor}"
        fill="${tema.textoTenue}"><title>${esc(o.ayuda + ' · ' + meta.fuente)}</title>` +
      `${esc(o.etiqueta + ' · ' + fuenteCorta)}</text>`;
  }

  function dibujarPunto(id, tema) {
    const p = PUNTO[id], f = FICHA[id];
    const d = CICLO_RF01.puntos[Number(id.slice(1)) - 1];
    const color = d.lado === 'alta' ? tema.alta : tema.baja;
    const o = ORIGENES[CICLO_RF01.origen];
    const gx = p.x > f.x + FW / 2 ? f.x + FW : f.x;
    const gy = f.y + FH / 2;
    // El sello va DEBAJO de los tres valores: arriba a la derecha se montaba
    // sobre «Punto N».
    return `<line x1="${gx}" y1="${gy}" x2="${p.x}" y2="${p.y}" stroke="${color}"
             stroke-width="4" opacity="0.6"/>
      <circle cx="${p.x}" cy="${p.y}" r="15" fill="${color}"
       stroke="${tema.fondo3d}" stroke-width="5"/>
      <rect class="svg2d__bloque" data-que="ficha ${id}" x="${f.x}" y="${f.y}"
       width="${FW}" height="${FH}" rx="12" fill="${tema.tarjeta}"/>
      <rect x="${f.x}" y="${f.y}" width="10" height="${FH}" rx="5" fill="${color}"/>
      <text class="svg2d__rot-t" x="${f.x + 26}" y="${f.y + 40}" fill="${tema.tarjetaTexto}">Punto ${d.n}</text>
      <text class="svg2d__rot-d" x="${f.x + 26}" y="${f.y + 82}" fill="${tema.tarjetaTexto}">${numMil(d.P, 1)} kPa</text>
      <text class="svg2d__rot-d" x="${f.x + 26}" y="${f.y + 120}" fill="${tema.tarjetaTexto}">${num(d.T, 2)} °C</text>
      <text class="svg2d__rot-d" x="${f.x + 26}" y="${f.y + 158}" fill="${tema.tarjetaTexto}">${numMil(d.h, 3)} kJ/kg</text>
      <text class="svg2d__rot-s" x="${f.x + 26}" y="${f.y + 194}" fill="${tema.tarjetaTenue}"><title>${esc(o.ayuda + ' · ' + CICLO_RF01.fuente)}</title>${esc(o.etiqueta)}</text>`;
  }

  // --- escena 4: la enfriadora, esquemática -------------------------------
  // Sin WebGL el diagnóstico tiene que seguir funcionando. Las dos tarjetas son
  // HTML y funcionan solas; aquí se dibuja la máquina para que la pantalla no
  // quede vacía, con el componente señalado en ámbar y los sensores
  // encendidos. Los números NO están aquí: están en las tarjetas.
  // La escena 4 usa su propio lienzo, VERTICAL: su zona mide 714 x 960 y con el
  // viewBox apaisado de la escena 1 el dibujo se encogía a menos de la mitad.
  // La banda de arriba se deja libre: ahí aparece el aviso de «no hay WebGL».
  // Los nombres son los cortos: los largos («Evaporador de carcasa y tubos») se
  // salían del lienzo de 760 unidades.
  const W4 = 760, H4 = 1090;
  const I4 = 210, D4 = 560, A4 = 330, B4 = 870;   // montantes y travesaños
  const COMP4 = {
    compresor:   { nombre: 'Compresor' },
    condensador: { nombre: 'Condensador' },
    valvula:     { nombre: 'Válvula' },
    evaporador:  { nombre: 'Evaporador' },
  };
  const NOMBRE4 = {
    condensador: { x: 385, y: 295, anchor: 'middle' },
    compresor:   { x: 290, y: 552, anchor: 'start' },
    valvula:     { x: 480, y: 660, anchor: 'end' },
    evaporador:  { x: 385, y: 952, anchor: 'middle' },
  };
  const FIJO4 = { x: 40, y: 980, w: 680, h: 96 };
  // Dónde cae cada sensor en este esquema.
  const SENSOR4 = {
    P_suc: [I4, 740], T_suc: [I4, 700], P_des: [I4, 460], T_des: [I4, 420],
    T_ev_out: [300, B4], T_liq: [D4, 430],
    I_avg: [I4 - 80, 580], W_elec: [I4 - 80, 626],
    T_agua_in_ev: [470, B4 + 52], T_agua_out_ev: [300, B4 + 52],
    V_agua_ev: [385, B4 + 52],
    T_air_in_cd: [385, 410], T_air_out_cd: [385, 250],
  };

  function pintar4(tema, fdd) {
    svg.setAttribute('viewBox', `0 0 ${W4} ${H4}`);
    const marcados = new Set((fdd && fdd.marca) || []);
    const encendidos = (fdd && fdd.encendidos) || new Set();
    const col = id => marcados.has(id) ? tema.alarma : tema.metal;
    const tubo = (d, lado) =>
      `<path class="svg2d__tubo" d="${d}" fill="none"
        stroke="${lado === 'alta' ? tema.alta : tema.baja}"
        stroke-width="12" stroke-linecap="round"/>`;
    const tubos =
      tubo(`M ${I4} ${B4} L ${I4} 618`, 'baja') +      // evaporador → compresor
      tubo(`M ${I4} 502 L ${I4} ${A4}`, 'alta') +      // compresor → condensador
      tubo(`M ${D4} ${A4} L ${D4} 512`, 'alta') +      // condensador → válvula
      tubo(`M ${D4} 608 L ${D4} ${B4}`, 'baja');       // válvula → evaporador
    const cuerpos =
      `<circle class="svg2d__forma" data-que="compresor" cx="${I4}" cy="560" r="58"
        fill="${col('compresor')}" stroke="${tema.metalOscuro}" stroke-width="5"/>
       <path d="M ${I4 - 42} 594 L ${I4 + 42} 594 L ${I4 + 24} 526 L ${I4 - 24} 526 Z"
        fill="${tema.metalOscuro}"/>
       <rect class="svg2d__forma" data-que="condensador" x="${I4 - 14}" y="${A4 - 40}"
        width="${D4 - I4 + 28}" height="80" rx="10"
        fill="${col('condensador')}" stroke="${tema.metalOscuro}" stroke-width="4"/>
       <rect class="svg2d__forma" data-que="evaporador" x="${I4 - 14}" y="${B4 - 42}"
        width="${D4 - I4 + 28}" height="84" rx="42"
        fill="${col('evaporador')}" stroke="${tema.metalOscuro}" stroke-width="4"/>
       <path class="svg2d__forma" data-que="válvula"
        d="M ${D4 - 36} 524 L ${D4 + 36} 596 L ${D4 + 36} 524 L ${D4 - 36} 596 Z"
        fill="${col('valvula')}" stroke="${tema.metalOscuro}" stroke-width="5"/>`;
    const nombres = Object.entries(NOMBRE4).map(([id, n]) =>
      `<text class="svg2d__nombre" x="${n.x}" y="${n.y}" text-anchor="${n.anchor}"
        fill="${tema.texto}">${esc(COMP4[id].nombre)}</text>`).join('');
    const puntos = Object.entries(SENSOR4).map(([k, [x, y]]) => {
      const on = encendidos.has(k);
      return `<circle cx="${x}" cy="${y}" r="${on ? 14 : 9}"
               fill="${on ? tema.alarma : tema.textoTenue}"
               stroke="${tema.fondo3d}" stroke-width="3"><title>${esc(k)}</title></circle>`;
    }).join('');
    const fijo =
      `<rect class="svg2d__bloque" data-que="rótulo fijo" x="${FIJO4.x}" y="${FIJO4.y}"
        width="${FIJO4.w}" height="${FIJO4.h}" rx="12" fill="${tema.tarjeta}"/>
       <text class="svg2d__fijo" x="${FIJO4.x + FIJO4.w / 2}" y="${FIJO4.y + 40}"
        text-anchor="middle" fill="${tema.tarjetaTexto}">Enfriadora de 100 TR, R-134a</text>
       <text class="svg2d__fijo-s" x="${FIJO4.x + FIJO4.w / 2}" y="${FIJO4.y + 76}"
        text-anchor="middle" fill="${tema.tarjetaTenue}">simulada; no es el equipo del KFC</text>`;
    svg.innerHTML = `<rect width="${W4}" height="${H4}" fill="${tema.fondo3d}"/>` +
                    tubos + cuerpos + nombres + fijo + puntos;
  }

  return {
    /** Dibuja el paso. `fdd` es el estado de la escena 4, si toca. */
    pintar(entrada, tema, fdd) {
      const { paso, escena, pendiente } = entrada;
      if (!pendiente && escena.n === 4) { pintar4(tema, fdd); return; }
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      if (pendiente) {
        svg.innerHTML =
          `<rect width="${W}" height="${H}" fill="${tema.fondo3d}"/>
           <text class="svg2d__nombre" x="${W / 2}" y="${H / 2}" text-anchor="middle"
            fill="${tema.textoTenue}">${esc(escena.pendiente)}</text>`;
        return;
      }
      const tubos = TRAMOS.map(t =>
        `<path class="svg2d__tubo" d="${t.d}" fill="none"
          stroke="${t.lado === 'alta' ? tema.alta : tema.baja}"
          stroke-width="11" stroke-linejoin="round" stroke-linecap="round"/>`).join('');
      const comps = Object.keys(CAJA).map(id => dibujarComponente(id, tema)).join('');
      const puntos = (paso.muestra?.puntos || [])
        .map(i => dibujarPunto('p' + (i + 1), tema)).join('');
      const cx = FIJO.x + FIJO.w / 2;
      // El título entero mide 562 unidades y la banda da 492, así que se parte
      // por la coma: «Congelador RF-01 + EV-02» y, debajo, el refrigerante.
      const [equipo, refri] = CICLO_RF01.titulo.split(', ');
      const lineas = [
        [equipo, 'svg2d__fijo', 46, tema.tarjetaTexto],
        [`${refri || CICLO_RF01.refrigerante} · presiones absolutas`,
         'svg2d__fijo-s', 84, tema.tarjetaTenue],
        [`calculado · ${CICLO_RF01.fuente}`, 'svg2d__fijo-s', 116, tema.tarjetaTenue],
      ];
      const fijo = escena.rotuloFijo
        ? `<rect class="svg2d__bloque" data-que="rótulo fijo" x="${FIJO.x}" y="${FIJO.y}"
             width="${FIJO.w}" height="${FIJO.h}" rx="12" fill="${tema.tarjeta}"/>` +
          lineas.map(([t, c, dy, col]) =>
            `<text class="${c}" x="${cx}" y="${FIJO.y + dy}" text-anchor="middle"
              fill="${col}">${esc(t)}</text>`).join('')
        : '';
      svg.innerHTML = `<rect width="${W}" height="${H}" fill="${tema.fondo3d}"/>` +
                      tubos + comps + fijo + puntos;
    },
    svg,
  };
}
