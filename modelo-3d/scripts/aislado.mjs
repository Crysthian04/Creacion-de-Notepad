// C7 · A2: las pruebas corren sobre una COPIA del HTML, sola en una carpeta
// temporal y sin nada al lado, que es como estará en la sustentación. Y fallan
// si el navegador pide cualquier archivo que no sea el propio HTML.
//
// Antes se abría el HTML desde la carpeta del repositorio, donde existían
// ../proyecto-fdd/entrega_3d/fdd-*.js: se cargaban encima de las copias en
// línea y la prueba no veía que, fuera del repositorio, faltaban.

import { mkdtemp, copyFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const NOMBRE = 'Modelo3D_KFC_GrupoA.html';

/** Copia el HTML a una carpeta nueva y vacía. Devuelve su URL y cómo borrarla. */
export async function copiaAislada(origen) {
  const dir = await mkdtemp(join(tmpdir(), 'kfc3d-'));
  const destino = join(dir, NOMBRE);
  await copyFile(origen, destino);
  return {
    dir,
    url: pathToFileURL(destino).href,
    borrar: () => rm(dir, { recursive: true, force: true }),
  };
}

/**
 * Apunta toda petición que no sea el propio HTML (ni data: ni blob:). Las que
 * se esperan a propósito —la navegación a la presentación, que aquí no existe—
 * se dan en `permitidas` como expresiones regulares.
 */
export function vigilarPeticiones(pagina, url, ajenas, permitidas = []) {
  const propio = url.split('#')[0];
  pagina.on('request', q => {
    const u = q.url();
    if (u.startsWith('data:') || u.startsWith('blob:') || u.startsWith('about:')) return;
    if (u.split('#')[0] === propio) return;
    if (permitidas.some(re => re.test(u))) return;
    ajenas.push(u);
  });
}
