// Ensamblado: teclas, pasos, temas, respaldo 2D y el validador del plano.

import { TEMAS, ORIGENES } from './datos/tema.js';
import { PLANO, validarPlano } from './datos/plano.js';
import { ESCENAS, CAMARAS, pasosPlanos, CIERRE_EN_PREGUNTAS } from './datos/guion.js';
import { montarEscalado, DISENO } from './app/escalado.js';
import { crearVisor, hayWebGL } from './app/visor3d.js';
import { crearRotulos } from './app/rotulos.js';
import { crear2D } from './app/respaldo2d.js';
import { crearUI } from './app/ui.js';
import { crearEscena1 } from './escenas/escena1.js';
import { crearEscena2 } from './escenas/escena2.js';
import { crearEdificio } from './escenas/edificio.js';
import { crearEscena3 } from './escenas/escena3.js';
import { crearApertura } from './escenas/apertura.js';
import { crearEscena4 } from './escenas/escena4.js';
import { crearPanelFDD } from './app/panelfdd.js';
import { crearFicha } from './app/ficha.js';
import { crearBarra } from './app/barra.js';
import { EQUIPOS } from './datos/equipos.js';
// `escenario` ya es el div del escenario, así que el del motor entra con otro
// nombre.
import { CASOS, escenario as escenarioFDD, leer, persistencia,
         sensoresEncendidos, COMPONENTE_DE_CLASE, CLASE_CORTA, CLASE_LEYENDA, nombreClase,
         votosPorArbol, residuosDeRealizacion } from './datos/fdd.js';
import { numMil } from './datos/cifras.js';

const $ = s => document.querySelector(s);

const estado = {
  tema: 'claro',
  i: 0,                    // índice en la lista plana de pasos
  animar: true,
  modo2d: false,
  ayuda: false,
  verFps: false,     // el contador es instrumentación: se enciende con D
  fps: 0,
  // escena 4
  ruido: true,       // R alterna, solo en el caso incipiente
  N: 3,              // N alterna entre 3 y 5
  // escena 2
  equipo: 0,         // índice en EQUIPOS_TAB; Tab y Mayús+Tab lo mueven
  verEquipo: false,  // si hay un equipo seleccionado (lo enciende Tab)
  vista2: 'ambas',   // tecla P: planta, azotea o las dos
  // C10 · B: se mantienen al cambiar de paso y de escena, hasta otra pulsación.
  tarjetas: true,    // L: las tarjetas flotantes del 3D (y de la vista 2D)
  panelPlegado: false, // J: el panel de la derecha, plegado a una pestaña
};

const lista = pasosPlanos(ESCENAS);
const escenario = $('#escenario');
const escalado = montarEscalado(escenario);

const ui = crearUI({
  titulo: $('#panel-titulo'), frases: $('#panel-frases'),
  franjaPartes: $('#franja-partes'), ayuda: $('#ayuda'), aviso: $('#aviso'),
  rotuloFijo: $('#rotulo-fijo'), panelSellos: $('#panel-sellos'),
});

const barra = crearBarra($('#barra'), (a, v) => accionBarra(a, v));
const rotulos = crearRotulos($('#capa-rotulos'));

/**
 * C10 · B: qué tarjetas se ven. Con «Tarjetas» encendido, todas menos las que
 * se cerraron con un clic en su punto; apagado, solo las que se abrieron así.
 * Los clics valen para el paso en el que se hicieron. El rótulo fijo, la
 * franja y la leyenda del bosque NO son tarjetas: no se esconden nunca.
 */
const toque = { i: -1, abiertas: new Set(), cerradas: new Set() };
function tarjetaVisible(id) {
  if (toque.i !== estado.i) { toque.i = estado.i; toque.abiertas.clear(); toque.cerradas.clear(); }
  return estado.tarjetas ? !toque.cerradas.has(id) : toque.abiertas.has(id);
}
function pulsarPunto(id) {
  tarjetaVisible(id);                         // pone al día el paso del toque
  const s = estado.tarjetas ? toque.cerradas : toque.abiertas;
  if (s.has(id)) s.delete(id); else s.add(id);
  if (visor) visor.invalidar();
  if (estado.modo2d) vista2d.pintar(actual(), tema(), ultimoFDD);
}
rotulos.tarjetas(tarjetaVisible);
rotulos.alPulsarPunto(pulsarPunto);
const panelFDD = crearPanelFDD($('#fdd'));
const vista2d = crear2D($('#lienzo2d'));
vista2d.tarjetas(tarjetaVisible);
// C10 · B6: en la vista 2D, un clic en un punto abre o cierra su tarjeta.
$('#lienzo2d').addEventListener('click', ev => {
  const pt = ev.target.closest && ev.target.closest('[data-punto]');
  if (pt) pulsarPunto(pt.dataset.punto);
});

/** C10 · B: el estado de «Tarjetas» y «Panel», a la vista y aplicado. */
function aplicarTarjetasYPanel() {
  for (const [acc, on] of [['tarjetas', estado.tarjetas], ['panel', estado.panelPlegado]]) {
    const b = document.querySelector(`#barra button[data-accion="${acc}"]`);
    if (b) { b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.classList.toggle('btn--puesto', on); }
  }
  $('#panel').classList.toggle('panel--plegado', estado.panelPlegado);
  if (visor) {
    const d = desplazamientoCamara();
    visor.desplazar(d.x, d.y, d.z);
    visor.invalidar();
  }
  recolocarLeyenda();
  if (estado.modo2d) { vista2d.zonaLibre(zonaLibre()); vista2d.pintar(actual(), tema(), ultimoFDD); }
}
$('#panel-pestana').addEventListener('click', () => {
  estado.panelPlegado = false; aplicarTarjetasYPanel();
});
const ficha = crearFicha($('#ficha'));

/** Los equipos que recorre Tab en la escena 2, en el orden del plano. */
const EQUIPOS_TAB = Object.keys(EQUIPOS);

// --- el plano se valida al cargar; si falla, se ve --------------------------
const chequeo = validarPlano(PLANO);
if (!chequeo.ok) {
  ui.mostrarAviso(
    `El plano no es consistente (${chequeo.errores.length} ${chequeo.errores.length === 1 ? 'error' : 'errores'}): ` +
    chequeo.errores.slice(0, 3).join('; ') +
    (chequeo.errores.length > 3 ? '; …' : '') + '. Revisa src/datos/plano.js.');
}
console.info('[plano]', chequeo.ok ? 'consistente' : 'INCONSISTENTE',
             '· avisos:', chequeo.avisos);

// --- 3D, si se puede -------------------------------------------------------
let visor = null, escena1 = null, escena2 = null, escena3 = null,
    escena4 = null, apertura = null;
// El edificio es UNO solo, compartido: las escenas que pasan dentro lo
// encienden y le dicen qué muros quitar. Así no hay dos edificios a dos
// escalas, que es lo que pasaría si cada escena levantara el suyo.
let edificio = null;
const puedeWebGL = hayWebGL();
if (!puedeWebGL) {
  estado.modo2d = true;
  ui.mostrarAviso('Esta máquina no tiene WebGL: se usa la vista 2D de respaldo, ' +
                  'con los mismos datos y las mismas teclas.', 'nota');
} else {
  visor = crearVisor($('#lienzo3d'), {
    alPerderContexto: () => {
      estado.modo2d = true;
      aplicarModo();
      ui.mostrarAviso('Se perdió el contexto 3D: se pasa a la vista 2D de respaldo. ' +
                      'V vuelve a intentarlo.', 'nota');
    },
  });
  escena1 = crearEscena1();
  visor.escena.add(escena1.raiz);
  edificio = crearEdificio();
  visor.escena.add(edificio.raiz);
  escena2 = crearEscena2();
  visor.escena.add(escena2.raiz);
  escena3 = crearEscena3();
  visor.escena.add(escena3.raiz);
  apertura = crearApertura();
  visor.escena.add(apertura.raiz);
  // C7 · C1: el ciclo de día y noche de la Apertura mueve la luz del visor y
  // enciende farolas, vidrio y ventanas.
  apertura.relojDe(() => (cieloFijo != null ? cieloFijo : faseDelReloj(relojDia)));
  apertura.alCiclo(f => {
    const n = visor.cicloLuz(f, tema());
    if (edificio) edificio.luces(n, tema());
    return n;
  });
  escena4 = crearEscena4();
  visor.escena.add(escena4.raiz);
}

function tema() { return TEMAS[estado.tema]; }

function aplicarTema() {
  const t = tema();
  const r = document.documentElement;
  for (const [k, v] of Object.entries(t)) {
    if (typeof v === 'string' && v.startsWith('#')) r.style.setProperty('--' + k, v);
  }
  r.dataset.tema = estado.tema;
  if (escena1) escena1.aplicarTema(t);
  if (edificio) edificio.aplicarTema(t);
  if (escena2) escena2.aplicarTema(t);
  if (escena3) escena3.aplicarTema(t);
  if (apertura) apertura.aplicarTema(t);
  if (escena4) escena4.aplicarTema(t);
  if (visor) { visor.aplicarLuz(actual().paso?.luz || actual().escena.luz || 'dia', t); visor.invalidar(); }
  faseAplicada4 = null;      // el cielo del paisaje se repinta con el tema nuevo
  vista2d.zonaLibre(zonaLibre());
  vista2d.pintar(actual(), t, ultimoFDD);
}

function actual() { return lista[estado.i]; }

/**
 * Las zonas que el panel flotante y la franja ocupan encima del 3D, en píxeles
 * del diseño. Se leen del DOM, no se escriben a mano: si el panel cambia de
 * ancho, los rótulos y la cámara se enteran solos.
 */
/** La zona de pantalla que queda libre a la izquierda del panel y sobre la franja. */
function zonaLibre() {
  const panel = $('#panel'), franja = $('#franja');
  // El alto de la barra se MIDE del DOM, no se escribe: si la barra cambia de
  // filas o de cuerpo, la cámara y los rótulos se enteran solos.
  const x = 24, y = ($('#barra').offsetHeight || 0) + 12;
  return { x, y,
           w: (panel.offsetLeft || DISENO.ancho) - 24 - x,
           h: (franja.offsetTop || DISENO.alto) - 16 - y };
}

function zonasFlotantes() {
  const caja = el => el && el.offsetParent
    ? { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight }
    : null;
  const rf = $('#rotulo-fijo');
  const lb = $('#leyenda-bosque');
  return [caja($('#barra')), caja($('#panel')), caja($('#franja')),
          rf && rf.style.display !== 'none' ? caja(rf) : null,
          lb && !lb.hidden ? caja(lb) : null].filter(Boolean);
}

/**
 * Cuánto hay que correr el centro de la cámara para que lo que se mira caiga
 * en la zona libre y no debajo del panel ni de la franja.
 */
function desplazamientoCamara() {
  const z = zonaLibre();
  // `z` (el aumento) abre la ventana lo justo para que lo que antes llenaba la
  // pantalla entera quepa en la zona libre, y el desplazamiento lleva el centro
  // de la cámara al centro de esa zona. La abertura es la mitad de lo que haría
  // falta para encoger en proporción exacta: con la abertura entera la máquina
  // quedaba diminuta, y lo que importa es que no la tape el panel.
  const aumento = 1 + (DISENO.ancho / z.w - 1) * 0.5;
  const cx = z.x + z.w / 2, cy = z.y + z.h / 2;
  return { x: DISENO.ancho / 2 - cx * aumento,
           y: DISENO.alto / 2 - cy * aumento,
           z: aumento };
}

/**
 * Los distintivos de modo, que viven en la franja y no encima del 3D.
 * Se calculan ANTES de pintar la franja: cuando los ponía `aplicarModo`, que
 * corre al final, la franja iba un paso por detrás y la marca de «sin ruido»
 * no aparecía al pulsar R.
 */
/**
 * Si el paso de ahora enseña el INTERIOR del local. En el paso del exterior el
 * edificio está cerrado: ni las vistas de P ni el equipo que elige Tab se ven,
 * así que esas teclas no hacen nada y la franja no las anuncia.
 */
function enLocal(e = actual()) {
  return e.escena.n === 2 && !e.pendiente && !e.paso?.muestra?.cerrado;
}

function modosActuales() {
  const enEscena2 = enLocal();
  const cod = equipoActivo();
  return [
    estado.modo2d ? 'Vista 2D de respaldo' : '',
    estado.animar ? '' : 'Animaciones en pausa',
    (actual().paso?.ruidoAlterna && !estado.ruido) ? 'Sin ruido de instrumento' : '',
    // Cortos: con «Solo la planta» y el equipo elegido, la franja se salía 93 px.
    (enEscena2 && estado.vista2 !== 'ambas')
      ? (estado.vista2 === 'planta' ? 'Planta' : 'Azotea') : '',
    // Solo el código: con «Enter abre su ficha» la franja se desbordaba 149 px.
    // Lo que hace cada tecla está en la ayuda.
    (enEscena2 && cod) ? `Equipo ${cod}` : '',
  ].filter(Boolean);
}

/**
 * Los rótulos del 3D se esconden mientras hay una capa encima (la ayuda o la
 * ficha): si no, se leen a través y se mezclan con el texto de la capa.
 */
function aplicarVelos() {
  const tapado = estado.ayuda || ficha.abierta;
  $('#capa-rotulos').style.display = (tapado || estado.modo2d) ? 'none' : '';
  // El panel y la franja también se esconden: la capa los cubre y, con el
  // fondo semitransparente, su texto se leía a través del de la capa.
  $('#panel').style.display = tapado ? 'none' : '';
  $('#franja').style.display = tapado ? 'none' : '';
  // La barra también: la ayuda y la ficha ocupan la pantalla entera y sus
  // botones se leían a través.
  $('#barra').style.display = tapado ? 'none' : '';
  if (!tapado) ui.ajustarFranja();      // C11 · C: medida con la franja a la vista
}

function aplicarModo() {
  $('#lienzo3d').style.display = estado.modo2d ? 'none' : '';
  $('#lienzo2d').style.display = estado.modo2d ? '' : 'none';
  aplicarVelos();
  ui.modos = modosActuales();
  // en 2D el rótulo fijo se dibuja dentro del SVG, así que el de HTML sobra
  const rf = $('#rotulo-fijo');
  rf.style.display = (!estado.modo2d && rf.dataset.hay) ? '' : 'none';
  // C7 · E: el bosque es del 3D; en 2D su leyenda no tiene a qué referirse.
  $('#leyenda-bosque').classList.toggle('en-2d', estado.modo2d);
  if (estado.modo2d) { vista2d.zonaLibre(zonaLibre()); vista2d.pintar(actual(), tema(), ultimoFDD); }
}

/** Lo último que se pintó de la escena 4, para que la vista 2D lo dibuje. */
let ultimoFDD = null;

/**
 * Pinta la escena 4 en el paso actual. Los cuatro tiempos de cada caso:
 *   falla        la máquina se ve fallar (suciedad, ventiladores lentos); el
 *                modelo todavía no ha leído nada
 *   lectura      UNA lectura: residuos fuera de banda y votos. No es diagnóstico
 *   persistencia N lecturas; solo si coinciden se emite
 *   veredicto    ¿acertó? La falla sigue viéndose como falla y lo que el modelo
 *                señala lleva un ANILLO propio, verde si acertó
 *   rechazo      el motor se niega: nada de casillas ni de clase
 */
/**
 * La leyenda del bosque (C7 · E), fija encima del rótulo fijo. `null` la
 * esconde. Su sitio se mide del rótulo fijo, no se escribe.
 */
function leyendaBosque(html) {
  const el = $('#leyenda-bosque');
  if (!html) { el.hidden = true; el.innerHTML = ''; return; }
  el.innerHTML = html;
  el.hidden = false;
  recolocarLeyenda();
}
/** Encima del rótulo fijo, midiéndolo cuando ya está a la vista. */
function recolocarLeyenda() {
  const el = $('#leyenda-bosque');
  if (!el || el.hidden) return;
  const rf = $('#rotulo-fijo');
  const visible = rf && rf.offsetHeight > 0 && getComputedStyle(rf).display !== 'none';
  el.style.bottom = (visible ? (parseFloat(getComputedStyle(rf).bottom) || 92) + rf.offsetHeight + 14 : 92) + 'px';
}

/**
 * C9 · A5: el voto de cada árbol en una lectura. Se recorre cada árbol con la
 * regla del motor (`votosPorArbol`) y se comprueba, clase a clase, que la suma
 * es el `votos` que devolvió el motor. Si no lo fuera, los abetos se pintan
 * ORDENADOS POR CLASE (el reparto del motor, sin decir qué árbol vota qué) y
 * la leyenda lo dice.
 */
function arbolesDe(votos, residuos) {
  const porArbol = votosPorArbol(residuos);
  const suma = new Array(votos.length).fill(0);
  for (const k of porArbol) suma[k]++;
  if (suma.every((n, i) => n === votos[i])) return { votos, porArbol, ordenados: false };
  const orden = [];
  votos.forEach((n, k) => { for (let j = 0; j < n; j++) orden.push(k); });
  return { votos, porArbol: orden, ordenados: true };
}

/** El recorrido del bosque por las lecturas del paso (C8 · C1). */
let recorridoBosque = null;
/** Las pruebas pueden fijar una lectura y que el bucle no la cambie. */
let fijaLectura = false;
function verLecturaBosque(k) {
  const r = recorridoBosque;
  if (!r || !escena4 || k === r.k) return;
  r.k = k;
  const clases = FDD_DATOS.modelo.clases;
  const L = r.lecturas[k];
  const N = r.lecturas.length;
  escena4.abetos.votos(L.porArbol, clases);
  if (ultimoFDD) ultimoFDD.bosque = { clases, votos: L.votos, lectura: k, N, ordenados: L.ordenados };
  const t2 = tema();
  const chips = clases.map((c, i) => ({ c, n: L.votos[i] })).filter(x => x.n > 0)
    .map(x => `<span class="rotulo__chipt" title="${nombreClase(x.c)}"><i class="rotulo__chip" ` +
              `style="background:${t2.clases[x.c]}"></i>${CLASE_LEYENDA[x.c] || x.c} ${x.n}</span>`).join('');
  // El sello va en la línea del título: en una línea propia, la caja crecía
  // hasta tapar el compresor.
  leyendaBosque(
    `<span class="rotulo__titulo">Los 100 árboles · lectura ${k + 1} de ${N}` +
    `${r.usaRuido ? '' : ' · sin ruido'}${L.ordenados ? ' · ordenados por clase' : ''} ` +
    `<span class="sello" title="el voto de cada árbol, recorrido con la regla del motor FDD ` +
    `1.0.1 sobre una lectura simulada">${ORIGENES.calculadoMotor.etiqueta}</span></span>` +
    `<span class="rotulo__dato rotulo__chips">${chips}</span>`);
  // En la lista del panel se resalta la lectura que está a la vista, y las
  // 100 casillas pasan a ser las de esa lectura (C9 · A10).
  document.querySelectorAll('#fdd-modelo .fdd__lecturas li').forEach((li, i) =>
    li.classList.toggle('fdd__lectura--vista', N > 1 && i === k));
  panelFDD.verLectura({ votos: L.votos, k, N, colores: t2.clases });
  if (visor) visor.invalidar();
}

function pintarFDD(paso) {
  // OJO: las tarjetas se pintan SIEMPRE, haya 3D o no. El prompt pide que el
  // diagnóstico funcione sin WebGL, y `escena4` solo existe si hay 3D.
  const t = tema();
  const datosCaso = escenarioFDD(paso.caso);
  const real = datosCaso.entradas.falla;
  // La tecla R solo tiene efecto en los pasos que la declaran. Cuando está
  // activa, TODO lo visible cambia a la vez: residuos, votos, panel y marca.
  const usaRuido = paso.ruidoAlterna ? estado.ruido : true;

  if (escena4) {
    escena4.raiz.visible = true;
    escena4.apagar(paso.fase === 'rechazo', t);
    // La falla se muestra como lo que es (suciedad, ventiladores lentos), no
    // con un color de alarma: el ámbar es de los sensores y los residuos que
    // se salen, y el anillo es de lo que señala el modelo.
    escena4.mostrarFalla(paso.fase === 'rechazo' ? 'sano' : real,
                         datosCaso.entradas.severidad, t);
    escena4.senalar([], t);
  }
  const encender = (claves) => { if (escena4) escena4.encenderSensores(claves, t); };
  const senalar = (ids, acierta) => { if (escena4) escena4.senalar(ids, t, acierta); };

  ultimoFDD = { encendidos: new Set(), senalado: [], real, fase: paso.fase,
                suciedad: paso.fase === 'rechazo' ? 0 : (real === 'condensador_sucio'
                  ? datosCaso.entradas.severidad : 0) };

  // C7 · E: el bosque y las barras. Sin lectura, árboles grises y barras a cero.
  const bosqueSinLectura = () => {
    recorridoBosque = null;
    if (escena4) { escena4.abetos.votos(null); escena4.bosque.residuos([]); }
    leyendaBosque(null);
  };

  if (paso.fase === 'rechazo') {
    bosqueSinLectura();
    const { sim } = leer(paso.caso);
    encender(new Set());
    const corto = 'No hay lectura: la carga 0,30 está por debajo de 0,40, ' +
                  'que es el límite de lo que el modelo aprendió.';
    panelFDD.pintarVe(null, real,
      { rechazo: corto, detalle: sim.rechazo ? sim.rechazo.texto : null });
    panelFDD.pintarModelo(null, { rechazo: sim.rechazo ? sim.rechazo.texto : null });
    return;
  }

  // C9 · A7: el paso del bosque tampoco tiene lectura: los abetos en gris.
  if (paso.fase === 'falla' || paso.fase === 'bosque') {
    // El público ve la falla; el modelo todavía no ha leído nada. Esto NO es
    // un rechazo: decir aquí «fuera de lo que el modelo aprendió» era falso.
    bosqueSinLectura();
    encender(new Set());
    panelFDD.pintarVe(null, real,
      { rechazo: 'Todavía no se ha tomado ninguna lectura.' });
    // En el paso de la máquina sana no hay ninguna falla que anunciar: decir
    // «la máquina ya falla» contradecía al panel de al lado, que dice que está
    // sana. El texto sale del estado real del paso.
    panelFDD.pintarModelo(null, { sinLectura: real === 'sano'
      ? 'la máquina está sana, y nadie ha mirado todavía'
      : 'la máquina ya falla, pero nadie ha mirado todavía' });
    return;
  }

  const { sim, diag, ms, repeticiones } = leer(paso.caso, { ruido: usaRuido });
  const encendidos = sensoresEncendidos(sim, usaRuido);
  encender(encendidos);
  ultimoFDD.encendidos = encendidos;
  ultimoFDD.sim = sim;

  /**
   * El bosque enseña los votos de la LECTURA QUE ESTÁ EN PANTALLA (la del
   * panel, que es la lectura 1 de las N), y las barras, sus once residuos con
   * los mismos valores que el panel: con ruido o sin él (R).
   */
  /**
   * C8 · C1: el bosque enseña los votos de UNA lectura cada vez. Con N
   * lecturas (y con ruido) las recorre una tras otra, unos 2 s cada una, desde
   * el bucle; con las animaciones en pausa se queda en la lectura 1. Las
   * barras enseñan los residuos del panel (con ruido o sin él, R).
   */
  const pintarBosque = (lecturas) => {
    if (!diag || !diag.diagnostico) return;
    // C9 · A5: cada lectura lleva sus votos y sus residuos; de ahí sale el
    // voto de cada árbol. Se calcula aunque no haya 3D: la vista 2D y las
    // pruebas lo leen.
    recorridoBosque = { lecturas: lecturas.map(l => arbolesDe(l.votos, l.residuos)), k: -1, usaRuido };
    if (!escena4) return;
    escena4.bosque.residuos((sim.residuos || []).map(r => ({
      clave: r.clave, valor: usaRuido ? r.con_ruido : r.sin_ruido, p95: r.banda_p95 })));
    verLecturaBosque(0);
  };

  if (paso.fase === 'lectura') {
    panelFDD.pintarVe(sim, real, { ruido: usaRuido });
    panelFDD.pintarModelo(diag, { ms, repeticiones, ruido: usaRuido, colores: t.clases });
    pintarBosque([{ votos: diag.diagnostico.votos, residuos: diag.residuos }]);
    return;
  }

  const p = persistencia(paso.caso, estado.N);
  // Sin ruido (R) solo hay una lectura posible: la limpia.
  panelFDD.pintarVe(sim, real, { ruido: usaRuido });
  panelFDD.pintarModelo(diag, { ms, repeticiones, persist: p, ruido: usaRuido, colores: t.clases });
  // Después del panel: así su lista ya existe y se resalta la lectura 1.
  // Lectura k: los residuos de su realización de ruido (la lectura 1 es la de
  // `diagnosticar`, con la misma semilla).
  pintarBosque(usaRuido && p.lecturas && p.lecturas.length
    ? p.lecturas.map(l => ({ votos: l.votos, residuos: residuosDeRealizacion(paso.caso, l.realizacion) }))
    : [{ votos: diag.diagnostico.votos, residuos: diag.residuos }]);

  if (paso.fase === 'veredicto') {
    const señal = [];
    if (p.decision && COMPONENTE_DE_CLASE[p.decision]) {
      señal.push(COMPONENTE_DE_CLASE[p.decision]);
    }
    senalar(señal, p.decision === real);
    ultimoFDD.senalado = señal;
    ultimoFDD.acierta = p.decision === real;
  }
}

/** Deja visible solo la escena del paso: antes cada rama lo hacía a mano. */
/**
 * Cómo se ve el edificio en este paso. Lo decide el GUION, no la escena:
 *   `edificio: true`            el corte de maqueta, como en la escena 2;
 *   `edificio: { ... }`         lo mismo con cambios (cerrado, atenuado…);
 *   sin `edificio`              no se enseña.
 * La escena 2 es la excepción: todos sus pasos están dentro, así que si no
 * dicen nada se asume el corte.
 */
const EDIFICIO_DENTRO = { corte: 1, torres: false };

function pintarEdificio(e) {
  if (!edificio) return;
  const pedido = e.pendiente ? undefined : e.paso?.muestra?.edificio;
  const cfg = pedido !== undefined ? pedido
            : (!e.pendiente && e.escena.n === 2 ? true : undefined);
  edificio.raiz.visible = cfg !== undefined && cfg !== false;
  if (edificio.raiz.visible) {
    edificio.mostrar({ ...EDIFICIO_DENTRO, ...(cfg === true ? {} : cfg) });
  }
}

function soloVisible(n) {
  if (escena1) escena1.raiz.visible = n === 1;
  if (escena2) escena2.raiz.visible = n === 2;
  if (escena3) escena3.raiz.visible = n === 3;
  if (apertura) apertura.raiz.visible = n === 0;
  if (escena4) escena4.raiz.visible = n === 4;
}

// La cuenta del pie solo mira los pasos del RECORRIDO: los de reserva no suman,
// y por eso el pie decía «13 de 15» en el último paso del recorrido.
function nPasosDe(e = actual()) {
  return e.escena.pasos.filter(p => !p.reserva).length || 1;
}

function datosPaso(e = actual()) {
  const delRecorrido = e.escena.pasos.filter(p => !p.reserva);
  return { ...e, iPaso: e.paso ? delRecorrido.indexOf(e.paso) : 0,
           reserva: !!e.paso?.reserva };
}

/**
 * Qué sellos de origen aparecen en este paso: los de sus rótulos, el del
 * rótulo fijo de la escena y, con un equipo seleccionado, el suyo.
 */
function origenesDe(e = actual()) {
  const origenes = new Set();
  for (const r of (e.paso?.rotulos || [])) if (r.origen) origenes.add(r.origen);
  for (const k of (e.paso?.sellos || [])) origenes.add(k);
  const fijo = e.paso && 'rotuloFijo' in e.paso ? e.paso.rotuloFijo : e.escena.rotuloFijo;
  if (fijo?.origen) origenes.add(fijo.origen);
  const cod = equipoActivo();
  if (cod && e.escena.n === 2 && EQUIPOS[cod]) origenes.add(EQUIPOS[cod].origen);
  return origenes;
}

function irAPaso(i, { saltarCamara = false } = {}) {
  // Saltar a un paso desde «Preguntas» (la barra, una tecla) la cierra.
  if (enPreguntas) mostrarPreguntas(false, { repintar: false });
  const antes = estado.i;
  estado.i = Math.max(0, Math.min(i, lista.length - 1));
  // Al cambiar de paso se vuelve a «con ruido»: R es un apaño para enseñar una
  // comparación, no un modo que deba arrastrarse al resto del recorrido.
  if (estado.i !== antes) estado.ruido = true;
  const e = actual();
  ui.modos = modosActuales();
  ui.pintarPaso(datosPaso(e), nPasosDe(e), origenesDe(e),
                { N: estado.N, ruido: estado.ruido });
  pintarBarra();

  // El paso que sitúa la escena 4 en el local no enseña la enfriadora ni el
  // panel del diagnóstico: no tiene caso, así que la pantalla es la de
  // cualquier otra escena.
  const esFDD = e.escena.n === 4 && !e.pendiente && !!e.paso.caso;
  $('#zona3d').classList.toggle('zona3d--fdd', esFDD);
  escenario.classList.toggle('escenario--fdd', esFDD);
  if (!esFDD) { panelFDD.limpiar(); leyendaBosque(null); recorridoBosque = null; }
  $('#tarjeta-arbol').hidden = true;

  soloVisible(e.pendiente ? 0 : e.escena.n);
  pintarEdificio(e);
  pintarLocal(e);
  // Fuera de la escena 2 no hay equipo seleccionado ni ficha que enseñar.
  if (e.escena.n !== 2 || e.pendiente) { estado.verEquipo = false; ficha.cerrar(); aplicarVelos(); }
  if (e.pendiente) {
    rotulos.definir([]);
  } else if (e.escena.n === 4 && e.paso.caso) {
    rotulos.definir([]);
    if (visor) visor.invalidar();
    pintarFDD(e.paso);
  } else if (e.escena.n === 4) {
    // El paso de «qué medir aquí»: la enfriadora no se enseña.
    if (escena4) escena4.raiz.visible = false;
    if (visor) visor.invalidar();
    rotulos.definir(e.paso.rotulos || []);
  } else if (e.escena.n === 1) {
    if (visor) visor.invalidar();
    if (escena1) {
      // El paso que sitúa el ciclo en el local no dibuja el lazo: el lazo es
      // el esquema, y ahí lo que se enseña es la máquina de verdad.
      escena1.raiz.visible = !e.paso.muestra?.local;
      if (escena1.raiz.visible) escena1.mostrar(e.paso.muestra || {});
    }
    rotulos.definir(e.paso.rotulos || []);
  } else if (e.escena.n === 2) {
    if (visor) visor.invalidar();
    pintarEscena2();
    rotulos.definir(rotulosDeLaVista(e.paso.rotulos || []));
  } else if (e.escena.n === 3) {
    if (visor) visor.invalidar();
    if (escena3) {
      // `sitio`: la escena 3 pasa en el edificio, de noche, con el local de la
      // escena 2 como escenario; sus vehículos y su regla se sitúan con las
      // anclas del edificio y de EV-02, sin coordenadas propias.
      const m = e.paso.muestra || {};
      escena3.raiz.visible = !m.local || !!m.sitio || !!m.visita;
      if (m.sitio || m.visita) {
        escena3.situar({ ...(edificio ? edificio.anclas : {}),
                         ev: escena2 ? escena2.anclas['EV-02'] : null });
      }
      if (escena3.raiz.visible) escena3.mostrar(m);
    }
    rotulos.definir(e.paso.rotulos || []);
  } else if (e.escena.n === 0) {
    if (visor) visor.invalidar();
    if (apertura) {
      apertura.raiz.visible = true;
      apertura.mostrar(e.paso.muestra || {});
    }
    rotulos.definir(e.paso.rotulos || []);
  } else {
    rotulos.definir([]);
  }

  if (visor) {
    const destino = resolverCamara(e);
    if (saltarCamara) visor.colocarYa(destino); else visor.irA(destino);
    rutaCamara = e.paso?.camaraRuta ? { def: e.paso.camaraRuta, t0: performance.now(), hecho: false } : null;
    visor.aplicarLuz(e.paso?.luz || e.escena.luz || 'dia', tema());
    // C10 · C2: el cielo de la escena 4 sigue el reloj global (se reaplica).
    faseAplicada4 = null;
    // Farolas y vidrio: encendidos en los pasos de noche, apagados de día. En
    // la Apertura los lleva el ciclo, que arranca a mediodía al entrar.
    if (edificio) edificio.luces((e.paso?.luz || e.escena.luz) === 'noche' ? 1 : 0, tema());
    // C10 · C1: el reloj NO se reinicia al entrar en la Apertura (sigue
    // corriendo); vuelve a mediodía al cargar, con 'activar' y con G.
    const d = desplazamientoCamara();
    visor.desplazar(d.x, d.y, d.z);
  }
  if (estado.modo2d) { vista2d.zonaLibre(zonaLibre()); vista2d.pintar(e, tema(), ultimoFDD); }
  aplicarModo();      // el rótulo fijo depende del paso Y del modo
  recolocarLeyenda(); // C7 · E: ya con el rótulo fijo medido
}

/**
 * Dónde cae en la pantalla cada componente que el paso pide no tapar. En
 * píxeles del lienzo, que ahora es la pantalla entera.
 */
/**
 * Lo que hace cada botón de la barra. Es el MISMO camino que usan las teclas:
 * si un día se separan, la barra y el teclado dirían cosas distintas.
 */
function accionBarra(a, v) {
  const e = actual();
  switch (a) {
    case 'ir':
      if (Number(v) < 0) atras(); else adelante();
      break;
    case 'presentacion':
      irAPresentacion();
      break;
    case 'escena':
      irAEscena(Number(v));
      break;
    case 'preguntas':
      // C7 · C: «Preguntas» es el último botón de la barra; otro clic la cierra.
      mostrarPreguntas(!enPreguntas);
      pintarBarra();
      break;
    case 'paso': {
      // El número que se ve es el del RECORRIDO: los pasos de reserva no
      // cuentan, igual que en «paso 3 de 7».
      const delRecorrido = lista
        .map((x, i) => ({ x, i }))
        .filter(({ x }) => x.escena.n === e.escena.n && x.paso && !x.paso.reserva);
      const d = delRecorrido[Number(v)];
      if (d) irAPaso(d.i);
      break;
    }
    case 'caso': {
      const j = lista.findIndex(x => x.paso && x.paso.caso === v);
      if (j >= 0) irAPaso(j);
      break;
    }
    case 'ruido':
      if (e.paso?.ruidoAlterna) {
        estado.ruido = !estado.ruido;
        irAPaso(estado.i, { saltarCamara: true });
      }
      break;
    case 'N':
      if (e.paso?.N) {
        estado.N = estado.N === 3 ? 5 : 3;
        irAPaso(estado.i, { saltarCamara: true });
      }
      break;
    case 'vista2':
      if (!enLocal()) break;
      estado.vista2 = v;
      pintarEscena2();
      rotulos.definir(rotulosDeLaVista(actual().paso.rotulos || []));
      refrescarFranjaYBarra();
      break;
    case 'pantalla':
      pantallaCompleta();
      break;
    case 'tarjetas':
      estado.tarjetas = !estado.tarjetas; aplicarTarjetasYPanel();
      break;
    case 'dia':
      aMediodia();
      break;
    case 'panel':
      estado.panelPlegado = !estado.panelPlegado; aplicarTarjetasYPanel();
      break;
    case 'ayuda':
      estado.ayuda = !estado.ayuda;
      ui.mostrarAyuda(estado.ayuda);
      aplicarVelos();
      break;
  }
}

/** La franja y la barra dicen lo mismo que el estado: se rehacen juntas. */
function refrescarFranjaYBarra() {
  ui.modos = modosActuales();
  ui.pintarPaso(datosPaso(), nPasosDe(actual()), origenesDe(actual()),
                { N: estado.N, ruido: estado.ruido });
  pintarBarra();
}

/** La barra, con el estado de ahora. Ningún texto se escribe aquí. */
function pintarBarra() {
  const e = actual();
  const delRecorrido = e.escena.pasos.filter(p => !p.reserva);
  barra.pintar({
    escenas: ESCENAS.map(x => ({ n: x.n, corto: x.corto, titulo: x.titulo })),
    escena: e.escena.n,
    iPaso: e.paso ? delRecorrido.indexOf(e.paso) : -1,
    reserva: !!e.paso?.reserva,
    nPasos: delRecorrido.length,
    casos: e.escena.n === 4 ? CASOS : null,
    caso: e.paso?.caso || null,
    ruido: estado.ruido, ruidoVale: !!e.paso?.ruidoAlterna,
    N: estado.N, Nvale: !!e.paso?.N,
    vista2: estado.vista2, vistaVale: enLocal(),
    preguntas: enPreguntas,
  });
}

// --- conexión con la presentación (solo el lado del modelo) -------------
// La presentación NO está en este repositorio: lleva datos personales. Se
// espera a su lado, en la misma carpeta, con este nombre. La diapositiva 22 es
// la del modelo: la numeración de la presentación cuenta la portada y la
// agenda.
const PRESENTACION = 'Presentacion_Final_KFC_GrupoA.html#22';
const TEXTOS_PORTADA = {
  seccion: '3D · GEMELO DIGITAL DEL SISTEMA',
  titulo: 'El sistema del KFC, en tres dimensiones',
  pie: 'Unos 10 minutos · las preguntas, al final del modelo',
};
let enPreguntas = false;

// --- C7 · B: dentro de la presentación (iframe) ---------------------------
// La presentación carga el modelo en un iframe y enseña uno u otro con un
// fundido: así la pantalla completa no se pierde al pasar de un archivo al
// otro. Se hablan por postMessage, SIEMPRE con este formato:
//   presentación → modelo  {tipo:'kfc3d', accion:'activar'} · {…, accion:'pausar'}
//   modelo → presentación  {tipo:'kfc3d', accion:'listo'} · 'volver' · 'pantalla-completa'
// Dentro del iframe el modelo arranca PAUSADO y sin robar el foco: no dibuja
// nada hasta el primer 'activar'. Abierto solo, todo sigue como antes.
const EN_IFRAME = window.parent !== window;
let bucleActivo = !EN_IFRAME;
/** Mensajes enviados y recibidos, para la página de prueba y las pruebas. */
const mensajes = [];
function avisar(accion) {
  if (!EN_IFRAME) return;
  mensajes.push({ va: accion });
  window.parent.postMessage({ tipo: 'kfc3d', accion }, '*');
}
window.addEventListener('message', ev => {
  const d = ev.data;
  if (!EN_IFRAME || ev.source !== window.parent) return;
  if (!d || typeof d !== 'object' || d.tipo !== 'kfc3d') return;
  mensajes.push({ llega: d.accion });
  if (d.accion === 'activar') activar();
  else if (d.accion === 'pausar') bucleActivo = false;
});
/** 'activar': portada puente, fundido a la Apertura y el foco del teclado. */
/** C9 · B4: marcas de tiempo de la entrada, para comprobar la portada. */
const marcasPortada = {};
function activar() {
  marcasPortada.activar = performance.now();
  aMediodia();                                            // C10 · C1
  marcasPortada.reloj = relojDia;                         // C11 · A: para la prueba
  if (enPreguntas) mostrarPreguntas(false, { repintar: false });
  irAPaso(0, { saltarCamara: true });
  const p = $('#portada');
  $('#portada-seccion').textContent = TEXTOS_PORTADA.seccion;
  $('#portada-titulo').textContent = TEXTOS_PORTADA.titulo;
  $('#portada-pie').textContent = TEXTOS_PORTADA.pie;
  p.classList.remove('portada--abre', 'portada--cierra', 'portada--preguntas');
  $('#portada-notas').hidden = true;
  p.hidden = false;
  $('#barra').classList.add('barra--fuera');
  if (!bucleActivo) { bucleActivo = true; requestAnimationFrame(bucle); }
  window.focus();
  // C8 · F: la portada se queda OPACA 0,6 s y después se funde en 0,8 s
  // (la presentación hace a la vez su propio fundido del iframe, en 0,5 s).
  requestAnimationFrame(() => {
    marcasPortada.cuadro = performance.now();             // primer cuadro dibujado
    setTimeout(entrarDesdePresentacion, 600);
  });
}

/** ⛶ y F: abierto solo, la pone el modelo; dentro, la pide a la presentación. */
function pantallaCompleta() {
  if (EN_IFRAME) { avisar('pantalla-completa'); return; }
  if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
  else document.exitFullscreen?.();
}

/** Funde al color de fondo de la presentación y se va a ella. */
function irAPresentacion() {
  // Dentro del iframe, la presentación hace el fundido: solo se le avisa.
  if (EN_IFRAME) { avisar('volver'); return; }
  const f = $('#fundido');
  f.classList.add('fundido--va');
  setTimeout(() => { location.href = PRESENTACION; }, 470);
}

/**
 * La entrada desde la presentación, en 0,8 s y sin cortes: primero se va el
 * fondo de la portada y aparece el 3D DEBAJO del encabezado; después el
 * encabezado se desvanece mientras baja la barra.
 */
function entrarDesdePresentacion() {
  const p = $('#portada');
  if (p.hidden) return;
  marcasPortada.fundido = performance.now();              // empieza a fundirse
  p.classList.add('portada--abre');                       // 0 a 0,35 s
  setTimeout(() => {
    p.classList.add('portada--cierra');                   // 0,35 a 0,8 s
    $('#barra').classList.remove('barra--fuera');
  }, 350);
  setTimeout(() => {
    p.hidden = true;
    p.classList.remove('portada--abre', 'portada--cierra');
  }, 820);
}

/** La tarjeta final, con el estilo de la portada. */
/**
 * «Preguntas»: el encabezado con el estilo de la portada, justo debajo de la
 * barra; detrás, el edificio entero girando muy despacio; la barra sigue a la
 * vista para saltar a cualquier escena (y al hacerlo se cierra). ← la cierra.
 * `repintar: false` la cierra sin volver a pintar el paso: lo usa irAPaso,
 * que va a pintar otro.
 */
function mostrarPreguntas(si, { repintar = true } = {}) {
  const p = $('#portada');
  const estaba = enPreguntas;
  enPreguntas = si;
  $('#portada-seccion').textContent = TEXTOS_PORTADA.seccion;
  $('#portada-titulo').textContent = si ? 'Preguntas' : TEXTOS_PORTADA.titulo;
  $('#portada-pie').textContent = si ? '' : TEXTOS_PORTADA.pie;
  // C7 · C3: lo que decía el cierre, con el sello de la propuesta.
  const notas = $('#portada-notas');
  notas.hidden = !si;
  const o = ORIGENES[CIERRE_EN_PREGUNTAS.usoOrigen];
  notas.innerHTML = si
    ? `<p>${CIERRE_EN_PREGUNTAS.sellos}</p>` +
      `<p>${CIERRE_EN_PREGUNTAS.uso}<span class="sello" title="${o.ayuda}">` +
      `${o.etiqueta} · ${CIERRE_EN_PREGUNTAS.usoFuente}</span></p>`
    : '';
  p.classList.remove('portada--abre', 'portada--cierra');
  p.classList.toggle('portada--preguntas', si);
  document.body.classList.toggle('en-preguntas', si);
  // El encabezado baja lo que mide la barra (medido, no escrito).
  p.querySelector('.portada__encabezado').style.top =
    si ? `${($('#barra').offsetHeight || 0) + 12}px` : '';
  p.hidden = !si;
  if (si) {
    for (const n of [0, 1, 2, 3, 4]) { const m = moduloDe(n); if (m) m.raiz.visible = false; }
    if (edificio) {
      edificio.raiz.visible = true;
      edificio.mostrar({ corte: 0, atenuado: false, torres: true });
    }
    rotulos.definir([]);
    if (visor) {
      visor.aplicarLuz('dia', tema());
      visor.desplazar(0, 0, 1);       // sin panel: el edificio, centrado
      orbitaPreguntas(0);
    }
  } else if (estaba && repintar) {
    irAPaso(estado.i, { saltarCamara: true });
  }
}

/**
 * La cámara de «Preguntas»: da la vuelta al edificio, muy despacio. Radio y
 * altura salen del tamaño del edificio en el plano; arranca de frente a la
 * fachada (lado del estacionamiento, z negativo).
 */
let anguloPreguntas = 0;
function orbitaPreguntas(dt) {
  if (!visor || !edificio) return;
  anguloPreguntas += dt * 0.06;          // una vuelta cada ~105 s
  const U = PLANO.meta.unidadesPorMetro;
  const R = PLANO.exterior.largo.m * U * 1.55;
  const c = edificio.anclas.azoteaEdificio;
  const a = anguloPreguntas;
  visor.colocarYa({ pos: [c.x + Math.sin(a) * R, c.y + R * 0.42, c.z - Math.cos(a) * R],
                    mira: [c.x, c.y * 0.4, c.z] });
}

/** ← en el primer paso vuelve a la presentación; si no, paso anterior. */
function atras() {
  if (enPreguntas) { mostrarPreguntas(false); return; }
  if (estado.i === 0) { irAPresentacion(); return; }
  irAPaso(siguienteVisible(estado.i, -1));
}

/** → en el último paso enseña «Preguntas»; si no, paso siguiente. */
function adelante() {
  if (enPreguntas) return;
  // C9 · B3: un paso con segundo plano (la visita): con las animaciones en
  // pausa el viaje no llega solo, así que el primer → lo hace y el siguiente
  // pasa de paso.
  if (rutaCamara && !rutaCamara.hecho && !estado.animar) {
    rutaCamara.t0 = -1e9;
    estado.animar = true; seguirRutaCamara(performance.now()); estado.animar = false;
    return;
  }
  const j = siguienteVisible(estado.i, +1);
  // C7 · C: «Preguntas» va después del ÚLTIMO paso del recorrido (escena 4).
  if (j === estado.i) { mostrarPreguntas(true); return; }
  irAPaso(j);
}

/** El equipo que Tab tiene seleccionado, o null. */
function equipoActivo() {
  return estado.verEquipo ? EQUIPOS_TAB[estado.equipo] : null;
}

/**
 * Pinta la escena 2 con lo que pide el paso MÁS lo que piden las teclas: el
 * equipo seleccionado con Tab se resalta, y P decide si se ve la planta, la
 * azotea o las dos.
 */
/** Los códigos de los equipos que están en la azotea, según el plano. */
const EN_AZOTEA = new Set(PLANO.equipos.filter(x => x.donde === 'azotea').map(x => x.cod));

/**
 * Qué rótulos tienen sentido con la vista activa: con «solo azotea» no se ven
 * el comedor, la cocina ni el área de juegos, así que sus rótulos tampoco.
 */
function rotulosDeLaVista(lista) {
  if (estado.vista2 === 'ambas') return lista;
  const deAzotea = r => EN_AZOTEA.has(r.id);
  return lista.filter(r => estado.vista2 === 'azotea' ? deAzotea(r) : !deAzotea(r));
}

function pintarEscena2() {
  if (!escena2) return;
  const e = actual();
  if (e.escena.n !== 2 || e.pendiente) return;
  escena2.raiz.visible = true;
  const base = e.paso.muestra || {};
  const cod = equipoActivo();
  escena2.vista(estado.vista2);
  escena2.mostrar({ ...base,
    destacar: cod ? [...(base.destacar || []), cod] : (base.destacar || []) });
  pintarEdificio(e);
  if (visor) visor.invalidar();
}

/** Las anclas de la escena que se está viendo. */
/**
 * La cámara de un paso. Puede ser un nombre de CAMARAS o un objeto que mira a
 * un ANCLA: `{ ancla: 'p1', desde: [x, y, z], distancia: d }`. La segunda
 * forma no lleva coordenadas: sigue al ancla, que sale del plano, así que si
 * el plano cambia la cámara sigue mirando al mismo sitio.
 */
/**
 * C8 · D: un paso puede llevar `camaraRuta`: tras `pausa` segundos, la cámara
 * viaja a otra (en `ms`) y los rótulos cambian. Solo con las animaciones
 * encendidas; en pausa se queda en el primer plano.
 */
let rutaCamara = null;
/**
 * C10 · C1: UN SOLO RELOJ DE DÍA Y NOCHE, global, de 60 s: unos 25 s de día,
 * 5 de atardecer, 25 de noche (con aurora en la escena 4) y 5 de amanecer.
 * No se reinicia al cambiar de paso ni de escena: sigue corriendo. Arranca a
 * mediodía al cargar y al recibir 'activar'. A (animaciones en pausa) lo
 * congela donde esté; G y el botón «Día» lo devuelven a mediodía al instante.
 * Lo usan la Apertura y los pasos de la escena 4 con el paisaje; las escenas
 * 1 a 3 no cambian. No toca la máquina ni los datos: solo la luz y el cielo.
 */
const DIA_Y_NOCHE = { dia: 25, atardecer: 5, noche: 25, amanecer: 5 };
const CICLO_S = DIA_Y_NOCHE.dia + DIA_Y_NOCHE.atardecer + DIA_Y_NOCHE.noche + DIA_Y_NOCHE.amanecer;
// C11 · A: el reloj se mide desde mediodía, pero arranca (al cargar, con
// 'activar' y con G o «Día») al PRINCIPIO del tramo de día, justo después del
// amanecer: así quedan los 25 s de día enteros. Arrancar a mediodía, que es
// la mitad del tramo, dejaba solo 12,5 s antes del atardecer.
const INICIO_DIA = CICLO_S - DIA_Y_NOCHE.dia / 2;     // 47,5 s
let relojDia = INICIO_DIA;       // segundos desde mediodía
let cieloFijo = null;            // las capturas pueden fijar una fase
/**
 * Del reloj a la fase del visor (0,25 mediodía, 0,75 medianoche). El visor
 * pasa de día a noche entre las fases 0,4712 y 0,5288 (el sol cruza ±0,18 del
 * horizonte): se reparte el reloj para que eso dure 5 s, y la noche entera, 25.
 */
const F_ATARDECER = 0.5 - Math.asin(0.18) / (2 * Math.PI);
const F_NOCHE = 0.5 + Math.asin(0.18) / (2 * Math.PI);
function faseDelReloj(s) {
  const D = DIA_Y_NOCHE, m = D.dia / 2;
  s = ((s % CICLO_S) + CICLO_S) % CICLO_S;
  const tramos = [   // [hasta el segundo, fase al empezar, fase al acabar]
    [m, 0.25, F_ATARDECER],
    [m + D.atardecer, F_ATARDECER, F_NOCHE],
    [m + D.atardecer + D.noche, F_NOCHE, F_ATARDECER + 0.5],
    [m + D.atardecer + D.noche + D.amanecer, F_ATARDECER + 0.5, F_NOCHE + 0.5],
    [CICLO_S, F_NOCHE + 0.5, 1.25],
  ];
  let desde = 0;
  for (const [hasta, f0, f1] of tramos) {
    if (s <= hasta) return (f0 + (f1 - f0) * (s - desde) / (hasta - desde)) % 1;
    desde = hasta;
  }
  return 0.25;
}
let faseAplicada4 = null;
/** Aplica el reloj al cielo de la escena 4 (solo en los pasos con el paisaje). */
function seguirCicloCielo() {
  if (!visor || !escena4 || !escena4.raiz.visible || actual().paso?.luz !== 'invierno') { faseAplicada4 = null; return; }
  const f = cieloFijo != null ? cieloFijo : faseDelReloj(relojDia);
  if (f === faseAplicada4) return;
  faseAplicada4 = f;
  const n = visor.cicloLuz(f, tema(), ['invierno', 'inviernoNoche']);
  escena4.paisaje.ciclo(f, n);
  escena4.luzPropia(n);
  visor.invalidar();
}
/** G y «Día»: al principio del día, al instante (C11 · A). */
function aMediodia() {
  relojDia = INICIO_DIA; faseAplicada4 = null;
  if (apertura) apertura.reiniciarCiclo();
  if (visor) visor.invalidar();
}
function seguirRutaCamara(ahora) {
  const r = rutaCamara;
  if (!r || r.hecho || !visor || !estado.animar || enPreguntas) return;
  if (ahora - r.t0 < r.def.pausa * 1000) return;
  r.hecho = true;
  visor.irA(resolverCamara({ paso: { camara: r.def.camara } }), r.def.ms);
  if (r.def.rotulos) rotulos.definir(r.def.rotulos);
}

function resolverCamara(e) {
  const c = e.paso?.camara;
  if (c && typeof c === 'object' && c.ancla) {
    const a = anclasActuales()[c.ancla];
    if (a) {
      const [dx, dy, dz] = c.desde;
      const k = c.distancia / Math.hypot(dx, dy, dz);
      return { pos: [a.x + dx * k, a.y + dy * k, a.z + dz * k],
               mira: [a.x, a.y + (c.bajaMira ? -c.bajaMira : 0), a.z] };
    }
  }
  return CAMARAS[c] || CAMARAS.general;
}

/** El módulo que dibuja una escena. */
function moduloDe(n) {
  return n === 1 ? escena1 : n === 2 ? escena2 : n === 3 ? escena3
       : n === 4 ? escena4 : n === 0 ? apertura : null;
}

/**
 * De dónde salen las anclas y las zonas de un paso, en orden de prioridad: su
 * escena primero, y después lo que esté enseñando ADEMÁS —el local y el
 * edificio—, que es lo que hace posible un paso de la escena 1 situado dentro
 * del local sin copiar ni una coordenada.
 */
function fuentesDe(e) {
  // Cuando el paso pasa DENTRO del local, manda el local: la escena 3 también
  // tiene una cámara que se llama «congelados», con otras coordenadas y sin
  // dibujar en ese paso, y era la suya la que se estaba midiendo.
  const dentro = !!e.paso?.muestra?.local;
  const lista = dentro && escena2 ? [escena2, moduloDe(e.escena.n)]
                                  : [moduloDe(e.escena.n)];
  if (edificio && edificio.raiz.visible) lista.push(edificio);
  return lista.filter(Boolean);
}

function anclasActuales() {
  const e = actual();
  const fuentes = fuentesDe(e);
  const todo = {};
  for (const f of fuentes.slice().reverse()) Object.assign(todo, f.anclas || {});
  return todo;
}

function zonasProtegidas() {
  if (!visor) return [];
  const c = $('#lienzo3d');
  const a = c.clientWidth, h = c.clientHeight;
  const e = actual();
  const fuentes = fuentesDe(e).filter(f => f.zona);
  if (!fuentes.length) return [];
  return (e.paso?.protege || [])
    .map(id => { for (const f of fuentes) { const z = f.zona(id, visor.camara, a, h); if (z) return z; } return null; })
    .filter(Boolean);
}

/**
 * Un paso de otra escena puede pedir el LOCAL de la escena 2 como escenario:
 * `muestra.local` con lo que la escena 2 entiende. Sirve para situar un ciclo,
 * un protocolo o una propuesta de medición en el sitio donde pasan, sin copiar
 * la disposición en ninguna otra escena.
 */
function pintarLocal(e) {
  if (!escena2) return;
  const cfg = e.pendiente ? null : e.paso?.muestra?.local;
  if (!cfg || e.escena.n === 2) return;
  escena2.raiz.visible = true;
  escena2.vista('ambas');
  escena2.mostrar(cfg === true ? { explosion: 1 } : cfg);
}

/** El siguiente paso que no sea de reserva, en la dirección dada. */
function siguienteVisible(desde, dir) {
  let j = desde + dir;
  while (j >= 0 && j < lista.length && lista[j].paso?.reserva) j += dir;
  return (j < 0 || j >= lista.length) ? desde : j;
}

function irAEscena(n) {
  const i = lista.findIndex(x => x.escena.n === n);
  if (i >= 0) irAPaso(i);
}

// --- teclas ---------------------------------------------------------------
const SIGUIENTE = ['ArrowRight', ' ', 'Spacebar', 'PageDown'];
const ANTERIOR = ['ArrowLeft', 'PageUp'];

// --- clic en un equipo de la escena 2 --------------------------------------
// El visor tiene controles de órbita: un clic que ARRASTRA está girando la
// cámara, no eligiendo. Por eso se compara dónde empezó y dónde acabó: si se
// movió más de 5 px, no es un clic.
let bajada = null;
$('#lienzo3d').addEventListener('pointerdown', ev => {
  bajada = { x: ev.clientX, y: ev.clientY };
});
// C7 · C2: en la Apertura, las placas se clican (llevan a su escena) y se
// resaltan al pasar el ratón.
const ndc = ev => {
  const c = $('#lienzo3d').getBoundingClientRect();
  return [((ev.clientX - c.left) / c.width) * 2 - 1, -((ev.clientY - c.top) / c.height) * 2 + 1];
};
$('#lienzo3d').addEventListener('pointermove', ev => {
  if (!visor || !apertura || actual().escena.n !== 0 || enPreguntas) return;
  const n = apertura.placaEn(...ndc(ev), visor.camara);
  $('#lienzo3d').style.cursor = n ? 'pointer' : '';
  if (apertura.resaltar(n)) visor.invalidar();
});
// C9 · A8: la tarjeta de cada abeto, al pasar el ratón o al hacer clic. El
// ratón sigue girando la cámara (la tarjeta no captura nada) y C la devuelve.
function tarjetaArbol(ev) {
  const tj = $('#tarjeta-arbol');
  const e = actual();
  const i = (visor && escena4 && escena4.raiz.visible && e.escena.n === 4 && !estado.modo2d && !enPreguntas)
    ? escena4.abetos.arbolEn(...ndc(ev), visor.camara) : null;
  if (i == null) { tj.hidden = true; return; }
  const d = escena4.abetos.datos[i];
  const N = escena4.abetos.datos.length;
  const r = recorridoBosque;
  let voto;
  if (r && r.k >= 0) {
    const L = r.lecturas[r.k];
    voto = L.ordenados
      ? `vota: ${nombreClase(FDD_DATOS.modelo.clases[L.porArbol[i]])} (ordenados por clase · lectura ${r.k + 1} de ${r.lecturas.length})`
      : `vota: ${nombreClase(FDD_DATOS.modelo.clases[L.porArbol[i]])} (lectura ${r.k + 1} de ${r.lecturas.length})`;
  } else {
    voto = e.paso?.fase === 'rechazo' ? 'no vota: el motor no diagnostica esta carga'
                                      : 'todavía no vota: no hay lectura';
  }
  tj.textContent = `Árbol ${i + 1} de ${N} · ${numMil(d.nodos, 0)} nodos · profundidad ${d.profundidad} · ${voto}`;
  tj.hidden = false;
  // En píxeles del diseño, junto al puntero y sin salirse de la zona 3D.
  const c = $('#lienzo3d'), rc = c.getBoundingClientRect();
  const k = c.clientWidth / rc.width;
  const x = (ev.clientX - rc.left) * k, y = (ev.clientY - rc.top) * k;
  // Dentro de la zona libre: ni debajo de la barra, ni del panel, ni de la franja.
  const z = zonaLibre();
  const w = tj.offsetWidth, h = tj.offsetHeight;
  tj.style.left = Math.max(z.x, Math.min(x + 24, z.x + z.w - w)) + 'px';
  tj.style.top = Math.max(z.y, Math.min(y > z.y + h + 18 ? y - h - 18 : y + 28, z.y + z.h - h)) + 'px';
}
$('#lienzo3d').addEventListener('pointermove', ev => {
  if (ev.buttons) { $('#tarjeta-arbol').hidden = true; return; }   // girando la cámara
  tarjetaArbol(ev);
});
$('#lienzo3d').addEventListener('pointerleave', () => { $('#tarjeta-arbol').hidden = true; });
$('#lienzo3d').addEventListener('pointerup', ev => {
  if (bajada && Math.hypot(ev.clientX - bajada.x, ev.clientY - bajada.y) <= 5) tarjetaArbol(ev);
});
$('#lienzo3d').addEventListener('pointerup', ev => {
  if (!bajada || !visor || !apertura || actual().escena.n !== 0 || enPreguntas) return;
  if (Math.hypot(ev.clientX - bajada.x, ev.clientY - bajada.y) > 5) return;
  const n = apertura.placaEn(...ndc(ev), visor.camara);
  if (n) { $('#lienzo3d').style.cursor = ''; irAEscena(n); }
});
$('#lienzo3d').addEventListener('pointerup', ev => {
  const d = bajada; bajada = null;
  if (!d || !visor || !escena2 || !enLocal()) return;
  if (Math.hypot(ev.clientX - d.x, ev.clientY - d.y) > 5) return;
  const c = $('#lienzo3d').getBoundingClientRect();
  const cod = escena2.enPunto(((ev.clientX - c.left) / c.width) * 2 - 1,
                              -((ev.clientY - c.top) / c.height) * 2 + 1,
                              visor.camara);
  if (!cod) return;
  const j = EQUIPOS_TAB.indexOf(cod);
  if (j < 0) return;
  estado.equipo = j; estado.verEquipo = true;
  pintarEscena2();
  ficha.abrir(cod);
  aplicarVelos();
  refrescarFranjaYBarra();
});

window.addEventListener('keydown', ev => {
  if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
  const k = ev.key;

  // --- escena 2: elegir equipo, abrir su ficha y cambiar de vista ---------
  // Tab recorre los diez equipos del plano. Solo tiene sentido en la escena 2,
  // que es la que los dibuja; en las demás se deja pasar.
  if (k === 'Tab') {
    if (enLocal()) {
      const n = EQUIPOS_TAB.length;
      estado.equipo = estado.verEquipo
        ? (estado.equipo + (ev.shiftKey ? -1 : 1) + n) % n
        : estado.equipo;
      estado.verEquipo = true;
      pintarEscena2();
      ficha.refrescar(equipoActivo());
      ui.modos = modosActuales();
      ui.pintarPaso(datosPaso(), nPasosDe(actual()), origenesDe(actual()),
                    { N: estado.N, ruido: estado.ruido });
      pintarBarra();
      ev.preventDefault();
    }
    return;
  }
  if (k === 'Enter') {
    if (enLocal()) {
      if (!estado.verEquipo) { estado.verEquipo = true; pintarEscena2(); }
      ficha.abrir(equipoActivo());
      aplicarVelos();
      ev.preventDefault();
    }
    return;
  }
  if (k === 'Escape') {
    if (ficha.abierta) { ficha.cerrar(); aplicarVelos(); ev.preventDefault(); return; }
    if (estado.ayuda) {
      estado.ayuda = false; ui.mostrarAyuda(false); aplicarVelos(); ev.preventDefault();
    }
    return;
  }
  if (k.toLowerCase() === 'p') {
    if (!enLocal()) { ev.preventDefault(); return; }
    const ORDEN = ['ambas', 'planta', 'azotea'];
    estado.vista2 = ORDEN[(ORDEN.indexOf(estado.vista2) + 1) % ORDEN.length];
    pintarEscena2();
    if (actual().escena.n === 2 && !actual().pendiente) {
      rotulos.definir(rotulosDeLaVista(actual().paso.rotulos || []));
    }
    ui.modos = modosActuales();
    ui.pintarPaso(datosPaso(), nPasosDe(actual()), origenesDe(actual()),
                  { N: estado.N, ruido: estado.ruido });
    pintarBarra();
    ev.preventDefault(); return;
  }
  // El avance salta los pasos de reserva: están ahí para las preguntas, no
  // para el recorrido. Y a ellos se llega con su tecla.
  if (SIGUIENTE.includes(k)) { adelante(); ev.preventDefault(); return; }
  if (ANTERIOR.includes(k)) { atras(); ev.preventDefault(); return; }
  // 0 es la Apertura («Inicio»); 1 a 4, las cuatro escenas.
  if (/^[0-4]$/.test(k)) { irAEscena(Number(k)); ev.preventDefault(); return; }
  // Q W E T Y saltan a un caso de la escena 4; R y N son sus modificadores.
  const caso = CASOS.find(c => c.tecla === k.toUpperCase());
  if (caso) {
    const j = lista.findIndex(x => x.paso && x.paso.caso === caso.id);
    if (j >= 0) { irAPaso(j); ev.preventDefault(); }
    return;
  }
  if (k.toLowerCase() === 'r') {
    if (actual().paso?.ruidoAlterna) {
      estado.ruido = !estado.ruido;
      irAPaso(estado.i, { saltarCamara: true });
    }
    ev.preventDefault(); return;
  }

  if (k.toLowerCase() === 'n') {
    if (actual().paso?.N) {
      estado.N = estado.N === 3 ? 5 : 3;
      irAPaso(estado.i, { saltarCamara: true });
    }
    ev.preventDefault(); return;
  }
  switch (k.toLowerCase()) {
    case 'h':
      estado.ayuda = !estado.ayuda; ui.mostrarAyuda(estado.ayuda); aplicarVelos(); break;
    case 'a':
      estado.animar = !estado.animar;
      // al apagar las animaciones hay que dibujar una última vez el estado
      // quieto; al encenderlas, el bucle vuelve solo.
      if (visor) visor.invalidar();
      irAPaso(estado.i, { saltarCamara: true });
      break;
    case 'f':
      pantallaCompleta();
      break;
    case 'v':
      if (!puedeWebGL) break;          // sin WebGL no hay nada que alternar
      estado.modo2d = !estado.modo2d; aplicarModo(); break;
    case 'k':
      estado.tema = estado.tema === 'claro' ? 'oscuro' : 'claro';
      aplicarTema(); break;
    case 'l':
      estado.tarjetas = !estado.tarjetas; aplicarTarjetasYPanel(); break;
    case 'g':
      aMediodia(); break;
    case 'j':
      estado.panelPlegado = !estado.panelPlegado; aplicarTarjetasYPanel(); break;
    case 'c':
      if (visor) visor.irA(resolverCamara(actual()), 500);
      break;
    case 'd':
      estado.verFps = !estado.verFps;
      $('#franja-fps').style.display = estado.verFps ? 'inline' : 'none';
      $('#franja-fps').textContent = estado.verFps ? '—' : '';
      break;
    default: return;
  }
  ev.preventDefault();
});

// --- bucle ----------------------------------------------------------------
let t0 = performance.now(), marcos = 0, ultimoFps = t0;
function bucle(ahora) {
  // 'pausar' (C7 · B): no se dibuja ni se pide otro fotograma hasta 'activar'.
  if (!bucleActivo) return;
  let dibujo = false;
  if (!estado.modo2d && visor) {
    const t = (ahora - t0) / 1000;
    if (escena1 && escena1.raiz.visible) escena1.actualizar(t, estado.animar);
    if (escena2 && escena2.raiz.visible) escena2.actualizar(t, estado.animar);
    if (escena3 && escena3.raiz.visible) escena3.actualizar(t, estado.animar);
    if (apertura && apertura.raiz.visible) apertura.actualizar(t, estado.animar);
    if (escena4 && escena4.raiz.visible) escena4.actualizar(t, estado.animar);
    seguirRutaCamara(ahora);
    // C10 · C1: el reloj corre con las animaciones; con A se congela.
    const dtDia = bucle.tDia == null ? 0 : Math.min(0.5, t - bucle.tDia);
    bucle.tDia = t;
    if (estado.animar) relojDia = (relojDia + dtDia) % CICLO_S;
    seguirCicloCielo();
    // C8 · C1: el bosque cambia de opinión, lectura a lectura, cada 2 s.
    if (recorridoBosque && recorridoBosque.lecturas.length > 1 && !fijaLectura) {
      verLecturaBosque(estado.animar ? Math.floor(t / 2) % recorridoBosque.lecturas.length : 0);
    }
    if (enPreguntas && estado.animar) orbitaPreguntas(Math.min(0.1, t - (bucle.tPrev ?? t)));
    bucle.tPrev = t;
    dibujo = visor.dibujar(ahora, estado.animar);
    if (dibujo) {
      const c = $('#lienzo3d');
      rotulos.colocar(visor.camara, anclasActuales(),
                      c.clientWidth, c.clientHeight,
                      zonasProtegidas(), zonasFlotantes());
    }
  }
  if (dibujo) marcos++;
  if (ahora - ultimoFps >= 1000) {
    estado.fps = Math.round(marcos * 1000 / (ahora - ultimoFps));
    marcos = 0; ultimoFps = ahora;
    if (estado.verFps) {
      $('#franja-fps').textContent = estado.animar ? estado.fps + ' fps' : 'en pausa';
    }
  }
  requestAnimationFrame(bucle);
}

// --- arranque -------------------------------------------------------------
aplicarTema();
aplicarModo();
irAPaso(0, { saltarCamara: true });
if (bucleActivo) requestAnimationFrame(bucle);

// para las capturas y las mediciones automáticas
// Si se viene de la presentación, la portada ya está pintada (lo hizo el
// script pequeño del principio del <body>). La barra espera fuera y, en cuanto
// el 3D ha dibujado su primer fotograma, empieza el fundido.
// Dentro del iframe, en reposo: portada opaca y la barra fuera, hasta 'activar'.
if (EN_IFRAME) {
  $('#portada').hidden = false;
  $('#barra').classList.add('barra--fuera');
}
if (!EN_IFRAME && !$('#portada').hidden) {
  $('#barra').classList.add('barra--fuera');
  requestAnimationFrame(() => requestAnimationFrame(() =>
    setTimeout(entrarDesdePresentacion, 300)));
}

window.__modelo = {
  estado, lista,
  irAPaso: i => irAPaso(i, { saltarCamara: true }),
  irAEscena,
  tema: n => { estado.tema = n; aplicarTema(); },
  modo2d: si => { estado.modo2d = si; aplicarModo(); },
  animar: si => { estado.animar = si; },
  chequeoPlano: chequeo,
  /** Lo que la escena 4 está marcando ahora, para poder comprobarlo. */
  /** C8 · A: las dos tuberías de RF-01 a EV-02, en metros, para la prueba. */
  circuito: () => (escena2 ? escena2.circuitoInfo() : null),
  /** C7 · C: fija la hora del ciclo de la Apertura (0,25 mediodía, 0,75 medianoche). */
  /** C9 · B1: la fase de la Apertura a la vista, y si el viaje del paso ya llegó. */
  faseVista: () => (apertura ? apertura.faseVista() : null),
  ruta: () => (rutaCamara ? { hecho: rutaCamara.hecho } : null),
  fase: f => { cieloFijo = f; faseAplicada4 = null; if (visor) visor.invalidar(); },
  /** C7 · C: qué escena abre la placa que hay en (x, y) de la pantalla, en -1 a 1. */
  placaEn: (x, y) => (apertura && visor ? apertura.placaEn(x, y, visor.camara) : null),
  /** C8 · D: lanza ya el viaje de la cámara del paso (para las capturas). */
  seguirRuta: () => { if (rutaCamara) { rutaCamara.t0 = -1e9; const a = estado.animar; estado.animar = true;
    seguirRutaCamara(performance.now()); estado.animar = a; } },
  /** C8 · C4: enseña una lectura concreta del recorrido (null lo suelta). */
  verLectura: k => {
    fijaLectura = k != null;
    if (k != null) verLecturaBosque(k);
    return recorridoBosque ? { k: recorridoBosque.k, n: recorridoBosque.lecturas.length } : null;
  },
  /** C7 · E: el color de cada árbol y la altura de cada barra, para las pruebas. */
  bosque: () => (escena4 ? escena4.bosque.info() : null),
  /** C10 · B: el estado de las tarjetas y del panel, y ponerlos. */
  tarjetas: si => { if (si !== undefined) { estado.tarjetas = !!si; aplicarTarjetasYPanel(); }
                    return { encendidas: estado.tarjetas, rotulos: rotulos.estado() }; },
  panel: si => { if (si !== undefined) { estado.panelPlegado = !!si; aplicarTarjetasYPanel(); }
                 return { plegado: estado.panelPlegado, zona: zonaLibre() }; },
  pulsarPunto,
  /** C9 · A: los abetos (color, voto, altura, nodos) y el voto calculado de cada lectura. */
  abetos: () => (escena4 ? escena4.abetos.info() : null),
  lecturasArboles: () => (recorridoBosque ? recorridoBosque.lecturas.map(l =>
    ({ votos: l.votos.slice(), porArbol: l.porArbol.slice(), ordenados: l.ordenados })) : null),
  /** C9 · A12: el cielo (fase, noche, aurora) y una hora fija para las capturas (null la suelta). */
  /** C10 · C: el cielo (reloj, fase, noche, aurora); `f` fija una fase (null la suelta). */
  cielo: f => { if (f !== undefined) { cieloFijo = f; faseAplicada4 = null; }
                return { reloj: relojDia, f: faseDelReloj(relojDia), fija: cieloFijo,
                         ...(escena4 ? escena4.paisaje.info() : {}),
                         apertura: apertura ? apertura.faseVista() : null }; },
  /**
   * C10 · C3: dónde caen en pantalla (píxeles CSS) los abetos que se ven
   * (el rayo da en ellos y no en otro) y las barras, con su clase; y el fondo.
   */
  muestrasNoche: () => {
    if (!escena4 || !visor) return null;
    const c = $('#lienzo3d').getBoundingClientRect();
    const V = visor.camara.position.constructor;
    const enPantalla = (x, y, z) => { const v = new V(x, y, z).add(escena4.raiz.position).project(visor.camara);
      return { x: c.left + (v.x + 1) / 2 * c.width, y: c.top + (1 - v.y) / 2 * c.height, ndc: [v.x, v.y] }; };
    const ab = escena4.abetos.info(), clases = FDD_DATOS.modelo.clases;
    // Una rejilla sobre la zona libre: en cada punto, si lo primero que se ve
    // es una copa, se apunta su clase.
    const arboles = [];
    const z = zonaLibre(), k = c.width / $('#lienzo3d').clientWidth;
    for (let gy = 0; gy < 26; gy++) for (let gx = 0; gx < 40; gx++) {
      const x = c.left + (z.x + (gx + 0.5) * z.w / 40) * k, y = c.top + (z.y + (gy + 0.5) * z.h / 26) * k;
      const i = escena4.abetos.queSeVe(((x - c.left) / c.width) * 2 - 1, -((y - c.top) / c.height) * 2 + 1,
                                       visor.camara, visor.escena);
      if (i != null) arboles.push({ i, x, y, clase: ab.votos ? clases[ab.votos[i]] : 'sin lectura' });
    }
    const barras = escena4.bosque.info().barras.filter(b => b.alto > 0.05)
      .map(b => ({ clave: b.clave, fuera: b.fuera, ...enPantalla(...b.centro) }));
    return { arboles, barras, fondo: visor.fondoVisto(), tema: estado.tema };
  },
  /** C10 · C1: pone el reloj (segundos desde mediodía). */
  reloj: s => { if (s !== undefined) { relojDia = s; faseAplicada4 = null; } return relojDia; },
  faseDelReloj,
  /** C11 · A: el segundo del reloj en que empieza el día. */
  inicioDia: INICIO_DIA,
  /** C9 · A8: la tarjeta del abeto i, como si el ratón pasara por él. */
  tarjetaArbol: i => {
    if (!escena4 || !visor) return null;
    const d = escena4.abetos.datos[i];
    const v = new visor.camara.position.constructor(d.x, d.alto * 0.55, d.z).add(escena4.raiz.position).project(visor.camara);
    const c = $('#lienzo3d').getBoundingClientRect();
    const ev = { clientX: c.left + (v.x + 1) / 2 * c.width, clientY: c.top + (1 - v.y) / 2 * c.height };
    tarjetaArbol(ev);
    const tj = $('#tarjeta-arbol');
    return { texto: tj.hidden ? null : tj.textContent, x: ev.clientX, y: ev.clientY,
             tam: parseFloat(getComputedStyle(tj).fontSize) * c.width / $('#lienzo3d').clientWidth };
  },
  /** Los colores de las clases y el gris de «sin lectura» del tema actual. */
  nombreClase,
  paleta: () => ({ clases: TEMAS[estado.tema].clases, sinLectura: TEMAS[estado.tema].arbolSinLectura }),
  marcasFDD: () => ({
    suciedad: ultimoFDD ? ultimoFDD.suciedad : 0,
    anillos: ultimoFDD ? ultimoFDD.senalado : [],
    acierta: ultimoFDD ? !!ultimoFDD.acierta : false,
    // Ningún componente debe quedar pintado de ámbar: el ámbar es de los
    // sensores y de los residuos que se salen.
    enAmbar: escena4 ? escena4.cuantosEnAmbar(TEMAS[estado.tema]) : 0,
  }),
  diseno: DISENO,
  listo: true,
  /** Cuándo quedó listo el modelo (para comprobar que la portada fue antes). */
  listoEn: performance.now(),
  /** Para medir la portada sin carreras: la enseña quieta, como al llegar. */
  verPortada: () => {
    const p = $('#portada');
    p.classList.remove('portada--abre', 'portada--cierra', 'portada--preguntas');
    $('#portada-seccion').textContent = TEXTOS_PORTADA.seccion;
    $('#portada-titulo').textContent = TEXTOS_PORTADA.titulo;
    $('#portada-pie').textContent = TEXTOS_PORTADA.pie;
    $('#portada-notas').hidden = true;
    p.querySelector('.portada__encabezado').style.top = '';
    p.hidden = false;
  },
  /** Para las comprobaciones: el destino del botón «Presentación». */
  presentacion: PRESENTACION,
  preguntas: () => enPreguntas,
  /** C7 · B: si va dentro de un iframe, si dibuja y qué mensajes ha cruzado. */
  iframe: () => ({ dentro: EN_IFRAME, activo: bucleActivo, mensajes: mensajes.slice(),
                   marcas: { ...marcasPortada } }),
  /**
   * Dónde cae un equipo en la pantalla, en unidades del diseño. Lo usa la
   * comprobación para pulsar encima, como haría una persona.
   */
  zonaDe: id => {
    if (!visor || !escena2) return null;
    const c = $('#lienzo3d');
    return escena2.zona(id, visor.camara, c.clientWidth, c.clientHeight);
  },
  /** Dónde estamos, para comprobar que un botón de la barra hizo algo. */
  donde: () => {
    const e = actual();
    const delRecorrido = e.escena.pasos.filter(p => !p.reserva);
    return { escena: e.escena.n, i: estado.i,
             paso: e.paso ? delRecorrido.indexOf(e.paso) : -1,
             reserva: !!e.paso?.reserva,
             caso: e.paso?.caso || null, titulo: e.paso?.titulo || '',
             vista2: estado.vista2, ruido: estado.ruido, N: estado.N,
             ficha: document.querySelector('#ficha').classList.contains('abierta') };
  },
  /**
   * Para la comprobación automática: dónde está el panel, dónde la franja y
   * dónde cae cada componente protegido. Si una zona protegida se solapa con el
   * panel, el paso está tapando aquello de lo que habla.
   */
  zonas: () => ({ flotantes: zonasFlotantes(), protegidas: zonasProtegidas(),
                  protege: actual().paso?.protege || [] }),
  /** Para las comprobaciones: elegir un equipo por código, sin contar tabs. */
  elegirEquipo: cod => {
    const j = EQUIPOS_TAB.indexOf(cod);
    if (j < 0) return false;
    estado.equipo = j; estado.verEquipo = true;
    pintarEscena2();
    if (actual().escena.n === 2 && !actual().pendiente) {
      rotulos.definir(rotulosDeLaVista(actual().paso.rotulos || []));
    }
    ui.modos = modosActuales();
    ui.pintarPaso(datosPaso(), nPasosDe(actual()), origenesDe(actual()),
                  { N: estado.N, ruido: estado.ruido });
    pintarBarra();
    return true;
  },
  equipos: () => EQUIPOS_TAB.slice(),
  abrirFicha: () => { ficha.abrir(equipoActivo()); aplicarVelos(); },
  cerrarFicha: () => { ficha.cerrar(); aplicarVelos(); },
  vista2: v => { estado.vista2 = v; pintarEscena2();
    if (actual().escena.n === 2 && !actual().pendiente) {
      rotulos.definir(rotulosDeLaVista(actual().paso.rotulos || []));
    }
    refrescarFranjaYBarra(); },
  // Ganchos para medir de dónde sale el coste de dibujo. Los usa
  // scripts/capturas.mjs y sirven a quien audite para repetir la medición.
  /**
   * Para medir lo que cuesta el mobiliario (C6 · D): `false` lo esconde
   * (muebles, luminarias, cocina y farolas) y `true` vuelve a pintar el paso.
   */
  mobiliario: si => {
    if (si) { irAPaso(estado.i, { saltarCamara: true }); return; }
    if (escena2) escena2.mobiliario.raiz.visible = false;
    if (edificio) edificio.farolas.visible = false;
    if (visor) visor.invalidar();
  },
  perf: {
    sombras: si => { if (visor) visor.renderizador.shadowMap.enabled = si; },
    densidad: k => { if (visor) visor.renderizador.setPixelRatio(k); },
    escala: k => { if (visor) visor.escalaDibujo = k; },
    info: () => visor ? {
      llamadas: visor.renderizador.info.render.calls,
      triangulos: visor.renderizador.info.render.triangles,
      geometrias: visor.renderizador.info.memory.geometries,
      sombras: visor.renderizador.shadowMap.enabled,
    } : null,
  },
};

// C7 · B: dentro de la presentación, se avisa de que el modelo ya cargó.
avisar('listo');
