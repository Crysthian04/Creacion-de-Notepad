// El archivo se diseña a 1920 x 1080 y se escala UNIFORME a la ventana, como
// una diapositiva. Así el tamaño de letra es predecible: lo que mide 36 px en el
// diseño mide 24 px en una captura a 1280 x 720, que es el proyector del salón.

export const DISENO = { ancho: 1920, alto: 1080 };

/** Lo que debe medir, en el diseño, un texto que no baje de 24 px a 1280x720. */
export const MINIMO_LEGIBLE = Math.ceil(24 * DISENO.ancho / 1280);  // 36 px

export function montarEscalado(escenario) {
  function ajustar() {
    const k = Math.min(window.innerWidth / DISENO.ancho,
                       window.innerHeight / DISENO.alto);
    escenario.style.transform = `translate(-50%, -50%) scale(${k})`;
    escenario.dataset.escala = String(k);
    return k;
  }
  ajustar();
  window.addEventListener('resize', ajustar);
  return { ajustar, escala: () => Number(escenario.dataset.escala || 1) };
}
