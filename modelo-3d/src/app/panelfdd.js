// Las dos tarjetas de la escena 4: lo que VE el modelo y lo que DECIDE.
//
// Van en HTML, no en el lienzo, por dos razones: el texto sale nítido al
// tamaño exacto, y el diagnóstico sigue funcionando aunque no haya WebGL.
//
// Reglas que este módulo hace cumplir, del prompt de construcción:
//   - lo que el modelo ve son los ONCE RESIDUOS CON RUIDO, no los sensores;
//     `sensores[].medido` no se presenta nunca como «lo que marca el sensor»;
//   - las 100 casillas son los VOTOS DUROS, y se rotulan como tales;
//   - la confianza no se llama probabilidad;
//   - no se muestra una clase como diagnóstico a partir de UNA sola lectura.

import { CIFRA_RESUMEN, nombreClase, residuosFuera, CLASE_CORTA, CLASE_LEYENDA } from '../datos/fdd.js';
import { num } from '../datos/cifras.js';

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * El tiempo de cálculo, legible. Por debajo de 0,01 ms el reloj del navegador
 * no distingue, así que «0,00 ms» no significaba nada; se baja a microsegundos.
 * «menos de 0,01 ms» cabía en el texto pero desbordaba la tarjeta por 99 px
 * (medido en capturas.mjs, y solo en las corridas en que el reloj daba menos de
 * 0,01 ms: el desborde era intermitente).
 */
const tiempo = ms => ms >= 0.01 ? `${num(ms, 2)} ms`
  : ms * 1000 >= 1 ? `${num(ms * 1000, 0)} µs` : 'menos de 1 µs';

/** La unidad, o nada: la relación de presiones es adimensional y el «—» sobra. */
const unidad = u => (!u || u === '—') ? '' : ` <small>${esc(u)}</small>`;

export function crearPanelFDD(raiz) {
  raiz.innerHTML =
    '<section class="fdd__tarjeta" id="fdd-ve"></section>' +
    '<section class="fdd__tarjeta" id="fdd-modelo"></section>';
  const ve = raiz.querySelector('#fdd-ve');
  const mo = raiz.querySelector('#fdd-modelo');

  /** Tarjeta 1: los residuos que se salen de su banda de ruido. */
  function pintarVe(sim, claseVerdadera,
                    { rechazo = null, detalle = null, ruido = true } = {}) {
    if (rechazo) {
      ve.innerHTML =
        `<h3 class="fdd__h">Lo que ve el modelo</h3>` +
        `<p class="fdd__nada"${detalle ? ` title="${esc(detalle)}"` : ''}>${esc(rechazo)}</p>`;
      return;
    }
    const lista = residuosFuera(sim, claseVerdadera, ruido);
    // Caben tres a 36 px. Los que sobran se cuentan: ocultar que existen sería
    // peor que decir cuántos son. Están ordenados por cuánto se salen.
    const MAX = 3;
    const muestra = lista.slice(0, MAX);

    const filas = muestra.map(r => {
      const marca = r.coincide === true
        ? '<span class="fdd__ok" title="el signo coincide con el que predice la física de esta falla">✓</span>'
        : '';
      // En el título emergente va el nombre largo, la banda y QUÉ SENSORES
      // forman el residuo: son los que se encienden en ámbar en la máquina.
      return `<li class="fdd__res" title="${esc(r.nombre)} · banda p95 ${num(r.p95, 3)} ` +
             `· sensores: ${esc(r.sensores.join(', '))}">
        <span class="fdd__res-n">${esc(r.corto)}</span>
        <span class="fdd__res-v">${r.flecha} ${num(r.valor, 3)}${unidad(r.unidad)}${marca}</span>
      </li>`;
    }).join('');
    ve.innerHTML =
      // «4 de 11» y no «4 de 11 residuos»: con el título completo la línea mide
      // 600 px y la tarjeta da 506. Lo que significa va en el título emergente.
      `<h3 class="fdd__h">Lo que ve el modelo` +
      `<span class="fdd__cuenta" title="${lista.length} de los 11 residuos se salen ` +
      `de su banda de ruido">${lista.length} de 11</span></h3>` +
      (lista.length
        // No hace falta una línea «y N más»: el encabezado ya dice cuántos
        // residuos se salen en total, y aquí se ven los tres que más se salen.
        ? `<ul class="fdd__lista">${filas}</ul>`
        : '<p class="fdd__nada">Ningún residuo se sale de su banda de ruido.</p>') +
      // El rótulo dice CUÁL de los dos juegos de residuos se está mirando: con
      // la tecla R se muestran los limpios, y decir «con ruido» ahí era falso.
      // Cuando se salen más de los que caben, el pie lo dice: si no, la
      // tarjeta decía «5 de 11» y enseñaba tres sin avisar.
      (lista.length > MAX
        ? (ruido
            ? `<p class="fdd__pie" title="se salen ${lista.length}; se ven los ` +
              `${MAX} que más se alejan de su banda">Los ${MAX} más alejados ` +
              `de los ${lista.length} · <b>con ruido</b></p>`
            : `<p class="fdd__pie fdd__pie--sinruido" title="se salen ${lista.length}; ` +
              `se ven los ${MAX} que más se alejan de su banda">Los ${MAX} más ` +
              `alejados de los ${lista.length} · <b>sin ruido</b> (R)</p>`)
        : (ruido
            ? `<p class="fdd__pie" title="lo que el modelo lee son los residuos, ` +
              `no las lecturas de los sensores">Residuos <b>con ruido</b></p>`
            : `<p class="fdd__pie fdd__pie--sinruido" title="lo que el modelo lee son ` +
              `los residuos, no las lecturas de los sensores">Residuos ` +
              `<b>sin ruido</b> (R)</p>`));
  }

  /** Tarjeta 2: los votos de los 100 árboles y la decisión. */
  function pintarModelo(diag, { ms = null, repeticiones = 1, rechazo = null, persist = null,
                               sinLectura = null, ruido = true, colores = null } = {}) {
    // «Todavía no hay lectura» y «el motor se niega» son dos cosas distintas.
    // Antes los pasos de falla reutilizaban la tarjeta del rechazo y decían
    // «fuera de lo que el modelo aprendió», que allí es sencillamente falso.
    if (sinLectura) {
      mo.innerHTML =
        `<h3 class="fdd__h">El modelo</h3>` +
        `<p class="fdd__clase fdd__clase--una">Todavía no hay lectura` +
        `<span class="fdd__sub">${esc(sinLectura)}</span></p>`;
      return;
    }
    if (rechazo) {
      // El texto del motor es largo; aquí va el titular y el motivo entero
      // queda en el título emergente y en la otra tarjeta.
      mo.innerHTML =
        `<h3 class="fdd__h">El modelo</h3>` +
        `<p class="fdd__clase fdd__clase--no" title="${esc(rechazo)}">No diagnostica` +
        `<span class="fdd__sub">fuera de lo que el modelo aprendió</span></p>` +
        `<p class="fdd__pie">Sin casillas: el bosque respondería, y mal.</p>`;
      return;
    }
    const d = diag.diagnostico;
    const clases = FDD_DATOS.modelo.clases;
    // Una casilla por árbol, en el orden de las clases: 100 en total. C9 · A6:
    // cada una del color de su clase, el mismo de los abetos y de la leyenda.
    const casillas = htmlCasillas(d.votos, colores);
    const n = d.votos.reduce((a, b) => a + b, 0);
    // La confianza va aquí, junto a la clase, y no en un pie: a 36 px el pie
    // ocupaba dos líneas y echaba el contenido fuera de la tarjeta. El tiempo
    // de cálculo se va al encabezado por lo mismo.
    // La confianza se rotula SOLO en el paso de una lectura, que es a lo que se
    // refiere. En los pasos de persistencia lo que decide es si las lecturas
    // coinciden, y repetir la confianza de la primera despistaba y, a 36 px,
    // echaba la lista de lecturas fuera de la tarjeta.
    // En el panel flotante el nombre largo de la clase ocupaba dos líneas y
    // empujaba la tarjeta fuera. Se usa el corto y el largo queda en el título
    // emergente. Lo mismo con el rótulo de la confianza.
    const conf = `<span class="fdd__sub" title="media de las probabilidades de ` +
      `los 100 árboles">confianza ${num(d.confianza, 2)}</span>`;
    const cabeza = persist
      ? (persist.decision
          ? `<p class="fdd__clase" title="${esc(nombreClase(persist.decision))}">` +
            `${esc(CLASE_CORTA[persist.decision] || nombreClase(persist.decision))}` +
            `<span class="fdd__sub">las ${persist.N} lecturas coinciden</span></p>`
          : `<p class="fdd__clase fdd__clase--no">Sin diagnóstico` +
            `<span class="fdd__sub">las ${persist.N} lecturas discrepan</span></p>`)
      : `<p class="fdd__clase fdd__clase--una" title="${esc(d.clase_nombre)}">` +
        `${esc(CLASE_CORTA[d.clase] || d.clase_nombre)}` +
        `<span class="fdd__sub">una lectura, no un diagnóstico</span>${conf}</p>`;
    const lecturas = persist
      ? `<ol class="fdd__lecturas">${persist.lecturas.map((l, i) =>
          `<li title="${esc(nombreClase(l.clase))}"><b>${i + 1}</b> ` +
          `${esc(CLASE_LEYENDA[l.clase] || CLASE_CORTA[l.clase] || nombreClase(l.clase))}</li>`).join('')}</ol>`
      : '';
    mo.innerHTML =
      `<h3 class="fdd__h">El modelo<span class="fdd__cuenta"><span class="fdd__cual">${n} votos</span>` +
      (ms !== null ? ` · ${tiempo(ms)}` : '') + `</span></h3>` +
      // Cuando el número sale de repetir, se dice: no es una sola medición.
      (ms !== null && repeticiones > 1
        ? `<p class="fdd__repeticiones">media de ${repeticiones} repeticiones</p>` : '') +
      `<div class="fdd__votos">${casillas}</div>` +
      // C9 · A9: con los votos empatados arriba, decide la media de las
      // probabilidades (predict_proba), no la mayoría. Se enseña si pasa en la
      // lectura a la vista.
      `<p class="fdd__empate" hidden>empate de votos: decide la media de probabilidades</p>` +
      cabeza + lecturas;
    ultimos = { colores };
    marcarEmpate(d.votos);
  }

  let ultimos = { colores: null };
  /** Las 100 casillas de unos votos, en el orden de las clases. */
  function htmlCasillas(votos, colores) {
    const clases = FDD_DATOS.modelo.clases;
    let html = '';
    clases.forEach((k, i) => {
      for (let j = 0; j < votos[i]; j++) {
        html += `<i class="fdd__voto" data-clase="${k}"` +
                (colores ? ` style="background:${colores[k]}"` : '') +
                ` title="${esc(nombreClase(k))}"></i>`;
      }
    });
    return html;
  }
  function marcarEmpate(votos) {
    const e = mo.querySelector('.fdd__empate');
    if (!e) return;
    const max = Math.max(...votos);
    e.hidden = votos.filter(v => v === max).length < 2;
  }
  /**
   * C9 · A10: las casillas siguen a la lectura que está a la vista («lectura k
   * de N»). La tarjeta (clase, confianza, decisión de las N) no cambia.
   */
  function verLectura({ votos, k, N, colores }) {
    const caja = mo.querySelector('.fdd__votos');
    if (!caja) return;
    caja.innerHTML = htmlCasillas(votos, colores || ultimos.colores);
    const cual = mo.querySelector('.fdd__cual');
    if (cual) cual.textContent = N > 1 ? `lectura ${k + 1} de ${N}` : `${votos.reduce((a, b) => a + b, 0)} votos`;
    marcarEmpate(votos);
  }

  return {
    pintarVe, pintarModelo, verLectura,
    /** El pie que declara qué es en vivo y qué precalculado. */
    nota() {
      return 'En vivo: el recorrido de los 100 árboles y el recuento de votos. ' +
             'Precalculado: el estado de la máquina y el ruido, resueltos en ' +
             'Python. ' + CIFRA_RESUMEN.texto + ' (' + CIFRA_RESUMEN.fuente + ', simulado).';
    },
    limpiar() { ve.innerHTML = ''; mo.innerHTML = ''; },
  };
}
