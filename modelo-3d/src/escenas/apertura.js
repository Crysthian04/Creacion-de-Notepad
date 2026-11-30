// Escena 5: el cierre. Cuatro placas, una por escena del recorrido, y la línea
// de para qué sirve el modelo.
//
// No hay ninguna cifra aquí: lo que se dice es de dónde salió cada cosa y para
// qué se usa. La línea del uso lleva el sello «propuesta del grupo», porque es
// una propuesta nuestra y no un dato del sitio.

import * as THREE from 'three';
import { ESCENAS, INCLINACION_CIERRE } from '../datos/guion.js';
import { PLANO } from '../datos/plano.js';
import { ENTORNO } from '../datos/entorno.js';
import { crearCiudad } from './ciudad.js';

/** Las cuatro escenas del recorrido, en orden. La palabra de cada placa sale
 *  del guion (`corto`), que es también la del botón de la barra: una sola. */
const PLACAS = ESCENAS.filter(e => e.n >= 1 && e.n <= 4)
  .map(e => ({ id: 'p' + e.n, n: e.n, palabra: e.corto }));
/**
 * Dónde se plantan las placas: EN FILA SOBRE EL ESTACIONAMIENTO, bajas,
 * delante de la fachada. La cámara del cierre mira de frente y desde un poco
 * más arriba, así que la fachada entera queda por ENCIMA de la fila y las
 * cuatro placas salen del mismo tamaño en pantalla. Antes iban en diagonal,
 * altas y en la calle: tapaban el edificio y «1 Ciclo» y «2 Local» salían
 * pequeñas y lejanas.
 *
 * La profundidad sale del plano (fondo del edificio y estacionamiento), no de
 * un número escrito aquí: el 0,95 es «en el borde del estacionamiento que da
 * a la acera, contando desde la fachada». Más cerca de la fachada, la fila
 * tapaba la parte baja del local.
 */
const U = PLANO.meta.unidadesPorMetro;
const DELANTE = -(PLANO.exterior.fondo.m / 2 + PLANO.exterior.estacionamiento.m * 0.95) * U;
// C8 · E: placas más grandes (1,6 → 1,8); la fila sigue cabiendo en el
// estacionamiento.
const ANCHO = 1.8, ALTO = ANCHO / 1.5;   // de cada placa, en unidades (lienzo 3:2)
const PASO = ANCHO + 0.12;
/** Altura del centro de cada placa: la base (con su canto) toca el suelo. */
const Y_PLACA = (ALTO / 2 + 0.16) * Math.cos(INCLINACION_CIERRE);

export function crearApertura() {
  // `raiz` lleva la fila de placas (girada y adelantada) y la ciudad (sin
  // transformar: sus medidas son relativas al edificio).
  const raiz = new THREE.Group();
  raiz.name = 'apertura';
  const fila = new THREE.Group();
  raiz.add(fila);
  const ciudad = crearCiudad();
  raiz.add(ciudad.raiz);
  // Las placas van DELANTE del edificio, no encima: el cierre vuelve al sitio
  // donde se empezó y el local tiene que verse entero detrás.
  fila.position.z = DELANTE;
  // Y media vuelta: las caras con el número miran al estacionamiento, que es
  // de donde mira la cámara del cierre.
  fila.rotation.y = Math.PI;

  const mats = {
    placa: new THREE.MeshStandardMaterial({ roughness: 0.75, metalness: 0.05 }),
    placaFoco: new THREE.MeshStandardMaterial({ roughness: 0.6, metalness: 0.1 }),
    canto: new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0.3 }),
  };

  /**
   * La cara de cada placa lleva su número y su palabra DIBUJADOS, no un rótulo
   * flotante: cuatro tarjetas en fila no caben en la zona libre. El lienzo se
   * pinta a 1024 x 683 y se estira sobre una placa de 1,8 unidades, así que la
   * palabra sale del tamaño de la placa en pantalla, no de un `font-size`.
   */
  function pintarCara(lienzo, p, tema) {
    const g = lienzo.getContext('2d');
    const W = lienzo.width, H = lienzo.height;
    g.clearRect(0, 0, W, H);
    g.fillStyle = tema.tarjeta;
    g.fillRect(0, 0, W, H);
    g.fillStyle = tema.baja;
    g.fillRect(0, H - 54, W, 54);
    g.textAlign = 'center';
    g.fillStyle = tema.tarjetaTexto;
    g.font = '700 270px Manrope, sans-serif';
    g.textBaseline = 'alphabetic';
    g.fillText(String(p.n), W / 2, 290);
    // C8 · E: las cuatro palabras con el MISMO cuerpo, el mayor en que cabe la
    // más larga («Respuesta»). Antes cada una se encogía por su cuenta y
    // «Respuesta» salía más pequeña que las demás.
    let cuerpo = 240;
    g.font = `700 ${cuerpo}px Manrope, sans-serif`;
    while (Math.max(...PLACAS.map(q => g.measureText(q.palabra).width)) > W - 50 && cuerpo > 90) {
      cuerpo -= 4;
      g.font = `700 ${cuerpo}px Manrope, sans-serif`;
    }
    g.fillText(p.palabra, W / 2, 555);
  }

  const placas = {};
  PLACAS.forEach((p, i) => {
    const g = new THREE.Group();
    g.position.set((i - (PLACAS.length - 1) / 2) * PASO, Y_PLACA, 0);
    // Inclinada hacia atrás (hacia la fachada) lo mismo que mira la cámara.
    g.rotation.x = -INCLINACION_CIERRE;
    const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(ANCHO, ALTO, 0.22), mats.placa);
    cuerpo.castShadow = true;
    cuerpo.receiveShadow = true;
    g.add(cuerpo);
    // La cara, en un plano delante del cuerpo y SIN iluminar: lo que dice una
    // placa tiene que leerse igual con cualquier luz.
    const lienzo = document.createElement('canvas');
    lienzo.width = 1024; lienzo.height = 683;
    const textura = new THREE.CanvasTexture(lienzo);
    textura.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.MeshBasicMaterial({ map: textura });
    const cara = new THREE.Mesh(new THREE.PlaneGeometry(ANCHO - 0.1, ALTO - 0.08), mat);
    cara.position.z = 0.12;
    g.add(cara);
    // Un canto de color abajo: las placas se leen como fichas, no como cajas.
    const canto = new THREE.Mesh(new THREE.BoxGeometry(ANCHO, 0.14, 0.24), mats.canto);
    canto.position.y = -ALTO / 2 - 0.06;
    g.add(canto);
    g.userData.n = p.n;
    fila.add(g);
    placas[p.id] = { grupo: g, cuerpo, lienzo, textura, datos: p };
  });

  const anclas = {};
  PLACAS.forEach((p, i) => {
    // Las anclas se proyectan en coordenadas de MUNDO: llevan el adelanto.
    // La media vuelta cambia el signo de x en coordenadas de mundo.
    anclas[p.id] = new THREE.Vector3(
      -(i - (PLACAS.length - 1) / 2) * PASO, Y_PLACA + ALTO / 2 + 0.25, DELANTE);
  });
  // La línea del uso cuelga de debajo de la fila, en el borde del
  // estacionamiento: su tarjeta abre hacia abajo, sin tapar la fachada.
  anclas.uso = new THREE.Vector3(0, 0.1, DELANTE - 0.4);
  // El centro de la fila: de él cuelga la cámara del cierre.
  anclas.fila = new THREE.Vector3(0, Y_PLACA, DELANTE);
  // Lo que mira la cámara de la Apertura: un poco detrás de la fila, hacia la
  // fachada. Con la misma dirección (la de la inclinación de las placas), el
  // cuadro sube: más edificio y ciudad, menos avenida.
  anclas.vista = new THREE.Vector3(0, Y_PLACA, DELANTE + (PLANO.exterior.estacionamiento.m * 0.45) * U);

  // Las anclas de la ciudad (los nombres de las calles).
  Object.assign(anclas, ciudad.anclas);

  let foco = new Set();
  let encima = null;          // la placa bajo el ratón (C7 · C2)
  let temaActual = null;
  const rayo = new THREE.Raycaster();
  const punto = new THREE.Vector2();
  const cuerpos = () => PLACAS.map(p => placas[p.id]).filter(p => p.grupo.visible);

  function pintarFoco() {
    for (const [id, p] of Object.entries(placas)) {
      const on = foco.has(id) || encima === p.datos.n;
      p.cuerpo.material = on ? mats.placaFoco : mats.placa;
      p.grupo.scale.setScalar(encima === p.datos.n ? 1.06 : 1);
    }
  }

  // --- el ciclo de día y noche (C7 · C1) --------------------------------
  // Arranca a mediodía; da la vuelta en ENTORNO.cicloSegundos. Con la tecla A
  // (animaciones en pausa) se queda donde esté.
  let reloj = 0, ultimo = null, faseAplicada = null;
  const CICLO = ENTORNO.cicloSegundos;
  let alCambiarLuz = null;
  // C10 · C1: la fase la da el reloj global de main.js (60 s, no se reinicia
  // al entrar). El reloj propio de aquí queda para los autos.
  let faseExterna = null;

  return {
    raiz, anclas,

    /** Qué escena abre la placa que hay bajo el punto (x, y de -1 a 1), o null. */
    placaEn(x, y, camara) {
      punto.set(x, y);
      rayo.setFromCamera(punto, camara);
      for (const p of cuerpos()) {
        if (rayo.intersectObject(p.grupo, true).length) return p.datos.n;
      }
      return null;
    },
    /** La placa bajo el ratón se resalta. */
    resaltar(n) {
      if (n === encima) return false;
      encima = n; pintarFoco();
      return true;
    },
    /**
     * Quién aplica la luz del ciclo: main.js da una función que recibe la fase
     * (0 a 1, con 0,25 el mediodía) y devuelve cuánto es de noche (0 a 1).
     */
    alCiclo(f) { alCambiarLuz = f; },
    /** C10 · C1: de dónde sale la fase del ciclo (una función sin argumentos). */
    relojDe(fn) { faseExterna = fn; },
    /** Para las capturas: pone el ciclo en una fase (0,25 mediodía, 0,75 medianoche). */
    fijarFase(f) { reloj = ((f - 0.25 + 1) % 1) * CICLO; faseAplicada = null; },
    /** Vuelve a mediodía (al entrar en la Apertura). */
    reiniciarCiclo() { reloj = 0; ultimo = null; faseAplicada = null; },
    /** Para las pruebas: la fase del ciclo que está a la vista (null antes del primer cuadro). */
    faseVista() { return faseAplicada; },

    zona(id, camara, ancho, alto) {
      const p = placas[id];
      if (!p) return null;
      const c = new THREE.Box3().setFromObject(p.grupo);
      const v = new THREE.Vector3();
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const e of [c.min, c.max, new THREE.Vector3(c.min.x, c.max.y, c.max.z),
                       new THREE.Vector3(c.max.x, c.min.y, c.min.z)]) {
        v.copy(e).project(camara);
        const px = (v.x * 0.5 + 0.5) * ancho, py = (-v.y * 0.5 + 0.5) * alto;
        x0 = Math.min(x0, px); x1 = Math.max(x1, px);
        y0 = Math.min(y0, py); y1 = Math.max(y1, py);
      }
      return { x: x0, y: y0, w: x1 - x0, h: y1 - y0, id };
    },

    aplicarTema(tema) {
      temaActual = tema;
      ciudad.aplicarTema(tema);
      mats.placa.color.set(tema.aislante);
      mats.placaFoco.color.set(tema.foco);
      mats.canto.color.set(tema.baja);
      for (const [id, p] of Object.entries(placas)) {
        pintarCara(p.lienzo, p.datos, tema);
        p.textura.needsUpdate = true;
      }
      // Las fuentes se incrustan en el archivo, pero pueden no estar listas
      // cuando se pinta la primera vez: se repinta cuando lleguen.
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => {
          for (const p of Object.values(placas)) {
            pintarCara(p.lienzo, p.datos, tema);
            p.textura.needsUpdate = true;
          }
        });
      }
    },

    mostrar(muestra = {}) {
      foco = new Set(muestra.foco || []);
      const hasta = muestra.hasta == null ? PLACAS.length : muestra.hasta;
      PLACAS.forEach((p, i) => { placas[p.id].grupo.visible = i < hasta; });
      ciudad.raiz.visible = !!muestra.ciudad;
      faseAplicada = null;      // la luz del ciclo se vuelve a aplicar
      encima = null;
      pintarFoco();
    },

    /** Los autos se mueven y el día da la vuelta; con A, todo quieto. */
    actualizar(t, animar) {
      if (!ciudad.raiz.visible) return;
      // C8 · E: con el RELOJ, no con los fotogramas: 40 s en cualquier máquina.
      // Solo se descarta un salto de más de 2 s (la pestaña estuvo oculta).
      const dt = ultimo == null ? 0 : (t - ultimo > 2 ? 0 : t - ultimo);
      ultimo = t;
      if (animar) reloj += dt;
      const fase = faseExterna ? faseExterna() : (0.25 + reloj / CICLO) % 1;
      // Solo si algo cambió: con A en pausa no se redibuja cada fotograma.
      if (fase === faseAplicada) return;
      faseAplicada = fase;
      ciudad.mover(reloj);
      const n = alCambiarLuz ? alCambiarLuz(fase) : 0;
      ciudad.noche(n);
    },

    dispose() {
      raiz.traverse(o => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) (Array.isArray(o.material) ? o.material : [o.material])
          .forEach(x => x.dispose());
      });
    },
  };
}
