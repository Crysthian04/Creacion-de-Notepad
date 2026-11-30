// C10 · C3: LUZ PROPIA para que de noche se sigan leyendo los colores.
//
// Con el ciclo de día y noche continuo, la escena 4 pasa la mitad del tiempo
// de noche. La enfriadora, las barras y los abetos no pueden apagarse con el
// cielo: se les añade una luz propia proporcional a su PROPIO color (no un
// gris), así que cada clase conserva su tono. Se sube con lo oscuro que esté.
//
// Se hace con `onBeforeCompile`, después de la luz emisiva del material:
//   totalEmissiveRadiance += diffuseColor.rgb * uLuzPropia
// `diffuseColor` ya lleva el color por instancia (los abetos) y el del mapa.

/** Prepara el material y devuelve el uniforme que lo controla (0 = nada). */
export function conLuzPropia(material) {
  const u = { value: 0 };
  material.onBeforeCompile = s => {
    s.uniforms.uLuzPropia = u;
    s.fragmentShader = 'uniform float uLuzPropia;\n' + s.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\n\ttotalEmissiveRadiance += diffuseColor.rgb * uLuzPropia;');
  };
  material.customProgramCacheKey = () => 'luzPropia';
  return u;
}
