// Panel derecho, franja inferior, ayuda y avisos. Todo el texto en español con
// coma decimal; nada aquí inventa cifras.

import { ORIGENES } from '../datos/tema.js';
import { rotuloPlano } from '../datos/plano.js';

const TECLAS_AYUDA = [
  ['→ · Espacio · AvPág', 'paso siguiente'],
  ['← · RePág', 'paso anterior'],
  ['1 – 5', 'ir a una escena'],
  ['H', 'esta ayuda'],
  ['A', 'animaciones sí/no'],
  ['F', 'pantalla completa'],
  ['V', 'vista 2D de respaldo'],
  ['K', 'cambiar el tema'],
  ['C', 'recentrar la cámara'],
];

export function crearUI(refs) {
  const { titulo, frases, posicion, leyenda, notaPlano, ayuda, aviso, rotuloFijo,
          panelSellos } = refs;

  // La leyenda muestra SOLO las categorías que aparecen en el paso actual.
  //
  // El prompt pide la leyenda de los sellos en la franja, y también que todo el
  // texto mida 24 px o más en la captura a 1280 x 720 y que lo que no quepa no
  // vaya en pantalla. Las nueve categorías a ese tamaño ocupan más de lo que la
  // franja mide, y se encabalgaban con la posición y la nota del plano. La
  // leyenda completa está en la ayuda (H), que sí tiene sitio.
  const MAX_EN_FRANJA = 3;
  function pintarLeyenda(usados) {
    const orden = ['placa', 'catalogo', 'declarado', 'calculado', 'simulado',
                   'estimado', 'propuesta', 'ilustrativo', 'nd'];
    const lista = orden.filter(k => usados.has(k));
    // A 36 px no caben más de tres sin empujar fuera la posición y la nota del
    // plano. Si hay más, se dice cuántos quedan en lugar de cortar una palabra
    // por la mitad; todos están en la ayuda (H).
    const visibles = lista.slice(0, MAX_EN_FRANJA);
    const resto = lista.length - visibles.length;
    leyenda.innerHTML = visibles
      .map(k => `<span class="sello sello--leyenda" title="${ORIGENES[k].ayuda}">${ORIGENES[k].etiqueta}</span>`)
      .join('') +
      (resto > 0 ? `<span class="sello sello--leyenda" title="${lista.slice(MAX_EN_FRANJA)
        .map(k => ORIGENES[k].etiqueta).join(', ')} · la lista completa está en la ayuda (H)">+${resto}</span>` : '');
  }

  notaPlano.textContent = rotuloPlano();

  ayuda.innerHTML = '<h2>Teclas</h2><dl>' +
    TECLAS_AYUDA.map(([t, q]) => `<dt>${t}</dt><dd>${q}</dd>`).join('') +
    '</dl><h2 class="ayuda__h2b">Sellos de origen</h2><dl>' +
    ['placa', 'catalogo', 'declarado', 'calculado', 'simulado', 'estimado',
     'propuesta', 'ilustrativo', 'nd']
      .map(k => `<dt>${ORIGENES[k].etiqueta}</dt><dd>${ORIGENES[k].ayuda}</dd>`).join('') +
    '</dl><p class="ayuda__pie">H cierra esta ayuda. Ningún paso necesita el ratón.</p>';

  return {
    /** Pinta el paso actual en el panel y la franja. */
    pintarPaso({ escena, paso, iPaso, pendiente }, nPasos, origenesUsados) {
      pintarLeyenda(origenesUsados || new Set());
      if (pendiente) {
        titulo.textContent = `Escena ${escena.n} · ${escena.titulo}`;
        titulo.classList.add('largo');
        frases.innerHTML = `<li class="frase frase--pendiente">${escena.pendiente}</li>`;
        posicion.textContent = `Escena ${escena.n} · pendiente`;
      } else {
        titulo.textContent = paso.titulo;
        titulo.classList.toggle('largo', paso.titulo.length > 26);
        frases.innerHTML = paso.frases.map(f => `<li class="frase">${f}</li>`).join('');
        posicion.textContent = `Escena ${escena.n} · paso ${iPaso + 1} de ${nPasos}`;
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
      rotuloFijo.innerHTML = escena.rotuloFijo
        ? `${escena.rotuloFijo.texto}` : '';
      rotuloFijo.style.display = escena.rotuloFijo ? '' : 'none';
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
