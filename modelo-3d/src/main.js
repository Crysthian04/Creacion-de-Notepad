// Ensamblado: teclas, pasos, temas, respaldo 2D y el validador del plano.

import { TEMAS } from './datos/tema.js';
import { PLANO, validarPlano } from './datos/plano.js';
import { ESCENAS, CAMARAS, pasosPlanos } from './datos/guion.js';
import { montarEscalado, DISENO } from './app/escalado.js';
import { crearVisor, hayWebGL } from './app/visor3d.js';
import { crearRotulos } from './app/rotulos.js';
import { crear2D } from './app/respaldo2d.js';
import { crearUI } from './app/ui.js';
import { crearEscena1 } from './escenas/escena1.js';
import { crearEscena2 } from './escenas/escena2.js';
import { crearEscena3 } from './escenas/escena3.js';
import { crearEscena4 } from './escenas/escena4.js';
import { crearPanelFDD } from './app/panelfdd.js';
// `escenario` ya es el div del escenario, así que el del motor entra con otro
// nombre.
import { CASOS, escenario as escenarioFDD, leer, persistencia,
         sensoresEncendidos, COMPONENTE_DE_CLASE } from './datos/fdd.js';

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
};

const lista = pasosPlanos(ESCENAS);
const escenario = $('#escenario');
const escalado = montarEscalado(escenario);

const ui = crearUI({
  titulo: $('#panel-titulo'), frases: $('#panel-frases'),
  franjaPartes: $('#franja-partes'), ayuda: $('#ayuda'), aviso: $('#aviso'),
  rotuloFijo: $('#rotulo-fijo'), panelSellos: $('#panel-sellos'),
});

const rotulos = crearRotulos($('#capa-rotulos'));
const panelFDD = crearPanelFDD($('#fdd'));
const vista2d = crear2D($('#lienzo2d'));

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
let visor = null, escena1 = null, escena2 = null, escena3 = null, escena4 = null;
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
  escena2 = crearEscena2();
  visor.escena.add(escena2.raiz);
  escena3 = crearEscena3();
  visor.escena.add(escena3.raiz);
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
  if (escena2) escena2.aplicarTema(t);
  if (escena3) escena3.aplicarTema(t);
  if (escena4) escena4.aplicarTema(t);
  if (visor) { visor.aplicarLuz(actual().paso?.luz || actual().escena.luz || 'dia', t); visor.invalidar(); }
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
  const x = 24, y = 24;
  return { x, y,
           w: (panel.offsetLeft || DISENO.ancho) - 24 - x,
           h: (franja.offsetTop || DISENO.alto) - 16 - y };
}

function zonasFlotantes() {
  const caja = el => el && el.offsetParent
    ? { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight }
    : null;
  const rf = $('#rotulo-fijo');
  return [caja($('#panel')), caja($('#franja')),
          rf && rf.style.display !== 'none' ? caja(rf) : null].filter(Boolean);
}

/**
 * Cuánto hay que correr el centro de la cámara para que lo que se mira caiga
 * en la zona libre y no debajo del panel ni de la franja.
 */
function desplazamientoCamara() {
  const z = zonaLibre();
  // `z` (el aumento) abre la ventana lo justo para que lo que antes llenaba la
  // pantalla entera quepa en la zona libre, y el desplazamiento lleva el centro
  // de la cámara al centro de esa zona. La apertura es la mitad de lo que haría
  // falta para encoger en proporción exacta: con la apertura entera la máquina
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
function modosActuales() {
  return [
    estado.modo2d ? 'Vista 2D de respaldo' : '',
    estado.animar ? '' : 'Animaciones en pausa',
    (actual().paso?.ruidoAlterna && !estado.ruido) ? 'Sin ruido de instrumento' : '',
  ].filter(Boolean);
}

function aplicarModo() {
  $('#lienzo3d').style.display = estado.modo2d ? 'none' : '';
  $('#lienzo2d').style.display = estado.modo2d ? '' : 'none';
  $('#capa-rotulos').style.display = estado.modo2d ? 'none' : '';
  ui.modos = modosActuales();
  // en 2D el rótulo fijo se dibuja dentro del SVG, así que el de HTML sobra
  const rf = $('#rotulo-fijo');
  rf.style.display = (!estado.modo2d && rf.dataset.hay) ? '' : 'none';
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

  if (paso.fase === 'rechazo') {
    const { sim } = leer(paso.caso);
    encender(new Set());
    const corto = 'No hay lectura: la carga 0,30 está por debajo de 0,40, ' +
                  'que es el límite de lo que el modelo aprendió.';
    panelFDD.pintarVe(null, real,
      { rechazo: corto, detalle: sim.rechazo ? sim.rechazo.texto : null });
    panelFDD.pintarModelo(null, { rechazo: sim.rechazo ? sim.rechazo.texto : null });
    return;
  }

  if (paso.fase === 'falla') {
    // El público ve la falla; el modelo todavía no ha leído nada. Esto NO es
    // un rechazo: decir aquí «fuera de lo que el modelo aprendió» era falso.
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

  if (paso.fase === 'lectura') {
    panelFDD.pintarVe(sim, real, { ruido: usaRuido });
    panelFDD.pintarModelo(diag, { ms, repeticiones, ruido: usaRuido });
    return;
  }

  const p = persistencia(paso.caso, estado.N);
  panelFDD.pintarVe(sim, real, { ruido: usaRuido });
  panelFDD.pintarModelo(diag, { ms, repeticiones, persist: p, ruido: usaRuido });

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
function soloVisible(n) {
  if (escena1) escena1.raiz.visible = n === 1;
  if (escena2) escena2.raiz.visible = n === 2;
  if (escena3) escena3.raiz.visible = n === 3;
  if (escena4) escena4.raiz.visible = n === 4;
}

function irAPaso(i, { saltarCamara = false } = {}) {
  const antes = estado.i;
  estado.i = Math.max(0, Math.min(i, lista.length - 1));
  // Al cambiar de paso se vuelve a «con ruido»: R es un apaño para enseñar una
  // comparación, no un modo que deba arrastrarse al resto del recorrido.
  if (estado.i !== antes) estado.ruido = true;
  const e = actual();
  // La cuenta del pie solo mira los pasos del RECORRIDO: los de reserva no
  // suman, y por eso el pie decía «13 de 15» en el último paso del recorrido.
  const delRecorrido = e.escena.pasos.filter(p => !p.reserva);
  const nPasos = delRecorrido.length || 1;
  const iRecorrido = e.paso ? delRecorrido.indexOf(e.paso) : 0;
  // Qué sellos de origen aparecen en este paso: los de sus rótulos, el del
  // rótulo fijo de la escena y los de los componentes que estén a la vista.
  const origenes = new Set();
  for (const r of (e.paso?.rotulos || [])) if (r.origen) origenes.add(r.origen);
  for (const k of (e.paso?.sellos || [])) origenes.add(k);
  if (e.escena.rotuloFijo?.origen) origenes.add(e.escena.rotuloFijo.origen);
  ui.modos = modosActuales();
  ui.pintarPaso({ ...e, iPaso: iRecorrido, reserva: !!e.paso?.reserva },
                nPasos, origenes, { N: estado.N, ruido: estado.ruido });

  const esFDD = e.escena.n === 4 && !e.pendiente;
  $('#zona3d').classList.toggle('zona3d--fdd', esFDD);
  escenario.classList.toggle('escenario--fdd', esFDD);
  if (e.escena.n !== 4 || e.pendiente) panelFDD.limpiar();

  soloVisible(e.pendiente ? 0 : e.escena.n);
  if (e.pendiente) {
    rotulos.definir([]);
  } else if (e.escena.n === 4) {
    rotulos.definir([]);
    if (visor) visor.invalidar();
    pintarFDD(e.paso);
  } else if (e.escena.n === 1) {
    if (visor) visor.invalidar();
    if (escena1) {
      escena1.raiz.visible = true;
      escena1.mostrar(e.paso.muestra || {});
    }
    rotulos.definir(e.paso.rotulos || []);
  } else if (e.escena.n === 2) {
    if (visor) visor.invalidar();
    if (escena2) {
      escena2.raiz.visible = true;
      escena2.mostrar(e.paso.muestra || {});
    }
    rotulos.definir(e.paso.rotulos || []);
  } else if (e.escena.n === 3) {
    if (visor) visor.invalidar();
    if (escena3) {
      escena3.raiz.visible = true;
      escena3.mostrar(e.paso.muestra || {});
    }
    rotulos.definir(e.paso.rotulos || []);
  } else {
    rotulos.definir([]);
  }

  if (visor) {
    const destino = CAMARAS[e.paso?.camara] || CAMARAS.general;
    if (saltarCamara) visor.colocarYa(destino); else visor.irA(destino);
    visor.aplicarLuz(e.paso?.luz || e.escena.luz || 'dia', tema());
    const d = desplazamientoCamara();
    visor.desplazar(d.x, d.y, d.z);
  }
  if (estado.modo2d) { vista2d.zonaLibre(zonaLibre()); vista2d.pintar(e, tema(), ultimoFDD); }
  aplicarModo();      // el rótulo fijo depende del paso Y del modo
}

/**
 * Dónde cae en la pantalla cada componente que el paso pide no tapar. En
 * píxeles del lienzo, que ahora es la pantalla entera.
 */
/** Las anclas de la escena que se está viendo. */
function anclasActuales() {
  const n = actual().escena.n;
  const de = n === 1 ? escena1 : n === 2 ? escena2 : n === 3 ? escena3
           : n === 4 ? escena4 : null;
  return de ? de.anclas : {};
}

function zonasProtegidas() {
  if (!visor) return [];
  const c = $('#lienzo3d');
  const a = c.clientWidth, h = c.clientHeight;
  const e = actual();
  const de = e.escena.n === 4 ? escena4 : e.escena.n === 3 ? escena3
           : e.escena.n === 2 ? escena2 : e.escena.n === 1 ? escena1 : null;
  if (!de || !de.zona) return [];
  return (e.paso?.protege || []).map(id => de.zona(id, visor.camara, a, h)).filter(Boolean);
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

window.addEventListener('keydown', ev => {
  if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
  const k = ev.key;
  // El avance salta los pasos de reserva: están ahí para las preguntas, no
  // para el recorrido. Y a ellos se llega con su tecla.
  if (SIGUIENTE.includes(k)) { irAPaso(siguienteVisible(estado.i, +1)); ev.preventDefault(); return; }
  if (ANTERIOR.includes(k)) { irAPaso(siguienteVisible(estado.i, -1)); ev.preventDefault(); return; }
  if (/^[1-5]$/.test(k)) { irAEscena(Number(k)); ev.preventDefault(); return; }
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
      estado.ayuda = !estado.ayuda; ui.mostrarAyuda(estado.ayuda); break;
    case 'a':
      estado.animar = !estado.animar;
      // al apagar las animaciones hay que dibujar una última vez el estado
      // quieto; al encenderlas, el bucle vuelve solo.
      if (visor) visor.invalidar();
      irAPaso(estado.i, { saltarCamara: true });
      break;
    case 'f':
      if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
      else document.exitFullscreen?.();
      break;
    case 'v':
      if (!puedeWebGL) break;          // sin WebGL no hay nada que alternar
      estado.modo2d = !estado.modo2d; aplicarModo(); break;
    case 'k':
      estado.tema = estado.tema === 'claro' ? 'oscuro' : 'claro';
      aplicarTema(); break;
    case 'c':
      if (visor) visor.irA(CAMARAS[actual().paso?.camara] || CAMARAS.general, 500);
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
  let dibujo = false;
  if (!estado.modo2d && visor) {
    const t = (ahora - t0) / 1000;
    if (escena1 && escena1.raiz.visible) escena1.actualizar(t, estado.animar);
    if (escena2 && escena2.raiz.visible) escena2.actualizar(t, estado.animar);
    if (escena3 && escena3.raiz.visible) escena3.actualizar(t, estado.animar);
    if (escena4 && escena4.raiz.visible) escena4.actualizar(t, estado.animar);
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
requestAnimationFrame(bucle);

// para las capturas y las mediciones automáticas
window.__modelo = {
  estado, lista,
  irAPaso: i => irAPaso(i, { saltarCamara: true }),
  irAEscena,
  tema: n => { estado.tema = n; aplicarTema(); },
  modo2d: si => { estado.modo2d = si; aplicarModo(); },
  animar: si => { estado.animar = si; },
  chequeoPlano: chequeo,
  /** Lo que la escena 4 está marcando ahora, para poder comprobarlo. */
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
  /**
   * Para la comprobación automática: dónde está el panel, dónde la franja y
   * dónde cae cada componente protegido. Si una zona protegida se solapa con el
   * panel, el paso está tapando aquello de lo que habla.
   */
  zonas: () => ({ flotantes: zonasFlotantes(), protegidas: zonasProtegidas(),
                  protege: actual().paso?.protege || [] }),
  // Ganchos para medir de dónde sale el coste de dibujo. Los usa
  // scripts/capturas.mjs y sirven a quien audite para repetir la medición.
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
