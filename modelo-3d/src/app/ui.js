// Panel derecho, franja inferior, ayuda y avisos. Todo el texto en español con
// coma decimal; nada aquí inventa cifras.

import { ORIGENES } from '../datos/tema.js';

/**
 * Qué significa cada color. El valor NO se escribe aquí: se toma de la variable
 * CSS que pone el tema activo, que es el único sitio donde se definen.
 */
const COLORES_AYUDA = [
  ['alta', 'alta presión'],
  ['baja', 'baja presión'],
  ['alarma', 'fuera de su banda, con ▲'],
  ['cerrado', 'correcto, con ✓; y el anillo que acierta'],
  ['senalado', 'lo que señala el modelo sin acertar'],
  ['foco', 'de lo que habla el paso'],
  ['suciedad', 'suciedad: la falla se ve'],
];
import { rotuloPlano } from '../datos/plano.js';
import { duro } from '../datos/cifras.js';

const TECLAS_AYUDA = [
  ['→ · Espacio · AvPág', 'paso siguiente'],
  ['← · RePág', 'paso anterior'],
  ['0 – 4', 'Inicio y las cuatro escenas'],
  ['H', 'esta ayuda'],
  // C10 · C4: G, en la fila de A (el reloj de día y noche se congela con A).
  ['A · G', 'animaciones sí/no · a mediodía'],
  ['F', 'pantalla completa'],
  ['V', 'vista 2D de respaldo'],
  // C10 · B7: L y J, en la fila de K (una fila más y la tira de colores se
  // salía por abajo).
  ['K · L · J', 'tema · tarjetas · plegar panel'],
  ['C', 'recentrar la cámara'],
  ['D', 'contador de fps'],
  // Las tres de la escena 2. Fuera de ella no hacen nada.
  ['Tab · Mayús+Tab', 'elegir equipo · escena 2'],
  ['Enter · Esc', 'abrir y cerrar su ficha'],
  ['P', 'planta, azotea o las dos'],
];

/**
 * Con el ratón se hace lo mismo que con las teclas. Va en UNA fila: con tres,
 * la columna crecía 150 px y la tira de colores se salía por abajo.
 */
const RATON_AYUDA = [
  ['Ratón', 'la barra · clic en un equipo: su ficha · clic en un punto: su tarjeta · arrastrar gira la cámara'],
];

/** Los números que aparecen en los textos se escriben con letra. */
const PALABRA = { 1: 'una', 2: 'dos', 3: 'tres', 4: 'cuatro', 5: 'cinco', 6: 'seis' };

/**
 * Sustituye `{N}` por el N activo, en letra. Si va al principio de la frase se
 * escribe con mayúscula. Sin esto, el texto decía «Las tres coinciden» con N=5.
 */
function conN(texto, N) {
  if (!texto || !texto.includes('{N}')) return texto;
  const p = PALABRA[N] || String(N);
  return texto.replace(/\{N\}/g, (m, i) =>
    i === 0 ? p[0].toUpperCase() + p.slice(1) : p);
}

export function crearUI(refs) {
  const { titulo, frases, franjaPartes, ayuda, aviso, rotuloFijo, panelSellos } = refs;

  // La leyenda muestra SOLO las categorías que aparecen en el paso actual.
  //
  // El prompt pide la leyenda de los sellos en la franja, y también que todo el
  // texto mida 24 px o más en la captura a 1280 x 720 y que lo que no quepa no
  // vaya en pantalla. Las nueve categorías a ese tamaño ocupan más de lo que la
  // franja mide, y se encabalgaban con la posición y la nota del plano. La
  // leyenda completa está en la ayuda (H), que sí tiene sitio.
  const MAX_EN_FRANJA = 3;
  const ORDEN = ['placa', 'catalogo', 'declarado', 'calculado', 'simulado',
                 'estimado', 'propuesta', 'ilustrativo', 'nd'];

  /**
   * Arma la franja con las partes que TIENEN contenido y pone un separador solo
   * entre dos partes reales. Antes se escribían los separadores en el HTML y
   * quedaba un «· ·» suelto cuando el paso no traía sellos.
   */
  function pintarFranja(partes) {
    // Con las dos notas apiladas (plano y mobiliario) la franja crece a 80 px;
    // el panel y el rótulo fijo suben con ella (CSS de `franja-doble`).
    document.body.classList.toggle('franja-doble',
      partes.some(p => p && p.html && /franja__plano--doble/.test(p.clase)));
    franjaPartes.innerHTML = partes
      .filter(p => p && p.html)
      .map(p => `<span class="${p.clase}">${p.html}</span>`)
      .join('<span class="franja__sep">·</span>');
    ajustarFranja();
  }

  /**
   * C11 · C: NINGÚN SELLO SE RECORTA. Los sellos no encogen; si la franja no
   * cabe, primero se acorta la nota de la derecha (el plano y el modo), y si
   * aun así no cabe, los sellos bajan a una segunda línea.
   */
  const ACORTAR = [
    ['Disposición provisional, no a escala', 'Provisional, no a escala'],
    ['Ilustrativo · mobiliario genérico', 'Ilustrativo · mobiliario'],
    ['Animaciones en pausa', 'En pausa'],
    ['Sin ruido de instrumento', 'Sin ruido'],
    ['Vista 2D de respaldo', 'Vista 2D'],
  ];
  const cabe = () => franjaPartes.scrollWidth <= franjaPartes.clientWidth + 1 &&
    [...franjaPartes.querySelectorAll('span')].every(e => e.scrollWidth <= e.clientWidth + 1);
  function ajustarFranja() {
    if (!franjaPartes.offsetParent || cabe()) return;
    for (const el of franjaPartes.querySelectorAll('.franja__plano, .franja__plano span, .franja__modo')) {
      if (el.children.length) continue;
      let tx = el.textContent;
      for (const [largo, corto] of ACORTAR) tx = tx.split(largo).join(corto);
      if (tx !== el.textContent) { el.title = el.textContent; el.textContent = tx; }
    }
    if (cabe()) return;
    const s = franjaPartes.querySelector('.franja__sellos');
    if (!s) return;
    const otros = [...franjaPartes.children].filter(e => e !== s)
      .reduce((a, e) => a + e.getBoundingClientRect().width, 0) * (franjaPartes.clientWidth / (franjaPartes.getBoundingClientRect().width || 1));
    const huecos = 16 * (franjaPartes.children.length - 1);
    s.classList.add('franja__sellos--dos');
    s.style.maxWidth = Math.max(120, franjaPartes.clientWidth - otros - huecos) + 'px';
    document.body.classList.add('franja-doble');
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(ajustarFranja);

  function sellosDe(usados) {
    const lista = ORDEN.filter(k => usados.has(k));
    // A 36 px no caben más de tres sin empujar fuera la posición y la nota del
    // plano. Si hay más, se dice cuántos quedan en lugar de cortar una palabra
    // por la mitad; todos están en la ayuda (H).
    const visibles = lista.slice(0, MAX_EN_FRANJA);
    const resto = lista.length - visibles.length;
    return visibles
      .map(k => `<span class="sello sello--leyenda" title="${ORIGENES[k].ayuda}">${ORIGENES[k].etiqueta}</span>`)
      .join('') +
      (resto > 0 ? `<span class="sello sello--leyenda" title="${lista.slice(MAX_EN_FRANJA)
        .map(k => ORIGENES[k].etiqueta).join(', ')} · la lista completa está en la ayuda (H)">+${resto}</span>` : '');
  }

  ayuda.innerHTML =
    '<div class="ayuda__col"><h2>Teclas</h2><dl>' +
      TECLAS_AYUDA.concat(RATON_AYUDA)
        .map(([t, q]) => `<dt>${t}</dt><dd>${q}</dd>`).join('') +
    '</dl></div>' +
    '<div class="ayuda__col"><h2>Sellos de origen</h2><dl>' +
      ORDEN.map(k => `<dt>${ORIGENES[k].etiqueta}</dt><dd>${ORIGENES[k].ayuda}</dd>`).join('') +
    '</dl></div>' +
    '<div class="ayuda__colores"><h2>Colores<span class="ayuda__cierra">' +
      'H cierra esta ayuda · todo se puede hacer con el ratón o con las teclas</span></h2>' +
      '<div class="ayuda__tira">' +
      COLORES_AYUDA.map(([k, q]) =>
        `<span class="ayuda__color"><span class="ayuda__muestra" ` +
        `style="background:var(--${k})"></span>${q}</span>`).join('') +
    '</div></div>';

  return {
    /** Pinta el paso actual en el panel y la franja. */
    /** Qué distintivos de modo se enseñan en la franja. */
    modos: [],
    /** C11 · C: vuelve a encajar la franja (después de enseñarla). */
    ajustarFranja,

    pintarPaso({ escena, paso, iPaso, pendiente, reserva }, nPasos, origenesUsados,
               est = {}) {
      const modos = this.modos;
      const N = est.N || 3;
      // Con la tecla R activa, el paso tiene su propio título y sus propias
      // frases: si no, el panel decía lo contrario de lo que se veía.
      const sinRuido = paso && paso.ruidoAlterna && est.ruido === false;
      let posicionTexto = '';
      if (pendiente) {
        titulo.textContent = escena.n === 0 ? escena.titulo : `Escena ${escena.n} · ${escena.titulo}`;
        titulo.classList.add('largo');
        frases.innerHTML = `<li class="frase frase--pendiente">${escena.pendiente}</li>`;
        posicionTexto = `Escena ${escena.n} · pendiente`;
      } else {
        const tit = conN((sinRuido && paso.tituloSinRuido) || paso.titulo, N);
        titulo.textContent = tit;
        titulo.classList.toggle('largo', tit.length > 26);
        const fr = (sinRuido && paso.frasesSinRuido) || paso.frases;
        frases.innerHTML = fr.map(f => `<li class="frase">${duro(conN(f, N))}</li>`).join('');
        // Los pasos de reserva no entran en la cuenta del recorrido: están ahí
        // para las preguntas y → los salta.
        // La Apertura (escena 0) se nombra por su nombre: «Escena 0» no dice nada.
        const quien = escena.n === 0 ? escena.titulo : `Escena ${escena.n}`;
        posicionTexto = reserva
          ? `${quien} · paso de reserva`
          : `${quien} · paso ${iPaso + 1} de ${nPasos}`;
      }
      // Los sellos de las cifras que aparecen en las FRASES del panel van bajo
      // ellas: el número y su origen tienen que verse juntos.
      const sellos = pendiente ? [] : (paso.sellos || []);
      panelSellos.innerHTML = sellos.length
        ? '<span class="panel__sellos-t">Origen de las cifras</span>' +
          '<span class="panel__sellos-f">' + sellos
            .map(k => `<span class="sello sello--panel" title="${ORIGENES[k].ayuda}">${ORIGENES[k].etiqueta}</span>`)
            .join('') + '</span>'
        : '';
      panelSellos.style.display = sellos.length ? '' : 'none';
      // La nota del plano solo en las escenas que DIBUJAN el local.
      // C10 · A: si la franja ya lleva escrito «Ilustrativo · mobiliario
      // genérico» (la nota doble del plano), la ficha «Ilustrativo» sobra: el
      // sello ya está a la vista, y con ella la franja se comía «No disponible».
      const planoDoble = (paso && 'usaPlano' in paso ? paso.usaPlano : escena.usaPlano) && !paso?.rotuloPlano;
      const usados = new Set(origenesUsados || []);
      if (planoDoble && rotuloPlano(undefined, 'mobiliario').startsWith(ORIGENES.ilustrativo.etiqueta)) {
        usados.delete('ilustrativo');
      }
      pintarFranja([
        { clase: 'franja__pos', html: posicionTexto },
        { clase: 'franja__sellos', html: sellosDe(usados) },
        // `usaPlano` es de la escena, pero un paso puede pedirlo: los pasos
        // que sitúan una escena DENTRO del local enseñan la disposición
        // provisional y tienen que decirlo.
        // Donde se ve el interior (el plano, salvo el paso del exterior), el
        // mobiliario genérico lleva su sello (C6 · D), APILADO debajo de la
        // nota del plano: en la misma línea la franja no cabía y se comía los
        // sellos de origen.
        (() => {
          const plano = paso && 'usaPlano' in paso ? paso.usaPlano : escena.usaPlano;
          if (!plano) return null;
          const nota = rotuloPlano(undefined, paso?.rotuloPlano);
          return paso?.rotuloPlano
            ? { clase: 'franja__plano', html: nota }
            : { clase: 'franja__plano franja__plano--doble',
                html: `<span>${nota}</span><span>${rotuloPlano(undefined, 'mobiliario')}</span>` };
        })(),
        { clase: 'franja__modo', html: modos.join(' · ') },
      ]);
      // Se marca SI HAY rótulo fijo; quién lo enseña es `aplicarModo` en
      // main.js, porque en vista 2D el rótulo se dibuja dentro del SVG y el de
      // HTML sobra. Antes esta línea ponía `display` y deshacía lo que
      // `aplicarModo` acababa de decidir: sin WebGL salían los dos encima.
      // El rótulo fijo es de la escena, salvo que el paso diga otra cosa: un
      // paso puede traer el suyo, o quitarlo con `rotuloFijo: null`.
      const fijo = paso && 'rotuloFijo' in paso ? paso.rotuloFijo : escena.rotuloFijo;
      // C9 · A12: `extra3d` es lo que solo existe en el 3D (el paisaje), con
      // su sello. En 2D el rótulo HTML no se enseña y el SVG no lo dibuja.
      // Va dentro del rótulo fijo, en su línea; el rótulo se ensancha hasta el
      // panel (clase `rotulo-fijo--ancho`) para que la pila de abajo crezca una
      // línea y no dos.
      rotuloFijo.innerHTML = fijo ? `${fijo.texto}` + (fijo.extra3d
        ? `<span class="rotulo-fijo__extra">${fijo.extra3d.texto}<span class="sello">` +
          `${ORIGENES[fijo.extra3d.origen]?.etiqueta || fijo.extra3d.origen}</span></span>` : '') : '';
      rotuloFijo.classList.toggle('rotulo-fijo--ancho', !!(fijo && fijo.extra3d));
      rotuloFijo.dataset.hay = fijo ? '1' : '';
    },

    mostrarAyuda(si) { ayuda.classList.toggle('abierta', si); },

    /** Aviso visible, para el validador del plano o un fallo de WebGL. */
    mostrarAviso(texto, tono = 'alarma') {
      if (!texto) { aviso.style.display = 'none'; aviso.innerHTML = ''; return; }
      aviso.style.display = '';
      aviso.className = 'aviso aviso--' + tono;
      aviso.innerHTML = tono === 'alarma'
        ? `<span class="aviso__icono">▲</span><span>${texto}</span>`
        : `<span>${texto}</span>`;
    },
  };
}
