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
//
// LOS CUATRO VOLÚMENES (auditoría de C5a: «hoy solo se lee una caja gris»)
//   1. la esquina del área de juegos: roja, más alta, acristalada al frente y
//      al costado;
//   2. el cuerpo central gris, que sobresale un poco de la fachada;
//   3. la entrada al centro, con marco rojo;
//   4. la marquesina con el portón enrollable, en el extremo opuesto.
// Más el pretil, que corona todo.
//
// EL CORTE DE MAQUETA (`corte: 1`)
// Los muros del fondo y de los costados se quedan a ALTURA COMPLETA; lo que
// da a la fachada se corta a la altura de un antepecho. Así, en cualquier paso
// de dentro, se reconoce que estamos DENTRO del local y los colores de la
// fachada siguen a la vista. La cámara mira desde el estacionamiento, que es
// de donde se viene en el paso 1.

import * as THREE from 'three';
import { PLANO, MURO } from '../datos/plano.js';
import { fusionar, cajaEn } from '../app/fusionar.js';

const U = PLANO.meta.unidadesPorMetro;
/** Metros a unidades del modelo. */
const m = v => v * U;

/** A qué altura, en metros, queda cada cosa cuando el edificio está cortado. */
// C7 · A5: la esquina roja se corta a la altura de la fachada, como ella. A
// 1,6 m era un bloque macizo que tapaba el área de juegos desde arriba.
const CORTE = { fachada: 1.0, central: 1.0, esquina: 1.0, entrada: 1.6, porton: 1.6 };

export function crearEdificio() {
  const raiz = new THREE.Group();
  raiz.name = 'edificio';

  const E = PLANO.exterior;
  const LARGO = E.largo.m, FONDO = E.fondo.m, ALTO = E.altura.m, PRETIL = E.pretil.m;
  const EST = E.estacionamiento.m, RET = E.retiroCalle.m;

  // El origen está en el CENTRO del edificio: x hacia la derecha (la calle
  // Benito Reyes Tejada), z hacia el fondo. La fachada es z = -FONDO/2 y el
  // estacionamiento queda delante de ella (z más negativo).
  const x0 = -LARGO / 2, x1 = LARGO / 2, z0 = -FONDO / 2;

  // Los de la zona del plano interior: el área de juegos ocupa esa esquina.
  const ANCHO_J = 11.0, FONDO_J = 6.0, ALTO_J = ALTO + 1.2;
  const ANCHO_C = 14.0, SALE_C = 0.8, ALTO_C = ALTO + 0.5;   // cuerpo central

  const mats = {
    muro: new THREE.MeshStandardMaterial({ roughness: 0.95, metalness: 0 }),
    rojo: new THREE.MeshStandardMaterial({ roughness: 0.8, metalness: 0 }),
    oscuro: new THREE.MeshStandardMaterial({ roughness: 0.7, metalness: 0.1 }),
    // Las dos caras: el panel liso de la esquina se ve desde fuera y desde
    // dentro. Sin escribir profundidad, para que no tape lo que hay detrás.
    vidrio: new THREE.MeshStandardMaterial({ roughness: 0.15, metalness: 0.1,
      transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false }),
    losa: new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 }),
    asfalto: new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 }),
    acera: new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 }),
    linea: new THREE.MeshBasicMaterial(),
    // Las torres vecinas son CONTEXTO: miden de 20 a 34 m contra los 4,2 del
    // local. Muy translúcidas y sin sombra, para que no manden ellas.
    torre: new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0,
      transparent: true, opacity: 0.16 }),
  };

  /** Una caja con la base en y = 0: así, al cortarla, se hunde desde arriba. */
  const cajaBase = (anchoM, altoM, fondoM, mat) => {
    const g = new THREE.BoxGeometry(m(anchoM), m(altoM), m(fondoM));
    g.translate(0, m(altoM) / 2, 0);
    const p = new THREE.Mesh(g, mat);
    p.userData.alto = altoM;
    return p;
  };
  /** Una caja centrada en su posición, para lo que no se corta. */
  const caja = (anchoM, altoM, fondoM, mat) =>
    new THREE.Mesh(new THREE.BoxGeometry(m(anchoM), m(altoM), m(fondoM)), mat);

  // --- terreno: asfalto, aceras y las dos calles -------------------------
  const suelo = new THREE.Group();
  raiz.add(suelo);

  const parking = caja(LARGO + RET, 0.12, EST, mats.asfalto);
  parking.position.set(m(RET / 2), m(-0.06), m(z0 - EST / 2));
  parking.receiveShadow = true;
  suelo.add(parking);

  const costado = caja(RET, 0.12, FONDO, mats.asfalto);
  costado.position.set(m(LARGO / 2 + RET / 2), m(-0.06), 0);
  costado.receiveShadow = true;
  suelo.add(costado);

  // Aceras y calzadas. Anchos genéricos: no están medidos y no se enseñan.
  const calzadas = [];
  for (const [an, fo, cx, cz, mat] of [
    [LARGO + RET + 8, 2.4, RET / 2 - 4, z0 - EST - 1.2, mats.acera],
    [LARGO + RET + 8, 9.0, RET / 2 - 4, z0 - EST - 2.4 - 4.5, mats.asfalto],
    [2.4, FONDO + EST + 12, LARGO / 2 + RET + 1.2, z0 - EST / 2 + 2, mats.acera],
    [9.0, FONDO + EST + 12, LARGO / 2 + RET + 2.4 + 4.5, z0 - EST / 2 + 2, mats.asfalto],
  ]) {
    const p = caja(an, 0.1, fo, mat);
    p.position.set(m(cx), m(-0.05), m(cz));
    p.receiveShadow = true;
    suelo.add(p);
    // Las dos calzadas: la Apertura las esconde y dibuja las suyas (C7 · C1).
    if (mat === mats.asfalto) calzadas.push(p);
  }

  // Plazas del estacionamiento: líneas blancas, genéricas. Sin vehículos.
  const geoLinea = new THREE.BoxGeometry(m(0.12), m(0.02), m(4.8));
  for (let i = 0; i <= 10; i++) {
    const l = new THREE.Mesh(geoLinea, mats.linea);
    l.position.set(m(x0 + 1.5 + i * 2.6), m(0.02), m(z0 - 3.2));
    suelo.add(l);
  }

  // --- farolas del estacionamiento (C6 · D): dos, genéricas -------------
  // En los dos extremos del estacionamiento, a dos quintos de su fondo: lejos
  // de las plazas, de la fila de placas del cierre y de la banda de la escena
  // 3. Poste y luminaria, cada uno una instancia doble: dos llamadas de dibujo.
  // No dan luz de verdad (la escena tiene sus dos luces); la luminaria brilla.
  const farolas = new THREE.Group();
  suelo.add(farolas);
  mats.poste = new THREE.MeshStandardMaterial({ roughness: 0.6, metalness: 0.4 });
  mats.farol = new THREE.MeshBasicMaterial();
  const ALTO_POSTE = 6.0;
  const sitiosFarola = [x0 + 0.8, x1 + RET - 1.2].map(x => [x, z0 - EST * 0.4]);
  const geoPoste = new THREE.BoxGeometry(m(0.18), m(ALTO_POSTE), m(0.18));
  geoPoste.translate(0, m(ALTO_POSTE / 2), 0);
  const geoFarol = new THREE.BoxGeometry(m(1.1), m(0.18), m(0.45));
  const postes = new THREE.InstancedMesh(geoPoste, mats.poste, 2);
  const faroles = new THREE.InstancedMesh(geoFarol, mats.farol, 2);
  const m4f = new THREE.Matrix4();
  sitiosFarola.forEach(([x, z], i) => {
    postes.setMatrixAt(i, m4f.makeTranslation(m(x), 0, m(z)));
    faroles.setMatrixAt(i, m4f.makeTranslation(m(x), m(ALTO_POSTE), m(z)));
  });
  farolas.add(postes, faroles);

  // --- el edificio -------------------------------------------------------
  const edificio = new THREE.Group();
  raiz.add(edificio);

  /** Los cuatro muros. Solo el de la fachada se corta. */
  const muros = {};
  const ponerMuro = (id, anchoM, fondoM, cx, cz) => {
    const p = cajaBase(anchoM, ALTO, fondoM, mats.muro);
    p.position.set(m(cx), 0, m(cz));
    p.castShadow = true;
    p.receiveShadow = true;
    edificio.add(p);
    muros[id] = p;
  };
  ponerMuro('fachada', LARGO, MURO, 0, z0 + MURO / 2);
  ponerMuro('fondo', LARGO, MURO, 0, -z0 - MURO / 2);
  ponerMuro('izquierda', MURO, FONDO, x0 + MURO / 2, 0);
  ponerMuro('derecha', MURO, FONDO, x1 - MURO / 2, 0);

  // Banda roja de la fachada: color de la marca, sin letras ni logotipo. Va
  // solo donde NO está la esquina roja, que ya es roja entera.
  const banda = caja(LARGO - ANCHO_J, 0.9, MURO * 1.3, mats.rojo);
  banda.position.set(m(x0 + (LARGO - ANCHO_J) / 2), m(ALTO - 0.45), m(z0 + MURO / 2));
  edificio.add(banda);

  // 1. La esquina del área de juegos: volumen ROJO, más alto, con fachada
  //    acristalada al frente y al costado.
  const esquina = new THREE.Group();
  edificio.add(esquina);
  // C7 · A3: la esquina sobresale 8 cm por el frente y por el costado. Con
  // las caras justo en el plano del muro de la fachada, el rojo y el gris se
  // peleaban píxel a píxel y a distancia hacían moiré.
  const SOBRE = 0.08;
  const cuerpoJ = cajaBase(ANCHO_J + SOBRE, ALTO_J, FONDO_J + SOBRE, mats.rojo);
  cuerpoJ.position.set(m(x1 - ANCHO_J / 2 + SOBRE / 2), 0, m(z0 + FONDO_J / 2 - SOBRE / 2));
  cuerpoJ.castShadow = true;
  esquina.add(cuerpoJ);
  // C7 · A3: el vidrio es un PANEL LISO translúcido, un poco por delante de la
  // cara roja, con pocas divisiones. Antes era una caja que atravesaba esa
  // cara: las dos superficies se peleaban y a distancia hacían moiré.
  const ALTO_V = ALTO_J - 1.6, FUERA = 0.15;
  const panel = (ancho) => {
    const g = new THREE.PlaneGeometry(m(ancho), m(ALTO_V));
    g.translate(0, m(ALTO_V) / 2, 0);        // base en y = 0, para cortarlo
    const p = new THREE.Mesh(g, mats.vidrio);
    p.userData.alto = ALTO_V;
    return p;
  };
  const vidrioFrente = panel(ANCHO_J - 1.6);
  vidrioFrente.position.set(m(x1 - ANCHO_J / 2), m(0.5), m(z0 - FUERA));
  esquina.add(vidrioFrente);
  const vidrioLado = panel(FONDO_J - 1.6);
  vidrioLado.rotation.y = Math.PI / 2;
  vidrioLado.position.set(m(x1 + FUERA), m(0.5), m(z0 + FONDO_J / 2));
  esquina.add(vidrioLado);
  // Las divisiones: tres montantes al frente y uno al costado, fusionados en
  // UNA geometría (una sola llamada de dibujo).
  const montantes = new THREE.Mesh(fusionar([
    ...[0.25, 0.5, 0.75].map(f => cajaEn(m(0.12), m(ALTO_V), m(0.12),
      m(x1 - ANCHO_J + 0.8 + (ANCHO_J - 1.6) * f), m(ALTO_V / 2), m(z0 - FUERA))),
    cajaEn(m(0.12), m(ALTO_V), m(0.12), m(x1 + FUERA), m(ALTO_V / 2), m(z0 + FONDO_J / 2)),
  ]), mats.oscuro);
  montantes.position.y = m(0.5);
  montantes.userData.alto = ALTO_V;
  esquina.add(montantes);
  // En el corte de maqueta la esquina deja de ser un bloque macizo: se queda
  // en dos muros bajos (frente y costado) y se ve el área de juegos por dentro.
  const muretesJ = new THREE.Mesh(fusionar([
    cajaEn(m(ANCHO_J + SOBRE), m(1), m(MURO + SOBRE), m(x1 - ANCHO_J / 2 + SOBRE / 2), m(0.5), m(z0 + MURO / 2 - SOBRE / 2)),
    // Del costado, solo la piel de fuera: por dentro está el muro derecho del
    // edificio, entero, y compartir su cara volvía a hacer dientes de sierra.
    cajaEn(m(SOBRE), m(1), m(FONDO_J + SOBRE), m(x1 + SOBRE / 2), m(0.5), m(z0 + FONDO_J / 2 - SOBRE / 2)),
  ]), mats.rojo);
  muretesJ.userData.alto = 1;
  muretesJ.visible = false;
  esquina.add(muretesJ);
  // El pretil de la esquina, que la remata por encima del resto.
  const pretilJ = caja(ANCHO_J + 0.3, PRETIL, FONDO_J + 0.3, mats.rojo);
  pretilJ.position.set(m(x1 - ANCHO_J / 2), m(ALTO_J + PRETIL / 2), m(z0 + FONDO_J / 2));
  esquina.add(pretilJ);

  // 2. El cuerpo central GRIS, que sobresale de la fachada.
  const central = new THREE.Group();
  edificio.add(central);
  const cuerpoC = cajaBase(ANCHO_C, ALTO_C, SALE_C + 0.6, mats.muro);
  cuerpoC.position.set(0, 0, m(z0 - SALE_C / 2 + 0.3));
  cuerpoC.castShadow = true;
  central.add(cuerpoC);
  const pretilC = caja(ANCHO_C + 0.3, PRETIL, SALE_C + 0.9, mats.muro);
  pretilC.position.set(0, m(ALTO_C + PRETIL / 2), m(z0 - SALE_C / 2 + 0.3));
  central.add(pretilC);

  // 3. La entrada, al centro, con MARCO ROJO.
  const entrada = new THREE.Group();
  edificio.add(entrada);
  const zEnt = z0 - SALE_C - 0.02;
  const puerta = cajaBase(3.2, 2.6, 0.2, mats.vidrio);
  puerta.position.set(0, 0, m(zEnt));
  entrada.add(puerta);
  for (const dx of [-1.85, 1.85]) {                 // jambas del marco
    const j = cajaBase(0.5, 3.3, 0.3, mats.rojo);
    j.position.set(m(dx), 0, m(zEnt));
    entrada.add(j);
  }
  const dintel = cajaBase(4.2, 0.55, 0.3, mats.rojo);
  dintel.position.set(0, m(2.75), m(zEnt));
  dintel.userData.alto = 0.55;
  dintel.userData.base = 2.75;                       // se esconde al cortar
  entrada.add(dintel);
  const alero = caja(5.0, 0.22, 1.8, mats.rojo);
  alero.position.set(0, m(3.5), m(zEnt - 0.9));
  alero.castShadow = true;
  entrada.add(alero);

  // 4. La marquesina con el PORTÓN ENROLLABLE, en el extremo opuesto.
  const porton = new THREE.Group();
  edificio.add(porton);
  const xP = x0 + 4.0;
  const hoja = cajaBase(4.0, 3.2, 0.2, mats.oscuro);  // el portón, enrollable
  hoja.position.set(m(xP), 0, m(z0 - 0.02));
  porton.add(hoja);
  for (let i = 1; i <= 5; i++) {                      // lamas, para que se lea
    const l = caja(4.0, 0.06, 0.26, mats.muro);
    l.position.set(m(xP), m(i * 0.5), m(z0 - 0.04));
    porton.add(l);
    hoja.userData.lamas = (hoja.userData.lamas || []).concat(l);
  }
  const marquesina = caja(6.4, 0.24, 3.4, mats.rojo);
  marquesina.position.set(m(xP), m(3.7), m(z0 - 1.7));
  marquesina.castShadow = true;
  porton.add(marquesina);
  const patas = [];
  for (const dx of [-2.8, 2.8]) {
    const pata = cajaBase(0.2, 3.6, 0.2, mats.oscuro);
    pata.position.set(m(xP + dx), 0, m(z0 - 3.2));
    porton.add(pata);
    patas.push(pata);
  }

  // Losa y pretil del cuerpo principal.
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
                                  [0.3, FONDO, x1 - 0.15, 0]]) {
    const p = caja(an, PRETIL, fo, mats.muro);
    p.position.set(m(cx), m(ALTO + 0.3 + PRETIL / 2), m(cz));
    pretiles.add(p);
  }

  // --- torres vecinas, solo de contexto ----------------------------------
  // Se alejan 18 m más y se les quita un tercio de altura: con las medidas de
  // `plano.js` tal cual, dominaban el fondo y el local no mandaba.
  const torres = new THREE.Group();
  raiz.add(torres);
  for (const t of E.torres) {
    const alto = t.alto * 0.66;
    const p = caja(t.ancho, alto, t.fondo, mats.torre);
    p.position.set(m(x0 + t.x), m(alto / 2), m(-z0 + Math.abs(t.z) + 18));
    torres.add(p);           // sin sombra: son contexto, no protagonistas
  }

  const anclas = {
    // Por encima del pretil, pero no tanto como para que su tarjeta no quepa
    // entre la barra de arriba y el punto: con 6 m de aire, la caja no cabía y
    // la colocación la empujaba otra vez encima de la fachada.
    edificio: new THREE.Vector3(0, m(ALTO + PRETIL + 2.2), m(z0)),
    entrada: new THREE.Vector3(0, m(3.9), m(zEnt - 1.0)),
    porton: new THREE.Vector3(m(xP), m(4.0), m(z0 - 1.8)),
    // 'esquina' y no 'juegos': la zona interior del plano ya se llama así y
    // las anclas de las dos se mezclan en la escena 2.
    esquina: new THREE.Vector3(m(x1 - ANCHO_J / 2), m(ALTO_J + PRETIL + 1.2), m(z0 + 0.4)),
    estacionamiento: new THREE.Vector3(0, m(0.6), m(z0 - EST / 2)),
    azoteaEdificio: new THREE.Vector3(0, m(ALTO + PRETIL + 0.6), 0),
  };

  let corte = 0;             // 0 = cerrado, 1 = corte de maqueta
  let atenuado = false;

  /** Hunde una caja de base en y = 0 hasta `metros` de alto. */
  function cortarA(p, metros) {
    const alto = p.userData.alto || 1;
    p.scale.y = corte ? Math.min(1, metros / alto) : 1;
  }

  function aplicarCorte() {
    const abierto = corte >= 0.5;
    // Fondo y costados, SIEMPRE a altura completa: son los que hacen que se
    // reconozca que estamos dentro del local.
    cortarA(muros.fachada, CORTE.fachada);
    cortarA(cuerpoC, CORTE.central);
    // La esquina: maciza con el edificio cerrado; cortada, solo sus muretes.
    cuerpoJ.visible = !abierto;
    muretesJ.visible = abierto;
    cortarA(muretesJ, CORTE.esquina);
    cortarA(vidrioFrente, CORTE.esquina - 0.5);
    cortarA(vidrioLado, CORTE.esquina - 0.5);
    cortarA(montantes, CORTE.esquina - 0.5);
    cortarA(puerta, CORTE.entrada);
    for (const o of entrada.children) if (o.userData.alto === 3.3) cortarA(o, CORTE.entrada);
    cortarA(hoja, CORTE.porton);
    for (const p of patas) cortarA(p, CORTE.porton);
    // Lo que vive por ENCIMA de la línea de corte se va: si no, quedaría
    // flotando en el aire sobre un edificio cortado.
    banda.visible = !abierto;
    pretilJ.visible = !abierto;
    pretilC.visible = !abierto;
    dintel.visible = !abierto;
    alero.visible = !abierto;
    marquesina.visible = !abierto;
    for (const l of (hoja.userData.lamas || [])) l.visible = !abierto || l.position.y < m(CORTE.porton);
    losa.visible = !abierto;
    pretiles.visible = !abierto;
    mats.muro.opacity = atenuado ? 0.35 : 1;
    mats.muro.transparent = atenuado;
    mats.torre.opacity = atenuado ? 0.1 : 0.16;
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

    /** Las farolas, para medir su coste aparte (C6 · D). */
    farolas,

    /**
     * C7 · C1: de noche se encienden las farolas y se ve luz tras el vidrio
     * (las luminarias del local). `n` de 0 (día) a 1 (noche).
     */
    luces(n, tema) {
      if (!tema) return;
      mats.farol.color.set(tema.metal).lerp(new THREE.Color(tema.luminaria), n);
      mats.vidrio.emissive.set(tema.luminaria);
      mats.vidrio.emissiveIntensity = 0.75 * n;
    },

    aplicarTema(tema) {
      mats.poste.color.set(tema.metalOscuro);
      mats.farol.color.set(tema.luminaria);
      mats.muro.color.set(tema.edificioGris);
      mats.rojo.color.set(tema.edificioRojo);
      mats.oscuro.color.set(tema.edificioOscuro);
      mats.vidrio.color.set(tema.vidrio);
      mats.losa.color.set(tema.edificioGris);
      mats.asfalto.color.set(tema.asfalto);
      mats.acera.color.set(tema.acera);
      mats.linea.color.set(tema.fondo);
      mats.torre.color.set(tema.torre);
    },

    /**
     * `corte` 0 o 1 (corte de maqueta: lo que da a la fachada se baja a la
     * altura de un antepecho y el fondo y los costados se quedan enteros),
     * `atenuado` deja el edificio de fondo, `entorno` apaga calles,
     * estacionamiento y torres, y `torres` apaga solo las torres vecinas.
     */
    mostrar(muestra = {}) {
      corte = muestra.corte ? 1 : 0;
      atenuado = !!muestra.atenuado;
      torres.visible = muestra.torres !== false && muestra.entorno !== false;
      suelo.visible = muestra.entorno !== false;
      // Con el edificio atenuado de fondo (escena 4) no hay farolas: esa
      // escena va a 145 de 150 llamadas de dibujo.
      farolas.visible = !atenuado;
      // `calles: false` (Apertura): las calzadas las pone la ciudad.
      for (const c of calzadas) c.visible = muestra.calles !== false;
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
