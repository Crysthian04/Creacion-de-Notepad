// La ficha de un equipo: lo que la tabla 3.1 y el anexo A dicen de él, su
// función y su criticidad (tabla 7.3) y los modos del AMEF que le tocan
// (tabla 8.5). Se abre con Enter sobre el equipo seleccionado y se cierra con
// Esc.
//
// Cada línea lleva su sello de origen. Donde el informe dice «no disponible»,
// aquí dice «no disponible»: no se completa nada.

import { EQUIPOS, CRITICIDAD, MODOS_F1, CRITERIO_MODOS, SIN_AMEF } from '../datos/equipos.js';
import { ORIGENES } from '../datos/tema.js';
import { duro } from '../datos/cifras.js';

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

  function sello(k, fuente, ayudaExtra = '') {
    const o = ORIGENES[k] || ORIGENES.nd;
    // `duro` pega «tabla 3.1» y «anexo A» con espacio duro: en la columna de
    // la ficha se partían y quedaba «anexo» en un renglón y «A» en el otro.
    return `<span class="sello sello--panel" title="${esc(o.ayuda)}` +
           `${ayudaExtra ? ' · ' + esc(duro(ayudaExtra)) : ''}">` +
           `${esc(o.etiqueta)}${fuente ? ' · ' + esc(duro(fuente)) : ''}</span>`;
  }

  function pintar(cod) {
    const e = EQUIPOS[cod];
    if (!e) { nodo.innerHTML = ''; return; }
    const fs = funcionesDe(cod);
    const m = modosDe(cod);

    /**
     * Cada línea lleva el sello de SU dato, no el del equipo:
     *   - un valor que no existe lleva «No disponible», aunque el equipo tenga
     *     placa legible;
     *   - el servicio lo declara el personal, no la placa;
     *   - un año sacado de la serie es un cálculo, y se dice de dónde sale.
     * La tabla va en el sello solo donde la auditoría la pide (servicio y año);
     * en los demás, en el título emergente, porque a 36 px cada fila con su
     * tabla ocupaba dos líneas y las once no cabían en la caja.
     */
    const nd = v => /^no disponible$|^no obtenida$|^—$/i.test(String(v).trim());
    // «no aplica» NO es un dato que falte: el Word pone «—» porque un extractor
    // no lleva refrigerante. Lo declara la tabla 3.1, así que ese es su sello.
    const noAplica = v => /^no aplica$/i.test(String(v).trim());
    const fila = (que, valor, k = e.origen, fuente = null, nota = null) => {
      const marca = nd(valor) ? sello('nd', fuente, e.fuente)
                  : noAplica(valor) ? sello('declarado', 'tabla 3.1')
                  : (k ? sello(k, fuente, fuente ? '' : e.fuente) : '');
      return `<div class="ficha__fila"><dt>${esc(que)}</dt>` +
        `<dd>${esc(duro(valor))}` +
        `${nota && !nd(valor) ? ` <span class="ficha__nota">${esc(nota)}</span>` : ''}` +
        `${marca}</dd></div>`;
    };

    /**
     * Una línea, aunque el equipo esté en dos funciones: F2 y F3 tienen el
     * mismo nombre, la misma criticidad y la misma clase, así que se juntan
     * («F2 o F3»). Con las dos enteras, el texto se comía el pie de la ficha.
     */
    const textoFuncion = () => {
      if (!fs.length) return fila('Función', 'no disponible', 'nd', 'tabla 7.3');
      const igual = fs.every(f => f.nombre === fs[0].nombre &&
                                  f.criticidad === fs[0].criticidad && f.clase === fs[0].clase);
      const texto = igual
        ? `${fs.map(f => f.f).join(' o ')} ${fs[0].nombre} · criticidad ` +
          `${fs[0].criticidad} · ${fs[0].clase}` +
          (fs.length > 1 ? ' (el informe no confirma cuál)' : '')
        : fs.map(f => `${f.f} ${f.nombre} · criticidad ${f.criticidad} · ${f.clase}`).join(' | ');
      return fila(fs.length > 1 ? 'Funciones' : 'Función', texto, 'calculado', 'tabla 7.3');
    };

    // Los modos, en UNA lista a todo lo ancho y una línea por modo: en dos
    // columnas, cada modo ocupaba dos líneas y los ocho de RF-01 no cabían.
    // S, O y D van en el título emergente.
    const modoFila = x =>
      `<li class="ficha__modo" title="S ${x.s} · O ${x.o} · D ${x.d} · ${esc(x.tarea)} ` +
      `· ${esc(x.cada)}"><b>${esc(x.cod)}</b> ${esc(x.que)}` +
      `<span class="ficha__npr">NPR ${x.npr} · ${esc(x.prior)} · ${esc(x.donde)}</span></li>`;

    const bloqueModos = m.sinAmef
      ? `<h3 class="ficha__h">Sin AMEF propio ${sello('calculado', 'sección 8.6')}</h3>
         <p class="ficha__nada">${esc(fs.map(f => SIN_AMEF[f.f]).find(Boolean) ||
            'La tabla 8.5 es de la función F1 (RF-01 + EV-02).')}
            El AMEF completo es de F1: RF-01 + EV-02.</p>`
      : `<h3 class="ficha__h">Modos del AMEF ${sello('calculado', 'tabla 8.5')}` +
        `<span class="ficha__sub">suyos y de la función F1 · ` +
        `${esc(CRITERIO_MODOS.texto)}</span></h3>` +
        `<ul class="ficha__modos">${[...m.propios, ...m.compartidos].map(modoFila).join('')}</ul>`;

    nodo.innerHTML =
      `<div class="ficha__caja">
        <h2 class="ficha__t">${esc(cod)} · ${esc(e.nombre)}` +
        `<span class="ficha__fuente">${esc(e.fuente)}</span></h2>
        <div class="ficha__cuerpo">
        <dl class="ficha__datos">
          ${fila('Modelo', e.modelo + (nd(e.serie) ? '' : ' · serie ' + e.serie), e.origen)}
          ${nd(e.serie) ? fila('Serie', e.serie, e.origen) : ''}
          ${fila('Servicio', e.servicio, 'declarado', 'tabla 3.1')}
          ${/serie/i.test(e.anio)
              ? fila('Año', e.anio.replace(/\s*\(por la serie\)/, ''), 'calculado',
                     'tabla 3.1', 'a partir de la serie')
              : fila('Año', e.anio, e.origen)}
          ${fila('Refrigerante', e.refrigerante,
                 e.refrigeranteOrigen || e.origen, e.refrigeranteFuente || null,
                 e.refrigeranteNota || null)}
          ${fila('Carga', e.carga, e.origen)}
          ${fila('Eléctricos', e.electricos, e.origen)}
          ${e.rango ? fila('Rango', e.rango, e.origen) : ''}
          ${fila('Capacidad', e.capacidad, e.origen)}
          ${e.nota ? fila('Nota', e.nota, e.origen) : ''}
          ${textoFuncion()}
        </dl>
        <div class="ficha__amefs">${bloqueModos}</div>
        </div>
        <p class="ficha__pie">Esc cierra la ficha · Tab y Mayús+Tab cambian de equipo</p>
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
