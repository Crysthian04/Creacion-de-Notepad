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
  // fondo (z) y alto, en metros. `tipo` decide el material: 'torre',
  // 'oficina' y 'basamento' llevan ventanas; 'casa' lleva techo rojizo a dos
  // aguas. Orientación del modelo: +x es el OESTE (la Calle Benito Reyes
  // Tejada), -z el SUR (la Av. Nicanor de Obarrio), +z el norte, -x el este.
  // C8 · B: lectura de las vistas aéreas y de Street View, sin nombres ni
  // letreros.
  volumenes: [
    // Oeste, cruzando la Calle Benito Reyes Tejada, en la esquina con la
    // avenida: torre de oficinas alta de vidrio (unos 20 pisos) sobre un
    // basamento de estacionamientos.
    { tipo: 'basamento', forma: 'caja', x: 56, z: -12, ancho: 32, fondo: 30, alto: 12 },
    { tipo: 'vidrio', forma: 'caja', x: 56, z: -14, ancho: 22, fondo: 18, alto: 74, sobre: 12 },
    // Norte, detrás del local: una construcción baja con techo rojizo y, más
    // atrás, una torre cilíndrica alta.
    { tipo: 'casa', forma: 'caja', x: -2, z: 24, ancho: 22, fondo: 14, alto: 4.0 },
    { tipo: 'torre', forma: 'cilindro', x: 6, z: 58, ancho: 16, fondo: 16, alto: 60 },
    // Este: un edificio grande con su estacionamiento delante.
    { tipo: 'oficina', forma: 'caja', x: -52, z: 4, ancho: 28, fondo: 32, alto: 12 },
    // Sur, cruzando la avenida: construcciones bajas con techos rojizos.
    { tipo: 'casa', forma: 'caja', x: -34, z: -68, ancho: 14, fondo: 12, alto: 4.2 },
    { tipo: 'casa', forma: 'caja', x: -12, z: -70, ancho: 12, fondo: 12, alto: 3.8 },
    { tipo: 'casa', forma: 'caja', x: 24, z: -68, ancho: 14, fondo: 12, alto: 4.0 },
    { tipo: 'casa', forma: 'caja', x: 46, z: -70, ancho: 12, fondo: 12, alto: 3.6 },
    // Más lejos: torres residenciales.
    { tipo: 'torre', forma: 'caja', x: -48, z: 70, ancho: 16, fondo: 14, alto: 48 },
    { tipo: 'torre', forma: 'caja', x: 50, z: 84, ancho: 16, fondo: 16, alto: 56 },
    { tipo: 'torre', forma: 'caja', x: -80, z: 40, ancho: 14, fondo: 14, alto: 40 },
    { tipo: 'torre', forma: 'caja', x: 94, z: 30, ancho: 14, fondo: 14, alto: 44 },
  ],

  // Estacionamientos de los vecinos: asfalto con plazas pintadas.
  estacionamientos: [
    { x: -32, z: -4, ancho: 12, fondo: 34 },                 // el del edificio del este
    { x: 0, z: -66, ancho: 10, fondo: 12 },                  // al sur, entre las bajas
    { x: 35, z: -68, ancho: 8, fondo: 12 },
  ],

  // Autos genéricos: cuántos por calle y sus velocidades (m/s), ilustrativas.
  autos: { obarrio: 10, benito: 4, velocidades: [7, 9, 11, 8, 10, 12, 6.5] },

  // El ciclo de día y noche de la Apertura, en segundos.
  cicloSegundos: 40,
};
