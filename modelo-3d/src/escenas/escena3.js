// Escena 3: lo que pasa hoy cuando una cámara se desvía de noche, y lo que
// pasaría con el monitoreo propuesto.
//
// DOS REGLAS DE TIEMPO, porque son dos cosas distintas:
//   - «antes»: un día entero, con la franja en que el local está cerrado
//     (12:00 a. m. a 8:00 a. m., declarado). No hay ninguna curva ni ninguna
//     temperatura: el local no registra temperatura, así que no hay de dónde
//     sacarlas. El dibujo lleva el sello «ilustrativo».
//   - «después»: las cuatro horas del protocolo, con los hitos del informe.
//
// El margen de 4 horas es de las cámaras de MEDIA temperatura (vegetales y
// pollo), con cama de hielo. El congelado se traslada a otra sucursal. El
// modelo lo dibuja así y el rótulo lo dice.

import * as THREE from 'three';
import { DESPUES } from '../datos/respuesta.js';

// La regla manda en la composición: va centrada y es lo más grande de la
// escena. Las cámaras quedan detrás y más pequeñas.
const LARGO = 6.0;             // largo de la regla, en unidades
const MEDIO = LARGO / 2;
const Y_REGLA = 1.25;          // altura de la regla
const Y_CAMARAS = 2.75;        // altura del centro de las cámaras

export function crearEscena3() {
  const raiz = new THREE.Group();
  raiz.name = 'escena3';

  // La regla, la franja de noche y la barra del margen son un DIAGRAMA, no
  // objetos del local: van sin iluminar, para que se lean igual de día que de
  // noche. Los bultos de las cámaras sí se iluminan, que son cosas.
  const mats = {
    rail: new THREE.MeshBasicMaterial(),
    noche: new THREE.MeshBasicMaterial(),
    hito: new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0.1 }),
    hitoFoco: new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0.1 }),
    margen: new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.8 }),
    camara: new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0 }),
    camaraFria: new THREE.MeshStandardMaterial({ roughness: 0.8, metalness: 0.2 }),
    camaraFoco: new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0 }),
    puerta: new THREE.MeshStandardMaterial({ roughness: 0.8, metalness: 0.1 }),
    manilla: new THREE.MeshStandardMaterial({ roughness: 0.4, metalness: 0.6 }),
    cadena: new THREE.MeshStandardMaterial({ roughness: 0.6, metalness: 0.1 }),
  };

  // Esta escena no pone suelo propio: el del entorno ya está en y = -0,04 y
  // recibe las sombras. TODO lo de aquí vive por encima de cero, porque con la
  // regla en y = -0,5 quedaba enterrada bajo ese suelo.

  // --- las tres cámaras, como tres bultos que se nombran -----------------
  const CAMARAS3 = [
    { id: 'congelados', nombre: 'Congelados', x: -2.0 },
    { id: 'vegetales', nombre: 'Vegetales', x: 0.0 },
    { id: 'pollo', nombre: 'Pollo', x: 2.0 },
  ];
  const bultos = {};
  for (const c of CAMARAS3) {
    // Cada cámara es una caja CON PUERTA: sin ella eran cubos grises y no se
    // leía qué eran. El congelador va en otro tono, como en la escena 2.
    const g = new THREE.Group();
    g.position.set(c.x, Y_CAMARAS, -0.9);
    const caja = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.05, 0.9),
      c.id === 'congelados' ? mats.camaraFria : mats.camara);
    caja.castShadow = true;
    caja.receiveShadow = true;
    g.add(caja);
    const puerta = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.82, 0.06), mats.puerta);
    puerta.position.set(0, -0.05, 0.47);
    g.add(puerta);
    const manilla = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.2, 0.06), mats.manilla);
    manilla.position.set(0.19, -0.05, 0.52);
    g.add(manilla);
    raiz.add(g);
    // Se guarda el grupo Y su caja: el color de foco se cambia en la caja, no
    // en el grupo, que no tiene material.
    bultos[c.id] = { grupo: g, caja, frio: c.id === 'congelados' };
  }

  // --- regla «antes»: un día entero --------------------------------------
  const antes = new THREE.Group();
  raiz.add(antes);
  const railDia = new THREE.Mesh(new THREE.BoxGeometry(LARGO, 0.12, 0.3), mats.rail);
  railDia.position.set(0, Y_REGLA, 0);
  antes.add(railDia);
  // La franja cerrada: de 12:00 a. m. a 8:00 a. m. son 8 de las 24 horas.
  const anchoCerrado = LARGO * (8 / 24);
  const cerrado = new THREE.Mesh(
    new THREE.BoxGeometry(anchoCerrado, 0.2, 0.36), mats.noche);
  // El día se dibuja de 8:00 a. m. (izquierda) a 8:00 a. m. (derecha): la
  // franja cerrada queda al final.
  cerrado.position.set(MEDIO - anchoCerrado / 2, Y_REGLA, 0);
  antes.add(cerrado);

  // --- regla «después»: las cuatro horas del protocolo -------------------
  const despues = new THREE.Group();
  raiz.add(despues);
  const railProt = new THREE.Mesh(new THREE.BoxGeometry(LARGO, 0.12, 0.3), mats.rail);
  railProt.position.set(0, Y_REGLA, 0);
  despues.add(railProt);
  const enX = min => -MEDIO + LARGO * (min / DESPUES.margen.minutos);
  // La barra del margen: las 4 h de las cámaras de media temperatura.
  const margen = new THREE.Mesh(new THREE.BoxGeometry(LARGO, 0.16, 0.5), mats.margen);
  margen.position.set(0, Y_REGLA - 0.42, 0);
  despues.add(margen);

  // Marcas de hora (0, 60, 120, 180 y 240 min) y punta de flecha: así la barra
  // se lee como una línea de TIEMPO y no como un listón.
  for (let min = 0; min <= DESPUES.margen.minutos; min += 60) {
    const marca = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.3, 0.32), mats.rail);
    marca.position.set(-MEDIO + LARGO * (min / DESPUES.margen.minutos), Y_REGLA - 0.16, 0);
    despues.add(marca);
  }
  const flecha = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.42, 4), mats.rail);
  flecha.rotation.z = -Math.PI / 2;
  flecha.position.set(MEDIO + 0.24, Y_REGLA, 0);
  despues.add(flecha);

  const hitos = {};
  for (const h of DESPUES.hitos) {
    const g = new THREE.Group();
    g.position.set(enX(h.t), Y_REGLA, 0);
    // El último hito (el contratista) lleva poste más alto: es el único que
    // no depende del sistema, sino de que alguien llegue.
    const alto = h === DESPUES.hitos[DESPUES.hitos.length - 1] ? 1.25 : 0.85;
    const poste = new THREE.Mesh(new THREE.BoxGeometry(0.1, alto, 0.1), mats.hito);
    poste.position.y = alto / 2;
    poste.castShadow = true;
    g.add(poste);
    const bola = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 14), mats.hito);
    bola.position.y = alto + 0.1;
    bola.castShadow = true;
    g.add(bola);
    g.userData.t = h.t;
    despues.add(g);
    hitos['t' + h.t] = g;
  }

  // --- la cadena de trazabilidad: tres eslabones -------------------------
  const cadena = new THREE.Group();
  cadena.position.set(0, 1.5, 1.6);
  raiz.add(cadena);
  const eslabones = [];
  for (let i = 0; i < 3; i++) {
    const e = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.9, 0.35), mats.cadena);
    e.position.set((i - 1) * 2.3, 0, 0);
    e.castShadow = true;
    cadena.add(e);
    eslabones.push(e);
    // La flecha que lleva de un eslabón al siguiente.
    if (i < 2) {
      const f = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.14, 0.14), mats.rail);
      f.position.set((i - 1) * 2.3 + 1.15, 0, 0);
      cadena.add(f);
      eslabones.push(f);
    }
  }

  const anclas = {
    congelados: new THREE.Vector3(-2.0, Y_CAMARAS + 0.6, -0.9),
    vegetales: new THREE.Vector3(0.0, Y_CAMARAS + 0.6, -0.9),
    pollo: new THREE.Vector3(2.0, Y_CAMARAS + 0.6, -0.9),
    cerrado: new THREE.Vector3(cerrado.position.x, Y_REGLA + 0.3, 0),
    margen: new THREE.Vector3(0, Y_REGLA - 0.62, 0.3),
    orden: new THREE.Vector3(-2.3, 2.1, 1.6),
    bitacora: new THREE.Vector3(0, 1.0, 1.6),
    indicador: new THREE.Vector3(2.3, 2.1, 1.6),
  };
  // Los hitos alternan ancla alta y baja: el minuto 0 y el 30 están a 0,75
  // unidades y con las dos tarjetas a la misma altura casi se tocaban.
  DESPUES.hitos.forEach((h, i) => {
    anclas['t' + h.t] = new THREE.Vector3(enX(h.t),
      i % 2 ? Y_REGLA + 1.35 : Y_REGLA - 0.30, 0);
  });

  let foco = new Set();

  return {
    raiz, anclas,

    zona(id, camara, ancho, alto) {
      const p = anclas[id];
      if (!p) return null;
      const v = p.clone().project(camara);
      const cx = (v.x * 0.5 + 0.5) * ancho, cy = (-v.y * 0.5 + 0.5) * alto;
      // Un bulto de media unidad alrededor del ancla, proyectado a lo bruto.
      const w = p.clone().add(new THREE.Vector3(0.7, 0, 0)).project(camara);
      const r = Math.abs((w.x * 0.5 + 0.5) * ancho - cx);
      return { x: cx - r, y: cy - r, w: r * 2, h: r * 2, id };
    },

    aplicarTema(tema) {
      mats.rail.color.set(tema.textoTenue);
      mats.noche.color.set(tema.tarjeta);
      mats.hito.color.set(tema.metal);
      mats.hitoFoco.color.set(tema.foco);
      mats.margen.color.set(tema.cerrado);
      mats.camara.color.set(tema.aislante);
      mats.camaraFria.color.set(tema.metal);
      mats.puerta.color.set(tema.metalOscuro);
      mats.manilla.color.set(tema.metal);
      mats.camaraFoco.color.set(tema.foco);
      mats.cadena.color.set(tema.metal);
      for (const g of Object.values(hitos)) {
        for (const hijo of g.children) {
          hijo.material = foco.has('t' + g.userData.t) ? mats.hitoFoco : mats.hito;
        }
      }
    },

    /**
     * `modo` 'antes' o 'despues'; `hasta` el último hito visible en minutos;
     * `margen` enciende la barra de las 4 h; `cadena` cuántos eslabones;
     * `foco` qué se resalta.
     */
    mostrar(muestra = {}) {
      const esAntes = muestra.modo === 'antes';
      antes.visible = esAntes;
      despues.visible = !esAntes && muestra.modo !== 'cadena';
      cadena.visible = muestra.modo === 'cadena';
      foco = new Set(muestra.foco || []);
      for (const [id, b] of Object.entries(bultos)) {
        b.caja.material = foco.has(id) ? mats.camaraFoco
                        : (b.frio ? mats.camaraFria : mats.camara);
        b.grupo.visible = muestra.modo !== 'cadena';
      }
      const hasta = muestra.hasta == null ? 10000 : muestra.hasta;
      for (const g of Object.values(hitos)) {
        g.visible = g.userData.t <= hasta;
        for (const hijo of g.children) {
          hijo.material = foco.has('t' + g.userData.t) ? mats.hitoFoco : mats.hito;
        }
      }
      margen.visible = !!muestra.margen;
      // `cadena` cuenta eslabones; las flechas van intercaladas entre ellos.
      const n = muestra.cadena == null ? 3 : muestra.cadena;
      eslabones.forEach((e, i) => { e.visible = Math.ceil((i + 1) / 2) <= n; });
    },

    actualizar() { /* sin movimiento propio */ },

    dispose() {
      raiz.traverse(o => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) (Array.isArray(o.material) ? o.material : [o.material])
          .forEach(x => x.dispose());
      });
    },
  };
}
