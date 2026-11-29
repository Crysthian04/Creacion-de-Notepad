// Mobiliario, luminarias y equipos de cocina del local. TODO ES GENÉRICO E
// ILUSTRATIVO: sin marcas, sin letras, sin logotipos y de poco detalle. No se
// copia nada de las fotos. El sello «Ilustrativo · mobiliario genérico» va en
// la franja de cada paso en que se ve el interior.
//
// Reglas de C6 · D:
//   - Medidas reales aproximadas (mesa a 0,75 m, mostrador a 1,0 m, freidora a
//     0,9 m), pasadas a unidades con `mv()` (la escala de las alturas y de los
//     equipos). Las POSICIONES salen de las zonas de `plano.js` con `mp()`: no
//     hay ninguna coordenada escrita a mano. Lo que se escribe son márgenes y
//     separaciones en metros, relativos a cada zona.
//   - La campana va donde está EXT-01 en la azotea (tabla 3.1): su extractor.
//   - En las cámaras solo está la puerta (ya la dibuja la escena 2). Las
//     cortinas de tiras NO se dibujan: son una recomendación (sección 13.4,
//     M12), no algo que exista.
//   - Instancias y materiales compartidos: cada material es UNA llamada de
//     dibujo, se pongan las piezas que se pongan. Sin sombras propias.
//   - Ninguna medida sale en pantalla. La vista 2D no lo dibuja.

import * as THREE from 'three';
import { PLANO, escalaInterior } from '../datos/plano.js';

const U = PLANO.meta.unidadesPorMetro;
const K = escalaInterior();
const mp = v => v * U * K;     // reparto en planta (se estira con el local)
const mv = v => v * U;         // tamaños reales y alturas (no se estiran)

/** Una caja de 1 x 1 x 1 con la base en y = 0: cada pieza es una instancia. */
const CAJA = new THREE.BoxGeometry(1, 1, 1);
CAJA.translate(0, 0.5, 0);

export function crearMobiliario() {
  const raiz = new THREE.Group();
  raiz.name = 'mobiliario';

  const zona = id => PLANO.zonas.find(z => z.id === id);
  const L = PLANO.local;

  // --- lo que se va a dibujar, por material ------------------------------
  // Cada pieza: centro en planta (x, z en metros del plano), base y tamaño en
  // metros reales, y un desplazamiento opcional también en metros reales.
  const piezas = {
    madera: [], asiento: [], metalOscuro: [], acero: [], mostrador: [],
    pantalla: [], juegos: [], luz: [], emergencia: [],
  };
  const poner = (mat, x, z, { dx = 0, dz = 0, y = 0, an, al, fo, color }) =>
    piezas[mat].push({ x, z, dx, dz, y, an, al, fo, color });

  // --- comedor: mesas de 2 y de 4, en cuadrícula -------------------------
  // Se deja libre el metro de la fachada y el pasillo del mostrador.
  const com = zona('comedor');
  const colsCom = 5, filasCom = 3;
  for (let i = 0; i < colsCom; i++) {
    for (let j = 0; j < filasCom; j++) {
      const x = com.x + 1.3 + i * (com.ancho - 2.6) / (colsCom - 1);
      const z = com.z + 1.5 + j * (com.fondo - 3.6) / (filasCom - 1);
      const cuatro = (i + j) % 2 === 0;
      const an = cuatro ? 1.2 : 0.7, fo = cuatro ? 0.75 : 0.7;
      // Tablero a 0,75 m y su pie.
      poner('madera', x, z, { y: 0.71, an, al: 0.04, fo });
      poner('metalOscuro', x, z, { y: 0, an: 0.08, al: 0.71, fo: 0.08 });
      poner('metalOscuro', x, z, { y: 0, an: 0.45, al: 0.03, fo: 0.45 });
      // Sillas: asiento a 0,45 m y respaldo, a los dos lados largos.
      const porLado = cuatro ? [-0.3, 0.3] : [0];
      for (const lado of [-1, 1]) {
        for (const d of porLado) {
          const dz = lado * (fo / 2 + 0.3);
          poner('asiento', x, z, { dx: d, dz, y: 0.42, an: 0.42, al: 0.05, fo: 0.42 });
          poner('asiento', x, z, { dx: d, dz: dz + lado * 0.19, y: 0.47, an: 0.42, al: 0.42, fo: 0.05 });
          poner('metalOscuro', x, z, { dx: d, dz, y: 0, an: 0.05, al: 0.42, fo: 0.05 });
        }
      }
    }
  }

  // --- área de juegos: bloques y un tubo, en colores apagados -----------
  const jue = zona('juegos');
  const jx = jue.x + jue.ancho / 2, jz = jue.z + jue.fondo / 2;
  poner('juegos', jx, jz, { y: 0, an: 3.2, al: 0.4, fo: 2.0, color: 0 });          // base
  poner('juegos', jx, jz, { dx: -1.2, y: 0.4, an: 1.0, al: 1.4, fo: 1.0, color: 1 }); // torre
  poner('juegos', jx, jz, { dx: 1.2, y: 0.4, an: 1.0, al: 1.0, fo: 1.0, color: 2 });  // torre baja
  poner('juegos', jx, jz, { dx: 1.2, dz: -0.9, y: 0, an: 0.8, al: 0.5, fo: 0.8, color: 1 });
  poner('juegos', jx, jz, { dx: -2.3, dz: 0.6, y: 0, an: 0.7, al: 0.7, fo: 0.7, color: 2 });
  // El tubo une las dos torres por arriba.
  const tubo = { x: jx, z: jz, y: 1.55, largo: 1.6, r: 0.32 };

  // --- mostrador: barra, cajas registradoras y paneles de menú en blanco --
  const mos = zona('mostrador');
  const mx = mos.x + mos.ancho / 2, mz = mos.z + mos.fondo * 0.4;
  const largoBarra = mos.ancho * K * 0.6;          // en metros reales
  poner('mostrador', mx, mz, { y: 0, an: largoBarra, al: 1.0, fo: 0.6 });
  poner('madera', mx, mz, { y: 1.0, an: largoBarra + 0.1, al: 0.04, fo: 0.7 });
  for (const d of [-1, 0, 1]) {
    poner('metalOscuro', mx, mz, { dx: d * largoBarra / 3.2, y: 1.04, an: 0.35, al: 0.25, fo: 0.35 });
  }
  // Paneles de menú: en blanco, sin nada escrito, colgados al fondo del
  // mostrador y mirando al comedor.
  const pz = mos.z + mos.fondo - 0.15;
  for (const d of [-1, 0, 1]) {
    poner('pantalla', mx, pz, { dx: d * 1.5, y: 2.0, an: 1.2, al: 0.7, fo: 0.05 });
  }

  // --- cocina ------------------------------------------------------------
  const coc = zona('cocina');
  // La campana va debajo de EXT-01 (su extractor, tabla 3.1), y la línea de
  // freidoras y plancha, debajo de la campana.
  const ext = PLANO.equipos.find(e => e.cod === 'EXT-01');
  const hx = ext.x + ext.ancho / 2, hz = ext.z + ext.fondo / 2;
  for (const d of [-0.55, 0, 0.55]) {
    poner('acero', hx, hz, { dx: d - 0.4, y: 0, an: 0.5, al: 0.9, fo: 0.8 });      // freidoras
  }
  poner('acero', hx, hz, { dx: 0.95, y: 0, an: 0.9, al: 0.85, fo: 0.8 });          // plancha
  poner('metalOscuro', hx, hz, { dx: 0.95, y: 0.85, an: 0.86, al: 0.04, fo: 0.76 }); // su placa
  poner('acero', hx, hz, { dx: 0.15, y: 2.0, an: 2.6, al: 0.5, fo: 1.1 });          // campana
  poner('acero', hx, hz, { dx: 0.15, y: 2.5, an: 0.4, al: 0.7, fo: 0.4 });          // ducto
  // Mesa de acero en el centro, fregadero y estanterías contra el fondo.
  poner('acero', coc.x + coc.ancho * 0.45, coc.z + coc.fondo / 2, { y: 0, an: 1.8, al: 0.9, fo: 0.7 });
  const fondoCoc = coc.z + coc.fondo - 0.4;
  poner('acero', coc.x + coc.ancho * 0.62, fondoCoc, { y: 0, an: 1.0, al: 0.9, fo: 0.6 });
  poner('metalOscuro', coc.x + coc.ancho * 0.62, fondoCoc, { y: 0.9, an: 0.6, al: 0.02, fo: 0.4 });
  for (const f of [0.78, 0.9]) {
    estanteria(coc.x + coc.ancho * f, fondoCoc);
  }

  // --- pasillo de servicio: estanterías donde no hay cámara --------------
  const ser = zona('servicio');
  // Al fondo del pasillo, detrás de las cámaras.
  estanteria(ser.x + ser.ancho * 0.3, ser.z + ser.fondo - 0.35);
  estanteria(ser.x + ser.ancho * 0.55, ser.z + ser.fondo - 0.35);
  // Contra el muro de la calle, delante de la cámara de pollo.
  estanteria(ser.x + ser.ancho - 0.35, ser.z + 1.2, true);

  /** Una estantería: dos laterales y cuatro baldas. */
  function estanteria(x, z, girada = false) {
    const an = 1.2, fo = 0.45, al = 1.8;
    const [a, f] = girada ? [fo, an] : [an, fo];
    for (const s of [-1, 1]) {
      poner('acero', x, z, girada
        ? { dz: s * (an / 2 - 0.02), y: 0, an: fo, al, fo: 0.04 }
        : { dx: s * (an / 2 - 0.02), y: 0, an: 0.04, al, fo });
    }
    for (const h of [0.15, 0.7, 1.25, 1.78]) {
      poner('acero', x, z, { y: h, an: a, al: 0.03, fo: f });
    }
  }

  // --- luminarias: paneles en cuadrícula en el techo ---------------------
  // Paneles que brillan por sí mismos. Ninguno lleva luz propia ni sombra: la
  // escena tiene sus dos luces de siempre.
  const techo = L.altoMuro - 0.1;
  for (const z of [com, mos, coc]) {
    const nx = Math.max(1, Math.round(z.ancho / 3.2));
    const nz = Math.max(1, Math.round(z.fondo / 3.2));
    for (let i = 0; i < nx; i++) {
      for (let j = 0; j < nz; j++) {
        poner('luz', z.x + (i + 0.5) * z.ancho / nx, z.z + (j + 0.5) * z.fondo / nz,
              { y: techo, an: 0.6, al: 0.03, fo: 0.6 });
      }
    }
  }
  // La luz de emergencia del pasillo: la única encendida de noche. Ilustrativa.
  poner('emergencia', ser.x + 0.15, ser.z + ser.fondo - 2.0, { y: 2.3, an: 0.1, al: 0.15, fo: 0.4 });

  // --- materiales compartidos y una InstancedMesh por material -----------
  const mats = {
    madera: new THREE.MeshStandardMaterial({ roughness: 0.8, metalness: 0 }),
    asiento: new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0 }),
    metalOscuro: new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0.4 }),
    acero: new THREE.MeshStandardMaterial({ roughness: 0.35, metalness: 0.55 }),
    mostrador: new THREE.MeshStandardMaterial({ roughness: 0.7, metalness: 0.05 }),
    pantalla: new THREE.MeshBasicMaterial(),
    juegos: new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0 }),
    luz: new THREE.MeshBasicMaterial(),
    emergencia: new THREE.MeshBasicMaterial(),
  };
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  const pos = new THREE.Vector3(), esc = new THREE.Vector3();
  const mallas = {};
  for (const [clave, lista] of Object.entries(piezas)) {
    if (!lista.length) continue;
    const im = new THREE.InstancedMesh(CAJA, mats[clave], lista.length);
    lista.forEach((p, i) => {
      pos.set(mp(p.x) + mv(p.dx), mv(p.y), mp(p.z) + mv(p.dz));
      esc.set(mv(p.an), mv(p.al), mv(p.fo));
      m4.compose(pos, q, esc);
      im.setMatrixAt(i, m4);
    });
    im.castShadow = false;
    im.receiveShadow = clave !== 'luz' && clave !== 'emergencia' && clave !== 'pantalla';
    raiz.add(im);
    mallas[clave] = im;
  }
  // El tubo del área de juegos: un cilindro tumbado.
  const geoTubo = new THREE.CylinderGeometry(1, 1, 1, 16, 1, true);
  geoTubo.rotateZ(Math.PI / 2);
  const malTubo = new THREE.Mesh(geoTubo, new THREE.MeshStandardMaterial({
    roughness: 0.8, metalness: 0, side: THREE.DoubleSide }));
  malTubo.position.set(mp(tubo.x), mv(tubo.y), mp(tubo.z));
  malTubo.scale.set(mv(tubo.largo), mv(tubo.r), mv(tubo.r));
  raiz.add(malTubo);

  let noche = false;
  let temaActual = null;
  function pintarLuces() {
    if (!temaActual) return;
    // De noche, apagadas: del color del techo apagado. La de emergencia, tenue.
    mats.luz.color.set(noche ? temaActual.luminariaApagada : temaActual.luminaria);
    mats.pantalla.color.set(noche ? temaActual.luminariaApagada : temaActual.pantallaMenu);
    mats.emergencia.color.set(noche ? temaActual.emergencia : temaActual.metal);
  }

  return {
    raiz,
    /** Cuántas piezas hay de cada cosa (para MEDICIONES). */
    cuenta() {
      return Object.fromEntries(Object.entries(piezas).map(([k, v]) => [k, v.length]));
    },
    aplicarTema(tema) {
      temaActual = tema;
      mats.madera.color.set(tema.madera);
      mats.asiento.color.set(tema.metalOscuro);
      mats.metalOscuro.color.set(tema.metalOscuro);
      mats.acero.color.set(tema.metal);
      mats.mostrador.color.set(tema.edificioGris);
      mats.juegos.color.setRGB(1, 1, 1);   // neutro: el color va por instancia
      malTubo.material.color.set(tema.juegos[1]);
      // Los bloques llevan su color por instancia, de la paleta apagada.
      const im = mallas.juegos;
      const c = new THREE.Color();
      piezas.juegos.forEach((p, i) => im.setColorAt(i, c.set(tema.juegos[p.color ?? 0])));
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
      pintarLuces();
    },
    /** De noche: luminarias y paneles apagados, solo la de emergencia. */
    ponerNoche(si) {
      raiz.visible = true;     // por si una medición lo escondió
      noche = !!si;
      pintarLuces();
    },
  };
}
