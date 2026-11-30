// La ciudad de la Apertura (C7 · C1): calles, edificios genéricos y autos.
// Todo ilustrativo y de poco detalle; los datos van en `datos/entorno.js`.
//
// COSTE. Una llamada de dibujo por material, con instancias y geometrías
// fusionadas: asfalto, marcas viales, aceras y bordillos, edificios con
// ventanas (cajas), la torre cilíndrica, casas, techos y autos. Nueve.
//
// LAS VENTANAS no son geometría: el material de torres y oficinas las pinta
// en el sombreado a partir de la posición en el mundo (una rejilla de plantas
// de 3,4 m y módulos de 2,8 m). De día son vidrio; de noche se encienden unas
// cuantas, elegidas con un hash fijo de la celda (sin azar: el mismo dibujo
// en cada pasada).

import * as THREE from 'three';
import { PLANO } from '../datos/plano.js';
import { ENTORNO } from '../datos/entorno.js';
import { fusionar, cajaEn } from '../app/fusionar.js';

const U = PLANO.meta.unidadesPorMetro;
const m = v => v * U;

export function crearCiudad() {
  const raiz = new THREE.Group();
  raiz.name = 'ciudad';
  const E = PLANO.exterior, C = ENTORNO.calles;

  // --- dónde empiezan las calles: donde acaban las aceras del edificio ---
  const zOb0 = -(E.fondo.m / 2 + E.estacionamiento.m + C.acera);      // orilla cercana
  const anchoSentidoOb = C.obarrio.carrilesPorSentido * C.carril;
  const anchoOb = 2 * anchoSentidoOb + C.obarrio.separador;
  const zOb1 = zOb0 - anchoOb;                                          // orilla lejana
  const xBe0 = E.largo.m / 2 + E.retiroCalle.m + C.acera;
  const anchoBe = 2 * C.benito.carrilesPorSentido * C.carril;
  const xBe1 = xBe0 + anchoBe;
  const zBeFin = zOb0 + C.benito.largo;

  const mats = {
    asfalto: new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 }),
    marca: new THREE.MeshBasicMaterial(),
    acera: new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 }),
    edificio: new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0.05 }),
    casa: new THREE.MeshStandardMaterial({ roughness: 0.95, metalness: 0 }),
    techo: new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0 }),
    auto: new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0.3 }),
  };

  // --- asfalto: las dos calzadas, una geometría ---------------------------
  const L = C.obarrio.largo;
  const asfalto = new THREE.Mesh(fusionar([
    cajaEn(m(L), m(0.1), m(anchoOb), 0, m(-0.05), m((zOb0 + zOb1) / 2)),
    cajaEn(m(anchoBe), m(0.1), m(zBeFin - zOb0), m((xBe0 + xBe1) / 2), m(-0.05),
           m((zOb0 + zBeFin) / 2)),
    // C8 · B: los estacionamientos de los vecinos.
    ...(ENTORNO.estacionamientos || []).map(s =>
      cajaEn(m(s.ancho), m(0.08), m(s.fondo), m(s.x), m(-0.03), m(s.z))),
  ]), mats.asfalto);
  asfalto.receiveShadow = true;
  raiz.add(asfalto);

  // --- aceras lejanas, separador y bordillos: una geometría -------------
  const bor = C.bordillo;
  const aceras = new THREE.Mesh(fusionar([
    cajaEn(m(L), m(bor.alto), m(C.obarrio.aceraLejana), 0, m(bor.alto / 2),
           m(zOb1 - C.obarrio.aceraLejana / 2)),
    cajaEn(m(C.benito.aceraLejana), m(bor.alto), m(zBeFin - zOb0), m(xBe1 + C.benito.aceraLejana / 2),
           m(bor.alto / 2), m((zOb0 + zBeFin) / 2)),
    // Separador central de la avenida, cortado donde la cruza el paso de peatones.
    cajaEn(m(L), m(bor.alto), m(C.obarrio.separador), 0, m(bor.alto / 2),
           m(zOb0 - anchoSentidoOb - C.obarrio.separador / 2)),
    // Bordillos en la orilla cercana de cada calle (las aceras del edificio).
    cajaEn(m(L), m(bor.alto), m(bor.ancho), 0, m(bor.alto / 2), m(zOb0 + bor.ancho / 2)),
    cajaEn(m(bor.ancho), m(bor.alto), m(zBeFin - zOb0), m(xBe0 - bor.ancho / 2), m(bor.alto / 2),
           m((zOb0 + zBeFin) / 2)),
  ]), mats.acera);
  aceras.receiveShadow = true;
  raiz.add(aceras);

  // --- marcas viales: discontinuas entre carriles y pasos peatonales ------
  const marcas = [];
  const RAYA = 3, HUECO = 6;
  for (let s = 0; s < 2; s++) {
    const zSentido = s === 0 ? zOb0 : zOb0 - anchoSentidoOb - C.obarrio.separador;
    for (let k = 1; k < C.obarrio.carrilesPorSentido; k++) {
      const z = zSentido - k * C.carril;
      for (let x = -L / 2; x < L / 2; x += RAYA + HUECO) {
        if (x > xBe0 - 4 && x < xBe1 + 4) continue;       // no dentro del cruce
        marcas.push([x + RAYA / 2, z, RAYA, 0.15]);
      }
    }
  }
  for (let z = zOb0 + 6; z < zBeFin; z += RAYA + HUECO) {
    marcas.push([(xBe0 + xBe1) / 2, z, 0.15, RAYA]);        // eje de Benito Reyes Tejada
  }
  // Pasos de peatones: franjas paralelas al tráfico, una al lado de otra.
  const cebra = (x0, z0, largoFranja, ancho, alLargoDeX) => {
    for (let d = 0.5; d < ancho; d += 1.0) {
      if (alLargoDeX) marcas.push([x0, z0 - d, largoFranja, 0.5]);
      else marcas.push([x0 + d, z0, 0.5, largoFranja]);
    }
  };
  cebra(xBe0 - 4, zOb0, 3.0, anchoOb, true);                    // cruza Obarrio, junto al cruce
  cebra(-E.largo.m / 2 - 6, zOb0, 3.0, anchoOb, true);          // otro, a la izquierda del local
  cebra(xBe0, zOb0 + 4, 3.0, anchoBe, false);                   // cruza Benito Reyes Tejada
  // Plazas de los estacionamientos de los vecinos: una raya cada 2,6 m.
  for (const s of ENTORNO.estacionamientos || []) {
    const largoRaya = Math.min(4.8, s.ancho * 0.4);
    for (let z = s.z - s.fondo / 2 + 1.3; z < s.z + s.fondo / 2; z += 2.6) {
      marcas.push([s.x - s.ancho / 2 + largoRaya / 2 + 0.3, z, largoRaya, 0.12]);
      if (s.ancho > 10) marcas.push([s.x + s.ancho / 2 - largoRaya / 2 - 0.3, z, largoRaya, 0.12]);
    }
  }
  const geoMarca = new THREE.BoxGeometry(1, 1, 1);
  const marcasIM = new THREE.InstancedMesh(geoMarca, mats.marca, marcas.length);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  const v = new THREE.Vector3(), e = new THREE.Vector3();
  marcas.forEach(([x, z, lx, lz], i) => {
    m4.compose(v.set(m(x), m(0.012), m(z)), q, e.set(m(lx), m(0.02), m(lz)));
    marcasIM.setMatrixAt(i, m4);
  });
  raiz.add(marcasIM);

  // --- edificios ----------------------------------------------------------
  const conVentanas = ENTORNO.volumenes.filter(b => b.tipo !== 'casa' && b.forma === 'caja');
  const cilindros = ENTORNO.volumenes.filter(b => b.forma === 'cilindro');
  const casas = ENTORNO.volumenes.filter(b => b.tipo === 'casa');
  const uNoche = { value: 0 };
  ventanas(mats.edificio, uNoche);

  const geoCaja = new THREE.BoxGeometry(1, 1, 1);
  geoCaja.translate(0, 0.5, 0);
  const cajas = new THREE.InstancedMesh(geoCaja, mats.edificio, conVentanas.length);
  conVentanas.forEach((b, i) => {
    // `sobre`: la torre se apoya en su basamento.
    m4.compose(v.set(m(b.x), m(b.sobre || 0), m(b.z)), q, e.set(m(b.ancho), m(b.alto), m(b.fondo)));
    cajas.setMatrixAt(i, m4);
  });
  raiz.add(cajas);
  const geoCil = new THREE.CylinderGeometry(0.5, 0.5, 1, 32);
  geoCil.translate(0, 0.5, 0);
  const torresCil = cilindros.map(b => {
    const t = new THREE.Mesh(geoCil, mats.edificio);
    t.position.set(m(b.x), 0, m(b.z));
    t.scale.set(m(b.ancho), m(b.alto), m(b.fondo));
    raiz.add(t);
    return t;
  });

  // Casas: cuerpo y techo a dos aguas (un prisma triangular).
  const cuerpos = new THREE.InstancedMesh(geoCaja, mats.casa, casas.length);
  const prisma = new THREE.BufferGeometry();
  {
    // Sección triangular de 1 de base y 1 de alto, a lo largo de z (de -0,5 a 0,5).
    const p = [-0.5, 0, -0.5, 0.5, 0, -0.5, 0, 1, -0.5, -0.5, 0, 0.5, 0.5, 0, 0.5, 0, 1, 0.5];
    const idx = [0, 2, 1, 3, 4, 5, 0, 3, 5, 0, 5, 2, 1, 2, 5, 1, 5, 4, 0, 1, 4, 0, 4, 3];
    prisma.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    prisma.setIndex(idx);
    prisma.computeVertexNormals();
  }
  const techos = new THREE.InstancedMesh(prisma.toNonIndexed(), mats.techo, casas.length);
  techos.geometry.computeVertexNormals();
  casas.forEach((b, i) => {
    m4.compose(v.set(m(b.x), 0, m(b.z)), q, e.set(m(b.ancho), m(b.alto), m(b.fondo)));
    cuerpos.setMatrixAt(i, m4);
    m4.compose(v.set(m(b.x), m(b.alto), m(b.z)), q, e.set(m(b.ancho + 0.6), m(1.6), m(b.fondo + 0.6)));
    techos.setMatrixAt(i, m4);
  });
  raiz.add(cuerpos, techos);

  // --- autos: carrocería y cabina fusionadas, color por instancia --------
  const geoAuto = fusionar([
    cajaEn(m(4.2), m(0.9), m(1.8), 0, m(0.75), 0),
    cajaEn(m(2.2), m(0.65), m(1.6), m(-0.2), m(1.5), 0),
    cajaEn(m(3.6), m(0.35), m(1.85), 0, m(0.25), 0),              // bajos y ruedas, a bulto
  ]);
  const A = ENTORNO.autos;
  const nAutos = A.obarrio + A.benito;
  const autos = new THREE.InstancedMesh(geoAuto, mats.auto, nAutos);
  raiz.add(autos);
  // Cada auto: calle, carril (centro), sentido, velocidad y desfase. Todo fijo.
  const recorridos = [];
  for (let i = 0; i < A.obarrio; i++) {
    const sentido = i % 2 === 0 ? 1 : -1;                       // +x por el carril cercano
    // C9 · B2: en el sentido de la acera del local, por los carriles 2 y 3:
    // el primero queda libre para el nombre pintado de la avenida.
    const carril = Math.floor(i / 2) % 2 + (sentido > 0 ? 1 : 0);
    const zSent = sentido > 0 ? zOb0 : zOb0 - anchoSentidoOb - C.obarrio.separador;
    const z = zSent - (carril + 0.5) * C.carril;
    recorridos.push({ eje: 'x', fijo: z, desde: -L / 2, hasta: L / 2, sentido,
                      vel: A.velocidades[i % A.velocidades.length], fase: (i * 0.137) % 1 });
  }
  for (let i = 0; i < A.benito; i++) {
    const sentido = i % 2 === 0 ? 1 : -1;
    const x = sentido > 0 ? xBe0 + C.carril / 2 : xBe1 - C.carril / 2;
    recorridos.push({ eje: 'z', fijo: x, desde: zOb0 + 1, hasta: zBeFin, sentido,
                      vel: A.velocidades[(i + 3) % A.velocidades.length], fase: (i * 0.29 + 0.1) % 1 });
  }
  const qx = new THREE.Quaternion(), qz = new THREE.Quaternion()
    .setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2);
  const qxR = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI);
  const qzR = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -Math.PI / 2);
  function ponerAutos(seg) {
    recorridos.forEach((r, i) => {
      const largo = r.hasta - r.desde;
      let u = (r.fase + (seg * r.vel) / largo) % 1;
      if (r.sentido < 0) u = 1 - u;
      const pos = r.desde + u * largo;
      // Aparecen y se van encogiendo en los dos extremos: sin saltos a la vista.
      const borde = Math.min(pos - r.desde, r.hasta - pos);
      const k = Math.max(0, Math.min(1, borde / 6));
      const rot = r.eje === 'x' ? (r.sentido > 0 ? qx : qxR) : (r.sentido > 0 ? qzR : qz);
      v.set(r.eje === 'x' ? m(pos) : m(r.fijo), 0, r.eje === 'x' ? m(r.fijo) : m(pos));
      m4.compose(v, rot, e.set(k, k, k));
      autos.setMatrixAt(i, m4);
    });
    autos.instanceMatrix.needsUpdate = true;
  }
  ponerAutos(0);

  // Las anclas de los nombres de las calles (rótulos ilustrativos).
  // C8 · E: los nombres de las calles, PINTADOS SOBRE EL ASFALTO como en un
  // mapa (en lugar de tarjetas flotantes). Su origen ya lo dice el sello del
  // entorno. Cada nombre es un plano con su textura: dos llamadas.
  const matNombre = [];
  function nombreEnCalle(texto, x, z, largo, ancho, aLoLargoDeZ, giro = 0, sobre = 0) {
    const c = document.createElement('canvas');
    c.width = 2048; c.height = 192;
    const tx = new THREE.CanvasTexture(c);
    tx.colorSpace = THREE.SRGBColorSpace;
    tx.anisotropy = 4;
    const mat = new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false });
    const malla = new THREE.Mesh(new THREE.PlaneGeometry(m(largo), m(ancho)), mat);
    malla.rotation.x = -Math.PI / 2;
    malla.rotation.z = (aLoLargoDeZ ? Math.PI / 2 : 0) + giro;
    malla.position.set(m(x), m(sobre + 0.03), m(z));
    malla.renderOrder = 1;
    raiz.add(malla);
    matNombre.push({ c, tx, texto });
  }
  // La avenida: a lo largo de x, en los carriles cercanos, delante del local.
  // Se lee desde la cámara de la Apertura (que mira hacia +z): girado media
  // vuelta para que no salga al revés.
  // En el primer carril, que no lleva tráfico (C9 · B2): más abajo, el rótulo
  // fijo del sello lo tapaba.
  nombreEnCalle('AV. NICANOR DE OBARRIO', 0, zOb0 - 1.5, 30, 2.4, false, Math.PI);
  // La calle: a lo largo de z, al costado del local. Tiene un carril por
  // sentido y los dos llevan autos, así que el nombre va en su acera lejana
  // (3 m), que ningún auto pisa (C9 · B2), a la altura del bordillo.
  nombreEnCalle('CALLE BENITO REYES TEJADA', xBe1 + C.benito.aceraLejana / 2, zOb0 + 44, 30, 2.4, true,
                Math.PI, C.bordillo.alto);
  function pintarNombres(t) {
    for (const n of matNombre) {
      const g = n.c.getContext('2d');
      g.clearRect(0, 0, n.c.width, n.c.height);
      g.fillStyle = t.esOscuro ? 'rgba(220,220,210,0.85)' : 'rgba(250,248,240,0.92)';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      let cuerpo = 150;
      g.font = `800 ${cuerpo}px Manrope, sans-serif`;
      while (g.measureText(n.texto).width > n.c.width - 40 && cuerpo > 40) {
        cuerpo -= 4; g.font = `800 ${cuerpo}px Manrope, sans-serif`;
      }
      g.fillText(n.texto, n.c.width / 2, n.c.height / 2 + 6);
      n.tx.needsUpdate = true;
    }
  }
  const anclas = {};

  let tema = null;
  return {
    raiz, anclas,
    /** `seg`: segundos del reloj de la Apertura (los autos se mueven con él). */
    mover(seg) { ponerAutos(seg); },
    /** 0 = día, 1 = noche: ventanas encendidas. */
    noche(n) { uNoche.value = n; },
    aplicarTema(t) {
      tema = t;
      mats.asfalto.color.set(t.asfalto);
      mats.marca.color.set(t.esOscuro ? '#C9C5BC' : '#F4F2EC');
      pintarNombres(t);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => pintarNombres(t));
      mats.acera.color.set(t.acera);
      mats.edificio.color.set('#ffffff');
      mats.casa.color.set(t.aislante);
      mats.techo.color.set(t.edificioRojo);
      mats.auto.color.set('#ffffff');
      // Colores apagados y genéricos para los edificios y los autos.
      const c = new THREE.Color();
      const COLOR = { torre: t.torre, vidrio: t.vidrio, basamento: t.edificioOscuro,
                      oficina: t.edificioGris };
      conVentanas.forEach((b, i) => cajas.setColorAt(i, c.set(COLOR[b.tipo] || t.edificioGris)));
      cajas.instanceColor.needsUpdate = true;
      for (const tc of torresCil) tc.material = mats.edificio;
      const AUTOS = [t.metal, t.metalOscuro, t.aislante, t.baja, t.edificioGris, t.textoTenue];
      for (let i = 0; i < nAutos; i++) autos.setColorAt(i, c.set(AUTOS[i % AUTOS.length]));
      autos.instanceColor.needsUpdate = true;
    },
  };
}

/**
 * Ventanas pintadas en el sombreado: rejilla de plantas de 3,4 m y módulos de
 * 2,8 m sobre las caras verticales, a partir de la posición en el mundo. De
 * día, vidrio azulado; de noche, una de cada tres o así se enciende.
 */
function ventanas(mat, uNoche) {
  mat.onBeforeCompile = sh => {
    sh.uniforms.uNoche = uNoche;
    sh.uniforms.uU = { value: U };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vMundoV;\nvarying vec3 vNormalV;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec4 mundoV = vec4(transformed, 1.0);
        vec3 nV = objectNormal;
        #ifdef USE_INSTANCING
          mundoV = instanceMatrix * mundoV;
          nV = mat3(instanceMatrix) * nV;
        #endif
        vMundoV = (modelMatrix * mundoV).xyz;
        vNormalV = normalize(mat3(modelMatrix) * nV);`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vMundoV;\nvarying vec3 vNormalV;\nuniform float uNoche;\nuniform float uU;\nfloat ventanaV; float encendidaV;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        {
          vec3 n = normalize(vNormalV);
          float pared = step(abs(n.y), 0.5);
          float h = abs(n.x) > abs(n.z) ? vMundoV.z : vMundoV.x;
          vec2 p = vec2(h / (2.8 * uU), vMundoV.y / (3.4 * uU));
          vec2 c = floor(p), f = fract(p);
          ventanaV = pared * step(1.0, c.y) * step(0.16, f.x) * step(f.x, 0.84)
                   * step(0.28, f.y) * step(f.y, 0.82);
          encendidaV = step(0.64, fract(sin(dot(c, vec2(12.9898, 78.233))) * 43758.5453));
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.32, 0.40, 0.46), ventanaV * 0.65);
        }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += vec3(1.0, 0.82, 0.55) * ventanaV * encendidaV * uNoche * 0.9;`);
  };
}
