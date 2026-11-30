// La barra de navegación: lo mismo que hacen las teclas, con el ratón.
//
// POR QUÉ EXISTE
// En la sustentación el modelo lo mueve una persona de pie, con el portátil
// conectado al proyector. Si lo único que mueve la escena son las teclas, hay
// que estar sentado y acordarse de ellas. La barra pone a la vista lo que se
// puede hacer: la escena en la que estamos, en qué paso, y los botones del
// paso. El teclado sigue funcionando igual: los dos caminos llaman a lo mismo.
//
// REGLAS
// - Ningún botón entra en el recorrido del tabulador (`tabindex="-1"`): Tab es
//   de la escena 2, para elegir equipo, y si los botones lo robaran la tecla
//   dejaría de hacer lo suyo. Después de cada clic el botón suelta el foco,
//   para que el anillo del foco no quede encima de la pantalla.
// - La barra NO escribe cifras ni nombres a mano: las escenas, los pasos y los
//   casos salen del guion.
// - El estado se ve: el botón de la escena y el del paso en los que estamos van
//   marcados, y los de ruido y N dicen en qué posición están.

/**
 * @param {HTMLElement} raiz  el <header id="barra">
 * @param {(accion: string, valor: any) => void} hacer  qué hacer con cada clic
 */
export function crearBarra(raiz, hacer) {
  const grupoEscenas = raiz.querySelector('#barra-escenas');
  const grupoPasos = raiz.querySelector('#barra-pasos');
  const grupoExtra = raiz.querySelector('#barra-extra');

  /** Un botón. `v` es lo que se le pasa a `hacer` junto con la acción. */
  function boton(texto, accion, valor, extra = {}) {
    const b = document.createElement('button');
    b.className = 'btn' + (extra.clase ? ' ' + extra.clase : '');
    b.type = 'button';
    b.tabIndex = -1;                  // Tab es de la escena 2, no de la barra
    b.textContent = texto;
    b.dataset.accion = accion;
    b.dataset.valor = String(valor);
    if (extra.titulo) { b.title = extra.titulo; b.setAttribute('aria-label', extra.titulo); }
    if (extra.marcado != null) {
      b.setAttribute('aria-pressed', extra.marcado ? 'true' : 'false');
      b.classList.toggle('btn--puesto', !!extra.marcado);
    }
    if (extra.apagado) { b.disabled = true; b.classList.add('btn--apagado'); }
    return b;
  }

  function poner(grupo, botones) {
    grupo.textContent = '';
    for (const b of botones) grupo.appendChild(b);
  }

  // Un solo oyente para toda la barra: los botones se rehacen en cada paso y
  // con un oyente por botón habría que acordarse de quitarlos.
  raiz.addEventListener('click', ev => {
    const b = ev.target.closest('button');
    if (!b || b.disabled || !raiz.contains(b)) return;
    hacer(b.dataset.accion, b.dataset.valor);
    b.blur();                         // el anillo del foco no se queda puesto
  });

  return {
    /**
     * Rehace la barra con el estado de ahora.
     * @param {object} d  { escenas, escena, iPaso, nPasos, casos, caso,
     *                      ruido, ruidoVale, N, Nvale, vista2, vistaVale }
     */
    pintar(d) {
      // C7 · C: «Inicio» (la Apertura, escena 0), las cuatro escenas y, al
      // final, «Preguntas».
      poner(grupoEscenas, [...d.escenas.map(e =>
        boton(e.n === 0 ? e.corto : `${e.n} ${e.corto}`, 'escena', e.n,
              { titulo: e.n === 0 ? `${e.titulo} (0)` : `Escena ${e.n}: ${e.titulo}`,
                marcado: !d.preguntas && e.n === d.escena })),
        boton('Preguntas', 'preguntas', 1,
              { titulo: 'Preguntas (→ en el último paso)', marcado: !!d.preguntas })]);

      // Los pasos del RECORRIDO. Los de reserva no llevan número porque no
      // cuentan en «paso i de n»; se llega a ellos con su tecla o, en la
      // escena 4, con el botón del caso.
      poner(grupoPasos, Array.from({ length: d.nPasos }, (_, i) =>
        boton(String(i + 1), 'paso', i,
              { titulo: `Paso ${i + 1} de ${d.nPasos}`,
                marcado: !d.reserva && i === d.iPaso, clase: 'btn--n' })));

      const extra = [];
      if (d.vistaVale) {
        for (const [v, t] of [['ambas', 'Ambas'], ['planta', 'Planta'], ['azotea', 'Azotea']]) {
          extra.push(boton(t, 'vista2', v,
                           { titulo: `Vista: ${t.toLowerCase()} (tecla P)`,
                             marcado: d.vista2 === v }));
        }
      }
      if (d.casos && d.casos.length) {
        for (const c of d.casos) {
          extra.push(boton(c.tecla, 'caso', c.id,
                           { titulo: `${c.titulo} (tecla ${c.tecla})`,
                             marcado: c.id === d.caso, clase: 'btn--n' }));
        }
        // Ruido y N solo valen en los pasos que los tienen. Apagados, siguen a
        // la vista: así se ve que existen y que aquí no aplican.
        extra.push(boton(d.ruido ? 'Con ruido' : 'Sin ruido', 'ruido', '1',
                         { titulo: 'Ruido de instrumento sí/no (tecla R)',
                           marcado: d.ruidoVale && !d.ruido, apagado: !d.ruidoVale }));
        extra.push(boton(`N = ${d.N}`, 'N', '1',
                         { titulo: 'Número de lecturas (tecla N)',
                           marcado: d.Nvale && d.N !== 3, apagado: !d.Nvale }));
        // C10 · C4: vuelve a mediodía al instante, para explicar números con
        // claridad (el reloj de día y noche sigue corriendo desde ahí).
        extra.push(boton('Día', 'dia', '1', { titulo: 'Volver a mediodía (tecla G)' }));
      }
      poner(grupoExtra, extra);
    },
  };
}
