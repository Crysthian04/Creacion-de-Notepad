// Vista 2D de respaldo, en SVG. Mismos datos, mismos pasos, mismas teclas.
//
// Se usa cuando no hay WebGL, cuando se pierde el contexto, o cuando se fuerza
// con V. No es un dibujo distinto: es el mismo circuito visto de frente, con
// los mismos rótulos y los mismos sellos, para que la sustentación no dependa
// de que la tarjeta gráfica del salón colabore.
//
// REPARTO (revisado tras la auditoría de C2)
// Las cuatro fichas van a las esquinas y el circuito ocupa la franja central,
// que queda libre de arriba abajo entre ellas. Los nombres de los componentes
// van donde no pasa ninguna tubería: el del condensador arriba, el del
// evaporador abajo, y los del compresor y la válvula DENTRO del lazo, a
// alturas distintas. `scripts/capturas.mjs` comprueba que nada se cruce.
//
// Al subir las letras a 42-44 unidades para que lleguen a los 24 px en la
// captura, el rótulo fijo dejó de caber en el hueco entre las dos fichas de
// arriba (su primera línea mide 545 unidades y el hueco daba 504, medido con
// measureText). El lienzo tenía holgura vertical de sobra -- 1180 x 760 se
// dibuja a k = 0,61, limitado por el ancho, y a esa escala caben 1040 unidades
// de alto --, así que el lienzo pasa a 1180 x 900, el rótulo fijo ocupa una
// banda propia a todo lo ancho de arriba, y las fichas y el circuito bajan.

import { ORIGENES } from '../datos/tema.js';
import { PLANO } from '../datos/plano.js';
import { DESPUES } from '../datos/respuesta.js';
import { ESCENAS } from '../datos/guion.js';
import { CICLO_RF01, COMPONENTES_RF01, AVISO_ENFRIADORA, num, numMil } from '../datos/cifras.js';

// La ficha mide 360 de ancho porque la entalpía más larga, «353,825 kJ/kg»,
// no cabía en 316 (medido con measureText, no calculado a ojo).
const W = 1180, H = 900;
const FW = 360, FH = 268;          // ficha de un punto

// REPARTO
// Las cuatro fichas ocupan las esquinas: x 22..338 y 842..1158. El circuito
// vive ENTERO en la columna central (x 348..832), así que ninguna ficha puede
// taparlo. Los cuatro tramos de tubería son verticales; los tramos
// horizontales son los propios serpentines del condensador y del evaporador.
const IZQ = 400, DER = 780, ARR = 300, ABA = 650;

const CAJA = {
  compresor:   { cx: IZQ, cy: 478, r: 52, forma: 'compresor' },
  condensador: { x: IZQ, y: 268, w: DER - IZQ, h: 64, forma: 'serpentin' },
  valvula:     { cx: DER, cy: 478, r: 44, forma: 'valvula' },
  evaporador:  { x: IZQ, y: 618, w: DER - IZQ, h: 64, forma: 'serpentin' },
};

// Los nombres, en sitios por los que no pasa ninguna tubería. Tres van DENTRO
// del lazo, alineados a la izquierda desde x = 410: así ninguno alcanza el
// montante izquierdo (x = 390) ni el derecho (x = 790). El del evaporador va
// debajo, en la banda libre entre las dos fichas de abajo.
// Los sellos miden hasta 410 unidades y el hueco del lazo da 380, así que los
// nombres del compresor y de la válvula salen del lazo, cada uno al lado de su
// cuerpo, en la franja libre entre las fichas de arriba y las de abajo
// (y = 452 a 578). Dentro del lazo quedan solo el condensador y el evaporador,
// que van centrados y tienen el ancho entero.
const NOMBRE = {
  condensador: { x: 590, y: 384, anchor: 'middle' },
  compresor:   { x: 330, y: 468, anchor: 'end' },
  valvula:     { x: 836, y: 468, anchor: 'start' },
  evaporador:  { x: 590, y: 754, anchor: 'middle' },
};

const PUNTO = {
  p1: { x: IZQ, y: 598 },   // succión, antes del compresor
  p2: { x: IZQ, y: 378 },   // descarga, después del compresor
  p3: { x: DER, y: 378 },   // líquido, a la salida del condensador
  p4: { x: DER, y: 598 },   // tras la válvula
};

const FICHA = {
  p2: { x: 22,          y: 152 },
  p3: { x: W - FW - 22, y: 152 },
  p1: { x: 22,          y: H - FH - 22 },
  p4: { x: W - FW - 22, y: H - FH - 22 },
};

// El rótulo fijo, en una banda propia a todo lo ancho de arriba. Dentro del
// lazo no cabe (la primera línea mide 545 unidades y el hueco entre montantes
// da 400) y entre las dos fichas de arriba tampoco (el hueco da 504).
const FIJO = { x: 22, y: 16, w: W - 44, h: 120 };

// Cada tramo acaba en el borde del cuerpo al que llega: el compresor es un
// círculo de r = 52 centrado en y = 478 (426 arriba, 530 abajo) y el rombo de
// la válvula llega de 442 a 514. Al bajar el circuito 78 unidades estos
// extremos se quedaron en su sitio y los dos tramos de alta desaparecían
// detrás del condensador; se ve en la captura, no lo detecta ninguna medida.
const TRAMOS = [
  { lado: 'baja', d: `M ${IZQ} ${ABA} L ${IZQ} 530` },   // evaporador → compresor
  { lado: 'alta', d: `M ${IZQ} 426 L ${IZQ} ${ARR}` },   // compresor → condensador
  { lado: 'alta', d: `M ${DER} ${ARR} L ${DER} 434` },   // condensador → válvula
  { lado: 'baja', d: `M ${DER} 522 L ${DER} ${ABA}` },   // válvula → evaporador
];

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function crear2D(contenedor) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  // C10 · B6: las tarjetas de los puntos se pliegan igual que en el 3D.
  let verTarjeta = () => true;
  // El lienzo 2D ocupa la pantalla entera, igual que el 3D: sus unidades SON
  // las del diseño de 1920 x 1080. El dibujo de cada escena se coloca dentro de
  // la ZONA LIBRE que dejan el panel flotante y la franja, con un solo
  // `translate` + `scale`; así el panel nunca se le pone encima.
  svg.setAttribute('viewBox', '0 0 1920 1080');
  svg.setAttribute('class', 'svg2d');
  contenedor.appendChild(svg);

  // Zona libre por defecto, por si nadie la pasa: la pantalla menos un margen.
  let libre = { x: 24, y: 24, w: 1872, h: 1032 };

  /** Envuelve el dibujo de ancho x alto para que quepa centrado en la zona. */
  function encajar(ancho, alto, dentro) {
    const s = Math.min(libre.w / ancho, libre.h / alto);
    const tx = libre.x + (libre.w - ancho * s) / 2;
    const ty = libre.y + (libre.h - alto * s) / 2;
    return `<g transform="translate(${tx.toFixed(2)} ${ty.toFixed(2)}) ` +
           `scale(${s.toFixed(4)})">${dentro}</g>`;
  }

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
      // El sello va en dos líneas: «Placa» y debajo «tabla 3.1». En una sola
      // medía hasta 410 unidades y se cruzaba con el otro nombre y con el
      // montante derecho.
      [o.etiqueta, fuenteCorta].map((linea, i) =>
        `<text class="svg2d__sello" x="${n.x}" y="${n.y + 50 + i * 42}" text-anchor="${n.anchor}"
          fill="${tema.textoTenue}"><title>${esc(o.ayuda + ' · ' + meta.fuente)}</title>` +
        `${esc(linea)}</text>`).join('');
  }

  function dibujarPunto(id, tema) {
    const p = PUNTO[id], f = FICHA[id];
    const d = CICLO_RF01.puntos[Number(id.slice(1)) - 1];
    const color = d.lado === 'alta' ? tema.alta : tema.baja;
    const o = ORIGENES[CICLO_RF01.origen];
    // C10 · B6: plegada, solo el punto, que se puede pulsar para abrirla.
    const circulo = `<circle class="svg2d__punto" data-punto="${id}" cx="${p.x}" cy="${p.y}" r="15" fill="${color}"
       stroke="${tema.fondo3d}" stroke-width="5" style="cursor:pointer"><title>Clic: abrir o cerrar la tarjeta</title></circle>`;
    if (!verTarjeta(id)) return circulo;
    const gx = p.x > f.x + FW / 2 ? f.x + FW : f.x;
    const gy = f.y + FH / 2;
    // El sello va DEBAJO de los tres valores: arriba a la derecha se montaba
    // sobre «Punto N».
    return `<line x1="${gx}" y1="${gy}" x2="${p.x}" y2="${p.y}" stroke="${color}"
             stroke-width="4" opacity="0.6"/>
      ${circulo}
      <rect class="svg2d__bloque" data-que="ficha ${id}" x="${f.x}" y="${f.y}"
       width="${FW}" height="${FH}" rx="12" fill="${tema.tarjeta}"/>
      <rect x="${f.x}" y="${f.y}" width="10" height="${FH}" rx="5" fill="${color}"/>
      <text class="svg2d__rot-t" x="${f.x + 26}" y="${f.y + 48}" fill="${tema.tarjetaTexto}">Punto ${d.n}</text>
      <text class="svg2d__rot-d" x="${f.x + 26}" y="${f.y + 100}" fill="${tema.tarjetaTexto}">${numMil(d.P, 1)} kPa</text>
      <text class="svg2d__rot-d" x="${f.x + 26}" y="${f.y + 148}" fill="${tema.tarjetaTexto}">${num(d.T, 2)} °C</text>
      <text class="svg2d__rot-d" x="${f.x + 26}" y="${f.y + 196}" fill="${tema.tarjetaTexto}">${numMil(d.h, 3)} kJ/kg</text>` +
      // El sello mide 405 unidades y la ficha da 290: va en dos líneas, con las
      // mismas palabras, partido por el punto medio.
      o.etiqueta.split(' · ').map((linea, i) =>
        `<text class="svg2d__rot-s" x="${f.x + 26}" y="${f.y + 238 + i * 42}"
          fill="${tema.tarjetaTenue}"><title>${esc(o.ayuda + ' · ' + CICLO_RF01.fuente)}</title>${esc(linea)}</text>`).join('');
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
    condensador: { x: 385, y: 266, anchor: 'middle' },
    compresor:   { x: 290, y: 470, anchor: 'start' },
    valvula:     { x: 480, y: 660, anchor: 'end' },
    evaporador:  { x: 385, y: 952, anchor: 'middle' },
  };
  const FIJO4 = { x: 24, y: 972, w: 712, h: 104 };
  // Dónde cae cada sensor en este esquema.
  const SENSOR4 = {
    P_suc: [I4, 740], T_suc: [I4, 700], P_des: [I4, 460], T_des: [I4, 420],
    T_ev_out: [300, B4], T_liq: [D4, 430],
    I_avg: [I4 - 80, 580], W_elec: [I4 - 80, 626],
    // Los tres del agua iban en fila debajo del evaporador y ahí pisaban el
    // rótulo «Evaporador»; van en columna a la derecha, fuera de los textos.
    T_agua_in_ev: [D4 + 78, B4 - 42], T_agua_out_ev: [D4 + 78, B4 + 42],
    V_agua_ev: [D4 + 78, B4],
    // El de aire de salida se aparta del centro: ahí va ahora el rótulo.
    T_air_in_cd: [385, 410], T_air_out_cd: [560, 250],
  };

  // --- escena 2: el local en planta ---------------------------------------
  // Mismo plano que el 3D, visto desde arriba. Las unidades son metros por
  // ESCALA_2D; el encaje en la zona libre lo hace `encajar`.
  const ESCALA_2D = 46;                       // unidades por metro
  // +240 y no +268: el pie (leyenda de cámaras, «En la azotea» y la banda de
// fichas) se apretó 28 unidades para que el dibujo no se encogiera por debajo
// del piso de 24 px una vez puesta la barra de navegación.
const W2 = PLANO.local.ancho * ESCALA_2D, H2 = PLANO.local.fondo * ESCALA_2D + 240;
  const u = v => +(v * ESCALA_2D).toFixed(1);

  // El exterior en planta. Escala propia: el conjunto mide 44,05 x 40,94 m
  // (edificio + estacionamiento + retiro), bastante más que el local, y con
  // los 46 por metro del interior se saldría de la zona libre.
  // 21 y no 30: con 30 el conjunto medía 1 321 x 1 346 y `encajar` lo
  // encogía a 0,72, con lo que sus textos bajaban a 20,1 px en la captura;
  // con 23, y la barra de navegación ya puesta, se quedaban en 22,4. A 21
  // suben a 24,5. Medido, no estimado.
  const ESCALA_EXT = 21;
  const ue = v => +(v * ESCALA_EXT).toFixed(1);

  /**
   * El volumen de fuera, visto desde arriba. Volúmenes genéricos: sin
   * logotipo, sin letras de la marca, sin letreros y sin vehículos. Ninguna
   * medida sale escrita: el sello dice que son estimadas.
   */
  function pintarExterior(tema, { placas = null } = {}) {
    const E = PLANO.exterior;
    const LARGO = E.largo.m, FONDO = E.fondo.m;
    const EST = E.estacionamiento.m, RET = E.retiroCalle.m;
    // y crece hacia el fondo; el estacionamiento va arriba, delante de la
    // fachada, igual que en el 3D.
    const yF = ue(EST);                       // línea de fachada
    const W = ue(LARGO + RET), H = ue(EST + FONDO) + 120;
    const ANCHO_J = 11.0, FONDO_J = 6.0;      // los de la zona del plano
    // HUECO de 8 unidades entre las piezas de asfalto y el edificio. Sin él,
    // los trazos de 3 y 5 se montaban y la comprobación de choques marcaba
    // siete «forma contra forma» que no se veían en la pantalla pero que
    // tampoco eran mentira: las cajas se tocaban.
    const HUECO = 8;
    const ALTO_BANDA = 18;                    // banda roja de la fachada
    const yPuerta = yF + ALTO_BANDA + 6;      // puertas DEBAJO de la banda
    const yVidrio = yF + ALTO_BANDA + 6;
    const dentro =
      // Asfalto del estacionamiento y del costado. Volúmenes genéricos: sin
      // vehículos, sin letreros y sin medidas escritas.
      `<rect class="svg2d__forma" data-que="estacionamiento" x="0" y="0"
        width="${ue(LARGO + RET)}" height="${yF - HUECO}" rx="10"
        fill="${tema.asfalto}" stroke="${tema.linea}" stroke-width="3"/>` +
      `<rect class="svg2d__forma" data-que="retiro a la calle"
        x="${ue(LARGO) + HUECO}" y="${yF}" width="${ue(RET) - HUECO}" height="${ue(FONDO)}"
        rx="10" fill="${tema.asfalto}" stroke="${tema.linea}" stroke-width="3"/>` +
      // El edificio.
      `<rect class="svg2d__forma" data-que="el edificio" x="0" y="${yF}"
        width="${ue(LARGO)}" height="${ue(FONDO)}" rx="12"
        fill="${tema.edificioGris}" stroke="${tema.edificioOscuro}" stroke-width="5"/>` +
      // Banda roja de la fachada: color de la marca, sin letras ni logotipo.
      `<rect class="svg2d__bloque" data-que="banda de la fachada" x="0" y="${yF}"
        width="${ue(LARGO)}" height="${ALTO_BANDA}" fill="${tema.edificioRojo}"/>` +
      // Esquina acristalada, en x máximo: es donde está el área de juegos.
      `<rect class="svg2d__forma" data-que="esquina acristalada"
        x="${ue(LARGO - ANCHO_J)}" y="${yVidrio}"
        width="${ue(ANCHO_J)}" height="${ue(FONDO_J) - ALTO_BANDA - 6}"
        fill="${tema.vidrio}" stroke="${tema.edificioOscuro}" stroke-width="3"/>` +
      // Entrada al centro de la fachada y portón en el extremo opuesto.
      `<rect class="svg2d__bloque" data-que="entrada"
        x="${ue(LARGO / 2 - 1.6)}" y="${yPuerta}" width="${ue(3.2)}" height="26"
        fill="${tema.edificioOscuro}"/>` +
      `<rect class="svg2d__bloque" data-que="portón"
        x="${ue(1.2)}" y="${yPuerta}" width="${ue(4.0)}" height="26"
        fill="${tema.edificioOscuro}"/>` +
      // En la Apertura (C7 · C), las cuatro placas en fila sobre el
      // estacionamiento, como en el 3D; si no, el nombre del estacionamiento.
      (placas
        // De dos en dos: en una sola fila, «Respuesta» no cabía en su placa.
        ? placas.map((pl, i) => {
            const an = (ue(LARGO + RET) - 3 * 30) / 2;
            const al = (yF - HUECO - 3 * 24) / 2;
            const x = 30 + (i % 2) * (an + 30), y = 24 + Math.floor(i / 2) * (al + 24);
            return `<rect class="svg2d__forma" data-que="placa ${pl.n}" x="${x}" y="${y}"
                width="${an}" height="${al}" rx="12" fill="${tema.tarjeta}"/>` +
              `<text class="svg2d__nombre" x="${x + an / 2}" y="${y + al / 2 + 15}"
                text-anchor="middle" fill="${tema.tarjetaTexto}">${pl.n} ${esc(pl.corto)}</text>`;
          }).join('')
        : `<text class="svg2d__nombre" x="${ue(LARGO / 2)}" y="${(yF - HUECO) / 2 + 14}"
            text-anchor="middle" fill="${tema.texto}">Estacionamiento</text>`) +
      `<text class="svg2d__sello" x="${ue(LARGO / 2)}" y="${yPuerta + 110}"
        text-anchor="middle" fill="${tema.texto}">Entrada</text>` +
      `<text class="svg2d__sello" x="${ue(1.2)}" y="${yPuerta + 110}"
        fill="${tema.texto}">Portón</text>` +
      // En DOS líneas: «Área de juegos» de una sola mide más que los 253
      // de ancho de la esquina y se salía del edificio, encima del retiro.
      ['Área de', 'juegos'].map((tx, i) =>
        `<text class="svg2d__sello" x="${ue(LARGO - ANCHO_J / 2)}"
          y="${yVidrio + (ue(FONDO_J) - ALTO_BANDA - 6) / 2 - 8 + i * 38}"
          text-anchor="middle" fill="${tema.texto}">${tx}</text>`).join('') +
      `<text class="svg2d__fijo-s" x="0" y="${ue(EST + FONDO) + 72}"
        fill="${tema.textoTenue}">Estimado · imágenes satelitales y Street View, mar. 2023</text>`;
    svg.innerHTML = `<rect width="1920" height="1080" fill="${tema.fondo3d}"/>` +
      encajar(W, H, dentro);
  }

  function pintar2(tema, muestra = {}) {
    if (muestra.cerrado) return pintarExterior(tema);
    const destacar = new Set(muestra.destacar || []);
    const pie = u(PLANO.local.fondo);          // borde de abajo del local
    // El nombre de la zona va en una esquina de su rectángulo, no centrado: en
    // el pasillo de servicio, centrado caía encima de las cámaras, que están
    // dentro de él. Y en esa zona va ABAJO, porque arriba están las cámaras.
    const zonas = PLANO.zonas.map(z => {
      const y = z.id === 'servicio' ? u(z.z + z.fondo) - 26 : u(z.z) + 56;
      return `<rect class="svg2d__forma" data-que="${esc(z.nombre)}" x="${u(z.x) + 3}" y="${u(z.z) + 3}"
        width="${u(z.ancho) - 6}" height="${u(z.fondo) - 6}" rx="10"
        fill="${tema.aislante}" stroke="${tema.linea}" stroke-width="3"/>` +
      `<text class="svg2d__sello" x="${u(z.x) + 22}" y="${y}"
        fill="${tema.texto}">${esc(z.corto || z.nombre)}</text>`;
    }).join('');
    // Las cámaras miden 3 x 2,8 m: dentro no cabe su nombre a 42 unidades, así
    // que llevan un número y el nombre va en la leyenda del pie.
    const camaras = PLANO.camaras.map((c, i) =>
      `<rect class="svg2d__forma" data-que="${esc(c.nombre)}" x="${u(c.x)}" y="${u(c.z)}"
        width="${u(c.ancho)}" height="${u(c.fondo)}" rx="8"
        fill="${tema.metal}" stroke="${tema.metalOscuro}" stroke-width="4"/>` +
      `<text class="svg2d__nombre" x="${u(c.x + c.ancho / 2)}" y="${u(c.z + c.fondo / 2) + 14}"
        text-anchor="middle" fill="${tema.tarjetaTexto}">${i + 1}</text>`).join('');
    const leyendaCamaras = PLANO.camaras
      .map((c, i) => `${i + 1} ${c.servicio}`).join('   ·   ');
    // Los equipos de azotea se dibujan como fichas en una banda del pie: en
    // planta se montarían encima del local, que es justo lo que no puede pasar.
    const deAzotea = PLANO.equipos.filter(e => e.donde === 'azotea');
    // La banda de fichas es MÁS ANCHA que el plano: con los 1 104 del local,
    // cada una de las siete medía 146 y «EXT-01» mide 161, así que el código
    // se salía de su ficha. A 190 por ficha caben todas y el encaje sigue
    // mandado por el alto, que es el que ajusta `encajar`.
    const anchoFicha = 190;
    const WB = Math.max(W2, anchoFicha * deAzotea.length);
    const centrar = (WB - W2) / 2;          // el plano, centrado en la caja
    const banda = deAzotea.map((e, i) =>
      `<rect class="svg2d__bloque" data-que="ficha ${esc(e.cod)}"
        x="${(i * anchoFicha + 6).toFixed(1)}" y="${pie + 132}"
        width="${(anchoFicha - 12).toFixed(1)}" height="90" rx="10"
        fill="${destacar.has(e.cod) ? tema.foco : tema.tarjeta}"/>` +
      `<text class="svg2d__fijo" x="${(i * anchoFicha + anchoFicha / 2).toFixed(1)}"
        y="${pie + 190}" text-anchor="middle"
        fill="${tema.tarjetaTexto}">${esc(e.cod)}</text>`).join('');
    svg.innerHTML = `<rect width="1920" height="1080" fill="${tema.fondo3d}"/>` +
      encajar(WB, H2,
        `<g transform="translate(${centrar.toFixed(1)} 0)">` +
        `<rect x="0" y="0" width="${u(PLANO.local.ancho)}" height="${pie}"
          rx="12" fill="${tema.suelo}" stroke="${tema.metalOscuro}" stroke-width="5"/>` +
        zonas + camaras + '</g>' +
        `<text class="svg2d__fijo-s" x="0" y="${pie + 52}"
          fill="${tema.textoTenue}">Cámaras: ${esc(leyendaCamaras)}</text>` +
        `<text class="svg2d__fijo-s" x="0" y="${pie + 112}"
          fill="${tema.textoTenue}">En la azotea</text>` + banda);
  }

  // --- escena 3: la regla del protocolo ------------------------------------
  // 1180 de ancho y no 1480: con 1480 el dibujo se encogía a 0,8 y sus textos
  // bajaban a 22,7 px en la captura, por debajo del piso de 24.
  const W3 = 1180, H3 = 620;
  function pintar3(tema, muestra = {}) {
    const modo = muestra.modo || 'despues';
    const x0 = 90, x1 = W3 - 90, y = 330;
    const enX = min => x0 + (x1 - x0) * (min / DESPUES.margen.minutos);
    let dentro = '';
    if (modo === 'cadena') {
      const n = muestra.cadena == null ? 3 : muestra.cadena;
      const textos = ['Orden de trabajo', 'Bitácora', 'Indicador'];
      dentro = textos.slice(0, n).map((tx, i) =>
        `<rect class="svg2d__bloque" data-que="eslabón ${i + 1}"
          x="${90 + i * 450}" y="240" width="400" height="140" rx="14" fill="${tema.tarjeta}"/>` +
        `<text class="svg2d__fijo" x="${290 + i * 450}" y="320" text-anchor="middle"
          fill="${tema.tarjetaTexto}">${esc(tx)}</text>` +
        (i < n - 1 ? `<path class="svg2d__tubo" d="M ${500 + i * 450} 310 L ${530 + i * 450} 310"
          stroke="${tema.texto}" stroke-width="10" fill="none"/>` : '')).join('');
    } else if (modo === 'antes') {
      // Un día entero, de 8:00 a. m. a 8:00 a. m., con la franja cerrada.
      const anchoCerrado = (x1 - x0) * (8 / 24);
      dentro =
        `<rect class="svg2d__forma" data-que="el día" x="${x0}" y="${y - 22}"
          width="${x1 - x0}" height="44" rx="10" fill="${tema.linea}"/>` +
        // Mismo alto que la barra del día: la franja cerrada es un TRAMO del
        // día, no otra cosa encima.
        `<rect class="svg2d__forma" data-que="local cerrado" x="${x1 - anchoCerrado}" y="${y - 22}"
          width="${anchoCerrado}" height="44" rx="10" fill="${tema.tarjeta}"/>` +
        `<text class="svg2d__nombre" x="${x1 - anchoCerrado / 2}" y="${y + 100}"
          text-anchor="middle" fill="${tema.texto}">Local cerrado</text>` +
        `<text class="svg2d__sello" x="${x1 - anchoCerrado / 2}" y="${y + 150}"
          text-anchor="middle" fill="${tema.textoTenue}">12:00 a. m. a 8:00 a. m.</text>` +
        `<text class="svg2d__sello" x="${x0}" y="${y + 100}"
          fill="${tema.textoTenue}">Sin registro ni alarma</text>`;
    } else {
      const hasta = muestra.hasta == null ? 10000 : muestra.hasta;
      const foco = new Set(muestra.foco || []);
      dentro =
        (muestra.margen
          ? `<rect class="svg2d__forma" data-que="margen de 4 h" x="${x0}" y="${y + 40}"
              width="${x1 - x0}" height="46" rx="10" fill="${tema.cerrado}"/>` +
            `<text class="svg2d__sello" x="${x0 + (x1 - x0) / 2}" y="${y + 150}"
              text-anchor="middle" fill="${tema.textoTenue}">4 h · cámaras de vegetales y pollo</text>`
          : '') +
        `<rect class="svg2d__forma" data-que="la regla" x="${x0}" y="${y - 16}"
          width="${x1 - x0}" height="32" rx="8" fill="${tema.linea}"/>` +
        // Los rótulos van a dos alturas: «min 0» y «min 30» caen a 30 minutos uno
        // del otro y en la misma línea se leían pegados.
        DESPUES.hitos.filter(h => h.t <= hasta).map((h, i) =>
          `<circle class="svg2d__sensor" cx="${enX(h.t)}" cy="${y}" r="20"
            fill="${foco.has('t' + h.t) ? tema.foco : tema.metalOscuro}"
            stroke="${tema.fondo3d}" stroke-width="4"><title>${esc(h.titulo)}</title></circle>` +
          `<text class="svg2d__sello" x="${enX(h.t)}" y="${y - (i % 2 ? 50 : 112)}"
            text-anchor="middle" fill="${tema.texto}">min ${h.t}</text>`).join('');
    }
    svg.innerHTML = `<rect width="1920" height="1080" fill="${tema.fondo3d}"/>` +
      encajar(W3, H3, dentro);
  }

  function pintar4(tema, fdd) {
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
      return `<circle class="svg2d__sensor" cx="${x}" cy="${y}" r="${on ? 14 : 9}"
               fill="${on ? tema.alarma : tema.textoTenue}"
               stroke="${tema.fondo3d}" stroke-width="3"><title>${esc(k)}</title></circle>`;
    }).join('');
    const fijo =
      `<rect class="svg2d__bloque" data-que="rótulo fijo" x="${FIJO4.x}" y="${FIJO4.y}"
        width="${FIJO4.w}" height="${FIJO4.h}" rx="12" fill="${tema.tarjeta}"/>
       <text class="svg2d__fijo" x="${FIJO4.x + FIJO4.w / 2}" y="${FIJO4.y + 44}"
        text-anchor="middle" fill="${tema.tarjetaTexto}">Enfriadora de 100 TR, R-134a</text>
       <text class="svg2d__fijo-s" x="${FIJO4.x + FIJO4.w / 2}" y="${FIJO4.y + 88}"
        text-anchor="middle" fill="${tema.tarjetaTenue}">simulada; no es el equipo del KFC</text>`;
    svg.innerHTML = `<rect width="1920" height="1080" fill="${tema.fondo3d}"/>` +
      // El dibujo SUBE 130: entre 0 y 230 no había nada y esas 130 unidades de
      // aire hacían que `encajar` lo encogiera a 0,84, con lo que el rótulo
      // fijo bajaba a 23,4 px en la captura. Arriba quedan 100 para el aviso
      // de «no hay WebGL».
      encajar(W4, H4 - 130,
              `<g transform="translate(0 -130)">${tubos + cuerpos + nombres + fijo + puntos}</g>`);
  }

  return {
    /** C10 · B6: `fn(id)` dice si la tarjeta de un punto se enseña. */
    tarjetas(fn) { verTarjeta = fn || (() => true); },
    /** Dibuja el paso. `fdd` es el estado de la escena 4, si toca. */
    pintar(entrada, tema, fdd) {
      const { paso, escena, pendiente } = entrada;
      // Un paso que pasa DENTRO del local se dibuja como el local, sea de la
      // escena que sea: en 2D no hay enfriadora ni lazo que enseñar ahí.
      // La escena 1 es la excepción: en 2D se queda con su esquema del ciclo,
      // que es lo que mejor se lee en plano.
      // La escena 1 conserva su lazo y la escena 3 de noche (`sitio`) su
      // línea de tiempo: en 2D es lo que cuenta el paso.
      if (!pendiente && paso?.muestra?.local && escena.n !== 1 && !paso.muestra.sitio) {
        pintar2(tema, paso.muestra.local === true ? {} : paso.muestra.local);
        return;
      }
      if (!pendiente && escena.n === 4) { pintar4(tema, fdd); return; }
      // C7 · C: la Apertura, en 2D, es el exterior con las cuatro placas.
      if (!pendiente && escena.n === 0) {
        pintarExterior(tema, { placas: ESCENAS.filter(x => x.n >= 1 && x.n <= 4)
          .map(x => ({ n: x.n, corto: x.corto })) });
        return;
      }
      if (!pendiente && escena.n === 2) { pintar2(tema, paso.muestra || {}); return; }
      if (!pendiente && escena.n === 3) { pintar3(tema, paso.muestra || {}); return; }
      if (pendiente) {
        svg.innerHTML =
          `<rect width="1920" height="1080" fill="${tema.fondo3d}"/>` +
          encajar(W, H,
            `<text class="svg2d__nombre" x="${W / 2}" y="${H / 2}" text-anchor="middle"
              fill="${tema.textoTenue}">${esc(escena.pendiente)}</text>`);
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
      // La banda es ancha, así que el título cabe entero en una línea (725
      // unidades de las 1136 que da) y debajo va de dónde salen las cifras.
      const lineas = [
        [CICLO_RF01.titulo, 'svg2d__fijo', 50, tema.tarjetaTexto],
        [`presiones absolutas · calculado · ${CICLO_RF01.fuente}`,
         'svg2d__fijo-s', 98, tema.tarjetaTenue],
      ];
      const fijo = (paso && 'rotuloFijo' in paso ? paso.rotuloFijo : escena.rotuloFijo)
        ? `<rect class="svg2d__bloque" data-que="rótulo fijo" x="${FIJO.x}" y="${FIJO.y}"
             width="${FIJO.w}" height="${FIJO.h}" rx="12" fill="${tema.tarjeta}"/>` +
          lineas.map(([t, c, dy, col]) =>
            `<text class="${c}" x="${cx}" y="${FIJO.y + dy}" text-anchor="middle"
              fill="${col}">${esc(t)}</text>`).join('')
        : '';
      svg.innerHTML = `<rect width="1920" height="1080" fill="${tema.fondo3d}"/>` +
        encajar(W, H, tubos + comps + fijo + puntos);
    },
    /** La zona de pantalla que el dibujo puede usar, sin el panel ni la franja. */
    zonaLibre(z) { if (z && z.w > 0 && z.h > 0) libre = z; },
    svg,
  };
}
