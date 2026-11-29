// La ciudad alrededor del local, SOLO para la Apertura (C7 · C1). Todo es
// ILUSTRATIVO: volúmenes aproximados, guiados por la vista aérea (Google Maps,
// mar. 2023), sin nombres, sin letreros y sin logotipos.
//
// Las medidas van en METROS y RELATIVAS AL EDIFICIO, igual que
// `PLANO.exterior`: el origen es el centro del local, x hacia la Calle Benito
// Reyes Tejada y z hacia el fondo (la fachada mira a z negativo). Las calles
// arrancan donde terminan las aceras que ya dibuja el edificio, así que su
// posición se deduce de `PLANO.exterior`; aquí solo van anchos y largos.
// Ninguna de estas medidas se enseña en pantalla.

export const ENTORNO = {
  origen: 'ilustrativo',
  fuente: 'volúmenes aproximados (Google Maps, mar. 2023)',

  calles: {
    acera: 2.4,                 // la que ya dibuja el edificio, a cada lado
    carril: 3.3,
    // Av. Nicanor de Obarrio: varios carriles por sentido y separador.
    obarrio: { carrilesPorSentido: 3, separador: 2.0, aceraLejana: 3.0, largo: 200 },
    // Calle Benito Reyes Tejada: un carril por sentido.
    benito: { carrilesPorSentido: 1, aceraLejana: 3.0, largo: 130 },
    bordillo: { alto: 0.15, ancho: 0.25 },
  },

  // Volúmenes. `forma`: 'caja' o 'cilindro'. x y z del centro; ancho (x),
  // fondo (z) y alto, en metros. `tipo` decide el material: 'torre' y
  // 'oficina' llevan ventanas; 'casa' lleva techo rojizo a dos aguas.
  volumenes: [
    // Torres altas detrás del local (una cilíndrica).
    { tipo: 'torre', forma: 'caja', x: -14, z: 46, ancho: 14, fondo: 12, alto: 38 },
    { tipo: 'torre', forma: 'cilindro', x: 5, z: 54, ancho: 15, fondo: 15, alto: 54 },
    { tipo: 'torre', forma: 'caja', x: 23, z: 45, ancho: 12, fondo: 10, alto: 30 },
    { tipo: 'torre', forma: 'caja', x: -38, z: 42, ancho: 12, fondo: 12, alto: 24 },
    { tipo: 'torre', forma: 'caja', x: 54, z: 60, ancho: 14, fondo: 14, alto: 44 },
    // Oficinas al otro lado de la avenida, a los COSTADOS: justo enfrente del
    // local está la cámara de la Apertura, y ahí tapaban todo el cuadro.
    { tipo: 'oficina', forma: 'caja', x: -50, z: -68, ancho: 22, fondo: 16, alto: 18 },
    { tipo: 'oficina', forma: 'caja', x: -76, z: -64, ancho: 18, fondo: 14, alto: 26 },
    { tipo: 'oficina', forma: 'caja', x: 52, z: -68, ancho: 18, fondo: 16, alto: 24 },
    { tipo: 'oficina', forma: 'caja', x: 78, z: -64, ancho: 20, fondo: 16, alto: 16 },
    // Casas bajas con techo rojizo, al otro lado de Benito Reyes Tejada y al
    // costado izquierdo del local.
    { tipo: 'casa', forma: 'caja', x: 47, z: -22, ancho: 9, fondo: 11, alto: 3.4 },
    { tipo: 'casa', forma: 'caja', x: 60, z: -21, ancho: 9, fondo: 10, alto: 3.2 },
    { tipo: 'casa', forma: 'caja', x: 47, z: -7, ancho: 9, fondo: 11, alto: 3.6 },
    { tipo: 'casa', forma: 'caja', x: 60, z: -6, ancho: 10, fondo: 11, alto: 3.2 },
    { tipo: 'casa', forma: 'caja', x: 47, z: 8, ancho: 9, fondo: 10, alto: 3.4 },
    { tipo: 'casa', forma: 'caja', x: 60, z: 9, ancho: 9, fondo: 11, alto: 3.6 },
    { tipo: 'casa', forma: 'caja', x: 47, z: 23, ancho: 9, fondo: 11, alto: 3.2 },
    { tipo: 'casa', forma: 'caja', x: -35, z: -5, ancho: 10, fondo: 11, alto: 3.4 },
    { tipo: 'casa', forma: 'caja', x: -35, z: 10, ancho: 10, fondo: 11, alto: 3.2 },
    { tipo: 'casa', forma: 'caja', x: -48, z: 2, ancho: 9, fondo: 11, alto: 3.6 },
  ],

  // Autos genéricos: cuántos por calle y sus velocidades (m/s), ilustrativas.
  autos: { obarrio: 10, benito: 4, velocidades: [7, 9, 11, 8, 10, 12, 6.5] },

  // El ciclo de día y noche de la Apertura, en segundos.
  cicloSegundos: 40,
};
