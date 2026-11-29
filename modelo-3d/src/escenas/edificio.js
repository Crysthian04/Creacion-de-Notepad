// El edificio, compartido por todas las escenas.
//
// LO QUE ES Y LO QUE NO ES
// Es un VOLUMEN GENÉRICO levantado a partir de las medidas del exterior que
// hay en `plano.js`: largo, fondo, estacionamiento y retiro a la calle,
// tomados con la herramienta «Medir distancia» de Google Maps. La forma, la
// orientación y lo que hay en cada esquina salen de mirar imágenes
// satelitales y de Street View (mar. 2023).
//
// NO lleva logotipo, ni letras de la marca, ni la figura del Coronel, ni
// letreros, ni texturas fotográficas, ni personas, ni vehículos copiados de
// las fotos. Las imágenes NO se incrustan ni se suben al repositorio: solo se
// usaron como referencia de forma y tamaño.
//
// Ninguna medida del exterior se enseña como número en pantalla mientras su
// sello sea «estimado»: el rótulo dice «KFC San Francisco · volumen estimado».

import * as THREE from 'three';
import { PLANO, MURO } from '../datos/plano.js';

const U = PLANO.meta.unidadesPorMetro;
/** Metros a unidades del modelo. */
const m = v => v * U;

export function crearEdificio() {
  const raiz = new THREE.Group();
  raiz.name = 'edificio';

  const E = PLANO.exterior;
  const LARGO = E.largo.m, FONDO = E.fondo.m, ALTO = E.altura.m, PRETIL = E.pretil.m;
  const EST = E.estacionamiento.m, RET = E.retiroCalle.m;

  // El origen está en el CENTRO del edificio: x hacia la derecha (la calle
  // Benito Reyes Tejada), z hacia el fondo. La fachada es z = -FONDO/2 y el
  // estacionamiento queda delante de ella (z más negativo).
  const x0 = -LARGO / 2, z0 = -FONDO / 2;

  const mats = {
    muro: new THREE.MeshStandardMaterial({ roughness: 0.95, metalness: 0 }),
    banda: new THREE.MeshStandardMaterial({ roughness: 0.8, metalness: 0 }),
    oscuro: new THREE.MeshStandardMaterial({ roughness: 0.7, metalness: 0.1 }),
    vidrio: new THREE.MeshStandardMaterial({ roughness: 0.15, metalness: 0.1,
      transparent: true, opacity: 0.45 }),
    losa: new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0,
      transparent: true, opacity: 1 }),
    asfalto: new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 }),
    acera: new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 }),
    linea: new THREE.MeshBasicMaterial(),
    // Las torres vecinas son CONTEXTO: miden de 20 a 34 m contra los 4,2 del
    // local, así que a plena opacidad se comían la escena. Translúcidas se
    // leen como fondo.
    torre: new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0,
      transparent: true, opacity: 0.3 }),
  };

  // --- terreno: asfalto, aceras y las dos calles -------------------------
  const suelo = new THREE.Group();
  raiz.add(suelo);
  const caja = (anchoM, altoM, fondoM, mat) =>
    new THREE.Mesh(new THREE.BoxGeometry(m(anchoM), m(altoM), m(fondoM)), mat);

  // Estacionamiento, delante de la fachada.
  const parking = caja(LARGO + RET, 0.12, EST, mats.asfalto);
  parking.position.set(m((RET) / 2), m(-0.06), m(z0 - EST / 2));
  parking.receiveShadow = true;
  suelo.add(parking);

  // Franja de asfalto del costado, hasta la calle.
  const costado = caja(RET, 0.12, FONDO, mats.asfalto);
  costado.position.set(m(LARGO / 2 + RET / 2), m(-0.06), 0);
  costado.receiveShadow = true;
  suelo.add(costado);

  // Aceras y calzadas. Anchos genéricos: no están medidos y no se enseñan.
  const acerasYCalles = [
    // [ancho, fondo, x, z, material]
    [LARGO + RET + 8, 2.4, RET / 2 - 4, z0 - EST - 1.2, mats.acera],
    [LARGO + RET + 8, 9.0, RET / 2 - 4, z0 - EST - 2.4 - 4.5, mats.asfalto],
    [2.4, FONDO + EST + 12, LARGO / 2 + RET + 1.2, z0 - EST / 2 + 2, mats.acera],
    [9.0, FONDO + EST + 12, LARGO / 2 + RET + 2.4 + 4.5, z0 - EST / 2 + 2, mats.asfalto],
  ];
  for (const [an, fo, cx, cz, mat] of acerasYCalles) {
    const p = caja(an, 0.1, fo, mat);
    p.position.set(m(cx), m(-0.05), m(cz));
    p.receiveShadow = true;
    suelo.add(p);
  }

  // Plazas del estacionamiento: líneas blancas, genéricas. Sin vehículos.
  const plazas = new THREE.Group();
  suelo.add(plazas);
  const geoLinea = new THREE.BoxGeometry(m(0.12), m(0.02), m(4.8));
  for (let i = 0; i <= 10; i++) {
    const l = new THREE.Mesh(geoLinea, mats.linea);
    l.position.set(m(x0 + 1.5 + i * 2.6), m(0.02), m(z0 - 3.2));
    plazas.add(l);
  }

  // --- edificio: muros, pretil y losa ------------------------------------
  const edificio = new THREE.Group();
  raiz.add(edificio);

  /** Los cuatro muros. El de la fachada se puede quitar para ver dentro. */
  const muros = {};
  const ponerMuro = (id, anchoM, fondoM, cx, cz) => {
    const p = caja(anchoM, ALTO, fondoM, mats.muro);
    p.position.set(m(cx), m(ALTO / 2), m(cz));
    p.castShadow = true;
    p.receiveShadow = true;
    edificio.add(p);
    muros[id] = p;
  };
  ponerMuro('fachada', LARGO, MURO, 0, z0 + MURO / 2);
  ponerMuro('fondo', LARGO, MURO, 0, -z0 - MURO / 2);
  ponerMuro('izquierda', MURO, FONDO, x0 + MURO / 2, 0);
  ponerMuro('derecha', MURO, FONDO, -x0 - MURO / 2, 0);

  // Banda roja de la fachada: color de la marca, sin letras ni logotipo.
  const banda = caja(LARGO, 0.9, MURO * 1.2, mats.banda);
  banda.position.set(0, m(ALTO - 0.45), m(z0 + MURO / 2));
  edificio.add(banda);

  // Losa y pretil.
  const losa = caja(LARGO, 0.3, FONDO, mats.losa);
  losa.position.set(0, m(ALTO + 0.15), 0);
  losa.castShadow = true;
  losa.receiveShadow = true;
  edificio.add(losa);
  const pretiles = new THREE.Group();
  edificio.add(pretiles);
  for (const [an, fo, cx, cz] of [[LARGO, 0.3, 0, z0 + 0.15],
                                  [LARGO, 0.3, 0, -z0 - 0.15],
                                  [0.3, FONDO, x0 + 0.15, 0],
                                  [0.3, FONDO, -x0 - 0.15, 0]]) {
    const p = caja(an, PRETIL, fo, mats.muro);
    p.position.set(m(cx), m(ALTO + 0.3 + PRETIL / 2), m(cz));
    pretiles.add(p);
  }

  // --- la esquina acristalada (área de juegos) ---------------------------
  // Está en la esquina de la Av. Nicanor de Obarrio con la Calle Benito Reyes
  // Tejada, que en este sistema es x máximo y z mínimo.
  const juegos = new THREE.Group();
  edificio.add(juegos);
  const ANCHO_J = 11.0, FONDO_J = 6.0;      // los de la zona del plano interior
  const vidrioFrente = caja(ANCHO_J, ALTO - 0.6, MURO * 0.6, mats.vidrio);
  vidrioFrente.position.set(m(-x0 - ANCHO_J / 2), m((ALTO - 0.6) / 2), m(z0 + MURO * 0.3));
  juegos.add(vidrioFrente);
  const vidrioLado = caja(MURO * 0.6, ALTO - 0.6, FONDO_J, mats.vidrio);
  vidrioLado.position.set(m(-x0 - MURO * 0.3), m((ALTO - 0.6) / 2), m(z0 + FONDO_J / 2));
  juegos.add(vidrioLado);

  // --- entrada al centro de la fachada -----------------------------------
  const entrada = new THREE.Group();
  edificio.add(entrada);
  const puerta = caja(3.2, 2.6, MURO * 0.8, mats.vidrio);
  puerta.position.set(0, m(1.3), m(z0 + MURO * 0.4));
  entrada.add(puerta);
  const marco = caja(3.8, 0.25, MURO * 1.4, mats.oscuro);
  marco.position.set(0, m(2.75), m(z0 + MURO * 0.4));
  entrada.add(marco);
  const alero = caja(5.0, 0.22, 1.8, mats.banda);
  alero.position.set(0, m(3.1), m(z0 - 0.9));
  alero.castShadow = true;
  entrada.add(alero);

  // --- portón enrollable con marquesina, en el extremo opuesto -----------
  const porton = new THREE.Group();
  edificio.add(porton);
  const hoja = caja(4.0, 3.2, MURO * 0.8, mats.oscuro);
  hoja.position.set(m(x0 + 3.2), m(1.6), m(z0 + MURO * 0.4));
  porton.add(hoja);
  const marquesina = caja(5.6, 0.2, 3.2, mats.banda);
  marquesina.position.set(m(x0 + 3.2), m(3.6), m(z0 - 1.6));
  marquesina.castShadow = true;
  porton.add(marquesina);
  for (const dx of [-2.4, 2.4]) {
    const pata = caja(0.18, 3.6, 0.18, mats.oscuro);
    pata.position.set(m(x0 + 3.2 + dx), m(1.8), m(z0 - 3.0));
    porton.add(pata);
  }

  // --- torres vecinas, solo de contexto ----------------------------------
  const torres = new THREE.Group();
  raiz.add(torres);
  for (const t of E.torres) {
    const p = caja(t.ancho, t.alto, t.fondo, mats.torre);
    // `z` de las torres es hacia el fondo desde el centro del edificio.
    p.position.set(m(x0 + t.x), m(t.alto / 2), m(-z0 + Math.abs(t.z)));
    torres.add(p);           // sin sombra: son contexto, no protagonistas
  }

  const anclas = {
    // Bien alto: la tarjeta del edificio se coloca al lado de su punto, y a
    // 1,4 m del pretil caía encima de la losa y tapaba la fachada.
    edificio: new THREE.Vector3(0, m(ALTO + PRETIL + 6.0), m(z0)),
    entrada: new THREE.Vector3(0, m(3.4), m(z0 - 1.0)),
    porton: new THREE.Vector3(m(x0 + 3.2), m(3.9), m(z0 - 1.8)),
    // 'esquina' y no 'juegos': la zona interior del plano ya se llama así y
    // las anclas de las dos se mezclan en la escena 2.
    esquina: new THREE.Vector3(m(-x0 - ANCHO_J / 2), m(ALTO - 0.2), m(z0 - 0.6)),
    estacionamiento: new THREE.Vector3(0, m(0.6), m(z0 - EST / 2)),
    azoteaEdificio: new THREE.Vector3(0, m(ALTO + PRETIL + 0.6), 0),
  };

  let corte = 0;             // 0 = cerrado, 1 = sin techo
  let quitar = new Set();    // muros que además se quitan, por nombre
  let atenuado = false;

  function aplicarCorte() {
    // `corte` abre el TECHO; `quitar` saca los muros que le estorban a la
    // cámara de cada escena. Los demás muros se quedan: sin ellos se pierde
    // el volumen y el modelo vuelve a ser una maqueta flotando.
    for (const [id, p] of Object.entries(muros)) p.visible = !quitar.has(id);
    // Lo que vive EN la fachada se va con ella.
    banda.visible = muros.fachada.visible;
    juegos.visible = muros.fachada.visible;
    entrada.visible = muros.fachada.visible;
    porton.visible = muros.fachada.visible;
    losa.visible = corte < 0.5;
    pretiles.visible = corte < 0.5;
    mats.muro.opacity = atenuado ? 0.35 : 1;
    mats.muro.transparent = atenuado;
    mats.torre.opacity = atenuado ? 0.18 : 0.3;
  }
  aplicarCorte();

  return {
    raiz, anclas, muros,

    /** Rectángulo en pantalla de una parte, para no taparla con el panel. */
    zona(id, camara, ancho, alto) {
      const p = anclas[id];
      if (!p) return null;
      const v = p.clone().project(camara);
      const cx = (v.x * 0.5 + 0.5) * ancho, cy = (-v.y * 0.5 + 0.5) * alto;
      const w = p.clone().add(new THREE.Vector3(m(3), 0, 0)).project(camara);
      const r = Math.abs((w.x * 0.5 + 0.5) * ancho - cx);
      return { x: cx - r, y: cy - r, w: r * 2, h: r * 2, id };
    },

    aplicarTema(tema) {
      mats.muro.color.set(tema.edificioGris);
      mats.banda.color.set(tema.edificioRojo);
      mats.oscuro.color.set(tema.edificioOscuro);
      mats.vidrio.color.set(tema.vidrio);
      mats.losa.color.set(tema.edificioGris);
      mats.asfalto.color.set(tema.asfalto);
      mats.acera.color.set(tema.acera);
      mats.linea.color.set(tema.fondo);
      mats.torre.color.set(tema.torre);
    },

    /**
     * `corte` 0 o 1 (abrir el techo), `quitar` los muros que se sacan para
     * mirar dentro ('fachada', 'fondo', 'izquierda', 'derecha'), `atenuado`
     * deja el edificio de fondo, `entorno` apaga calles, estacionamiento y
     * torres, y `torres` apaga solo las torres vecinas.
     */
    mostrar(muestra = {}) {
      corte = muestra.corte ? 1 : 0;
      quitar = new Set(muestra.quitar || []);
      atenuado = !!muestra.atenuado;
      // Dos interruptores, no uno: el suelo (asfalto y aceras) sirve dentro y
      // fuera, pero las torres vecinas solo valen desde el estacionamiento.
      // Desde dentro quedan ENTRE la cámara y el local y lo enturbian todo.
      torres.visible = muestra.torres !== false && muestra.entorno !== false;
      suelo.visible = muestra.entorno !== false;
      aplicarCorte();
    },

    actualizar() { /* el edificio no se mueve */ },

    dispose() {
      raiz.traverse(o => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) (Array.isArray(o.material) ? o.material : [o.material])
          .forEach(x => x.dispose());
      });
    },
  };
}
