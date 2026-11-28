// La ficha de un equipo: lo que la tabla 3.1 y el anexo A dicen de él, su
// función y su criticidad (tabla 7.3) y los modos del AMEF que le tocan
// (tabla 8.5). Se abre con Enter sobre el equipo seleccionado y se cierra con
// Esc.
//
// Cada línea lleva su sello de origen. Donde el informe dice «no disponible»,
// aquí dice «no disponible»: no se completa nada.

import { EQUIPOS, CRITICIDAD, MODOS_F1, CRITERIO_MODOS } from '../datos/equipos.js';
import { ORIGENES } from '../datos/tema.js';

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** El equipo pertenece a la función cuyo campo `equipos` lo nombra. */
function funcionesDe(cod) {
  return CRITICIDAD.filter(c => c.equipos.includes(cod));
}

/**
 * Los modos del AMEF que le tocan a un equipo. La tabla 8.5 es de la FUNCIÓN
 * F1 (RF-01 + EV-02), no de cada equipo: `donde` es nuestra lectura del nombre
 * del componente, y lo que no es del equipo se enseña aparte como compartido.
 */
export function modosDe(cod) {
  const esDeF1 = cod === 'RF-01' || cod === 'EV-02';
  if (!esDeF1) return { propios: [], compartidos: [], sinAmef: true };
  return {
    propios: MODOS_F1.filter(m => m.donde === cod),
    compartidos: MODOS_F1.filter(m => m.donde === 'circuito' || m.donde === 'cámara'),
    sinAmef: false,
  };
}

export function crearFicha(nodo) {
  let abierta = false;

  function sello(k, fuente) {
    const o = ORIGENES[k] || ORIGENES.nd;
    return `<span class="sello sello--panel" title="${esc(o.ayuda)}">` +
           `${esc(o.etiqueta)}${fuente ? ' · ' + esc(fuente) : ''}</span>`;
  }

  function pintar(cod) {
    const e = EQUIPOS[cod];
    if (!e) { nodo.innerHTML = ''; return; }
    const fs = funcionesDe(cod);
    const m = modosDe(cod);
    const fila = (que, valor, k = e.origen, fuente = null) =>
      `<div class="ficha__fila"><dt>${esc(que)}</dt>` +
      `<dd>${esc(valor)}${k ? ' ' + sello(k, fuente) : ''}</dd></div>`;

    const modoFila = x =>
      `<li class="ficha__modo"><b>${esc(x.cod)}</b> ${esc(x.que)}` +
      `<span class="ficha__npr">NPR ${x.npr} · S ${x.s} · O ${x.o} · D ${x.d} · ${esc(x.prior)}</span></li>`;

    // En tres columnas: los datos, los modos del equipo y los que comparte con
    // la función. En dos, la lista de modos se salía por abajo.
    const bloqueModos = m.sinAmef
      ? `<div class="ficha__amef"><h3 class="ficha__h">Modos del AMEF ` +
        `${sello('calculado', 'tabla 8.5')}</h3>` +
        `<p class="ficha__nada">Sin AMEF. La tabla 8.5 es de la función F1 ` +
        `(RF-01 + EV-02); las demás funciones van a preventivo (tabla 7.3).</p></div>` +
        `<div class="ficha__amef"></div>`
      : `<div class="ficha__amef">
           <h3 class="ficha__h">Sus modos ${sello('calculado', 'tabla 8.5')}</h3>
           <ul class="ficha__modos">${m.propios.map(modoFila).join('')}</ul>
         </div>
         <div class="ficha__amef">
           <h3 class="ficha__h">De la función F1</h3>
           <ul class="ficha__modos">${m.compartidos.map(modoFila).join('')}</ul>
         </div>`;

    nodo.innerHTML =
      `<div class="ficha__caja">
        <h2 class="ficha__t">${esc(cod)} · ${esc(e.nombre)}</h2>
        <div class="ficha__cols">
          <dl class="ficha__datos">
            ${fila('Modelo', e.modelo)}
            ${fila('Serie', e.serie)}
            ${fila('Servicio', e.servicio)}
            ${fila('Año', e.anio)}
            ${fila('Refrigerante', e.refrigerante)}
            ${fila('Carga', e.carga)}
            ${fila('Eléctricos', e.electricos)}
            ${fila('Capacidad', e.capacidad)}
            ${e.nota ? fila('Nota', e.nota) : ''}
            ${fs.length
              ? fila(fs.length > 1 ? 'Funciones' : 'Función',
                     fs.map(f => `${f.f} ${f.nombre} · criticidad ${f.criticidad} · ${f.clase}`)
                       .join('  |  ') + (fs.length > 1 ? '  (el informe no confirma cuál)' : ''),
                     'calculado', 'tabla 7.3')
              : fila('Función', 'no disponible', 'nd', 'tabla 7.3')}
          </dl>
          ${bloqueModos}
        </div>
        <p class="ficha__pie">Entran los modos que cumplen ${esc(CRITERIO_MODOS.texto)} ${sello(CRITERIO_MODOS.origen, CRITERIO_MODOS.fuente)} · Esc cierra la ficha · Tab y Mayús+Tab cambian de equipo</p>
      </div>`;
  }

  return {
    get abierta() { return abierta; },
    abrir(cod) { pintar(cod); abierta = true; nodo.classList.add('abierta'); },
    cerrar() { abierta = false; nodo.classList.remove('abierta'); },
    /** Repinta sin abrir ni cerrar: al cambiar de equipo con la ficha abierta. */
    refrescar(cod) { if (abierta) pintar(cod); },
  };
}
