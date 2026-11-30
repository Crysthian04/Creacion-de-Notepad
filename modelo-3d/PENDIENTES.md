# Pendientes — modelo 3D

Estado al cierre de la compuerta **C2**.

## 1. Lo que hay que medir en la laptop de la sustentación

La auditoría de C1 midió **60 fps en la escena 1** con Chrome en pantalla
completa. Esa es la referencia, y la escena 4 debería ir igual o mejor:

| escena | llamadas de dibujo | triángulos |
|---|---|---|
| 1 | 96 | 18 536 |
| **4** | **90** | **14 500** |

La escena 4 cuesta **menos** que la 1. Aun así hay que comprobarlo ahí, porque
este contenedor rasteriza por CPU y sus fps no valen de referencia. Con la
tecla **D** sale el contador en la franja; en la consola,
`__modelo.perf.info()` da llamadas, triángulos y geometrías.

Si algún día fuera justo: **A** apaga las animaciones y con ellas el
redibujado, y **V** pasa a la vista 2D, que no usa la tarjeta gráfica.

## 2. Decisiones de la escena 4 que la auditoría puede querer cambiar

1. **Los 13 sensores no llevan etiqueta de texto.** El prompt pedía «etiquetas
   pequeñas en gris», pero trece textos a 36 px del diseño (24 px en el
   proyector) no caben sobre una máquina de 714 px de ancho, y la regla del
   tamaño mínimo es absoluta. Están como punto gris, **ámbar y más grandes**
   cuando se encienden, y el nombre de los sensores de cada residuo sale en su
   título emergente. **Alternativa para C4**: rotular los encendidos, hasta un
   máximo de cuatro, con el mismo sistema de rótulos de la escena 1.
2. **La tarjeta de residuos muestra tres**, los que más se salen; el encabezado
   dice cuántos hay en total. A 36 px no caben más.
3. **Las tarjetas van al lado del 3D, no encima.** En la escena 4 la zona se
   parte en 714 px de 3D y 560 px de tarjetas.

## 3. El plano sigue provisional

`PLANO.meta.estado` está en `'provisional'`. La franja dice «Disposición
provisional, no a escala» **solo en las escenas que dibujan el local** (la 2 y
la 3): en la 1 y en la 4 ya no aparece, porque ninguna de las dos dibuja el
local.

Cuando llegue el plano del supervisor de mantenimiento, **solo se cambia
`src/datos/plano.js`**. Siguen abiertos dos avisos del validador, que son del
informe y no del código:

- **EV-01**: cámara no confirmada (vegetales o pollo).
- **EV-03**: cámara no confirmada (vegetales o pollo).

## 4. Lo que falta por construir

| compuerta | contenido | lo que hace falta |
|---|---|---|
| **C4** | hecho: escena 5, `GUION_OPERACION.md` y versión final | — |
| pendiente | el **plano real** | el plano del supervisor de mantenimiento (declarado), medidas aprox. |
| pendiente | los **tiempos del guion** | los que mida el ensayo: los de ahora están repartidos por peso, no cronometrados |

Mientras no llegue ese plano, `PLANO.meta.estado` sigue en `'provisional'` y la
franja lo dice en las escenas que dibujan el local. Cuando llegue, se cambia
**solo** `src/datos/plano.js`: las escenas no tienen ni una coordenada escrita a
mano.

### Hecho en C4

- La escena 5 lleva la línea con el sello «propuesta del grupo» que pidió la
  auditoría de las correcciones de C2.
- `GUION_OPERACION.md` se genera desde `src/datos/guion.js`; `GUION_HABLADO.md`
  desaparece, porque su contenido está dentro.

## 5. Cosas menores anotadas

- La escena 1 dibuja el ciclo como un **lazo rectangular** y la escena 4 dibuja
  la enfriadora con la misma forma de lazo: son esquemas para que se entienda el
  recorrido, no la disposición física. Las **cifras** sí son del informe.
- En la vista 2D, el sello de la válvula muestra solo el primer tramo de su
  fuente; el texto completo está en el título emergente.
- El lienzo 2D de la escena 1 mide ahora **1180 × 900** y el de la escena 4,
  **760 × 1090**. Los dos se dibujan a escalas distintas (k = 0,61 y k = 0,587),
  así que el tamaño en unidades de un texto **no** se puede comparar entre los
  dos: lo que se compara es el píxel medido en la captura.
- El sello de las fichas de punto se parte por « · » en varias líneas. Hoy todas
  las etiquetas de origen son de una sola palabra, salvo «No disponible», que no
  lleva separador y ocupa 290 unidades de las 334 que da la ficha. Si alguna
  etiqueta futura es más larga, hay que volver a medirla.
- El motor FDD **no se copia** dentro de `modelo-3d/`: el empaquetador lo lee de
  `proyecto-fdd/entrega_3d/` y anota el SHA-256 de cada archivo. Si alguien
  cambia el motor sin volver a construir, el hash del CHANGELOG deja de cuadrar.
- Las capturas de C1 y C2 se quitaron del repositorio al cambiar la
  distribución: enseñaban la anterior. Están en el historial de git.
- La escena 2 ya no dibuja el local a 0,28 unidades por metro: las alturas van a
  **0,195** (las del edificio medido) y el reparto en planta se estira con
  `escalaInterior()`. Si el plano real trae otras medidas, no hay que tocar la
  escena: solo `src/datos/plano.js`.
- `scripts/buscar_datos_personales.py` excluye el contenido de los `<script>`
  del archivo construido al buscar **dígitos**: un entero de siete cifras dentro
  de three.js minificado es indistinguible de un teléfono fijo panameño. Los
  nombres y los correos se buscan en todo, sin excepción, y las fuentes de las
  que sale ese contenido se revisan enteras.

## 6. Lo que queda después de C5a

1. **Las escenas 1, 3, 4 y 5 dentro del edificio** (C5b), y `GUION_OPERACION.md`
   regenerado con el paso nuevo de la escena 2 y el de la escena 4.
2. **La altura del edificio no está medida.** Se usan 4,2 m hasta el pretil y
   0,60 m de pretil, que es lo que se ve en las fotos de una planta con pretil.
   Si alguien puede medirla en el sitio, se cambia **solo** en `plano.js`.
3. **El exterior sigue en «estimado».** Si llega un levantamiento, cambia el
   sello y entonces —y solo entonces— esas medidas podrían salir en pantalla.
4. **Los tiempos del guion siguen siendo propuestos.** Se ajustan con los del
   ensayo.
5. **Las torres vecinas son contexto.** Son tres bloques translúcidos con
   medidas inventadas para dar fondo; no son un dato y no se citan.
6. **La vista 2D del exterior está a 21 unidades por metro** y la del local, a
   46. Si la barra de navegación cambia de alto, hay que volver a medir: los dos
   dibujos están al borde del piso de 24 px.

## 7. Después de las correcciones de C5a

1. **Las escenas 1, 3, 4 y 5 van dentro del MISMO edificio** (C5b). El corte de
   maqueta ya está hecho: `edificio.mostrar({ corte: 1 })` deja el fondo y los
   costados enteros y baja lo que da a la fachada. Lo único que hay que decidir
   en cada escena es desde dónde mira la cámara, y la regla es la de la 2:
   **desde el lado de la fachada**, que es el cortado, y nunca en x mayor que
   3,5, donde está la esquina del área de juegos.
2. **Las medidas de los volúmenes del edificio son del grupo**, no del informe:
   11 × 6 m la esquina del área de juegos (los de la zona del plano interior),
   14 m el cuerpo central, 4 m el portón. Si alguien mide el sitio, se cambian
   en `edificio.js`, que es donde están, y no hace falta tocar nada más.
3. **Las torres de contexto** tienen medidas inventadas y ahora van a dos
   tercios de su altura y 18 m más lejos. No son un dato y no se citan.

## 8. Después de C5b

1. **El tiempo de carga hay que medirlo en la laptop.** En este contenedor dio
   2 534, 3 089 y 3 358 ms en tres corridas del **mismo archivo**, con el
   presupuesto en 3 000 ms. El archivo no creció. Si en la laptop pasa de 3 s,
   lo que más pesa es el motor FDD incrustado (8,58 MB de los 9,39).
2. **Los tiempos del guion siguen siendo propuestos**: 36 pasos, 9:30. Se
   ajustan con los que mida el ensayo del expositor.
3. **El plano real.** `PLANO.meta.estado` sigue en `'provisional'`. Cuando
   llegue, se cambia **solo** `src/datos/plano.js`: ni las escenas nuevas ni el
   edificio tienen una coordenada del local escrita a mano.
4. **La altura del edificio sigue sin medir** (4,2 m hasta el pretil, 0,60 m de
   pretil).

## 9. Después de C6 (1/2)

1. **La presentación va en la misma carpeta que el modelo**, con el nombre
   `Presentacion_Final_KFC_GrupoA.html`. No está en el repositorio ni debe
   estarlo. Si se le cambia el nombre, el botón «Presentación» y ← en el primer
   paso dejan de funcionar.
2. **El enlace de la presentación al modelo** tiene que llevar
   `#desde-presentacion` para que salga la portada puente. Eso está del lado de
   la presentación, no del modelo.
3. **La escena 4 va a 145 llamadas de dibujo**, cerca del tope de 150.
4. **Datos personales.** Los dos archivos de `proyecto-fdd/` se corrigieron en
   C6 · B con autorización. **El historial NO se reescribe hasta después del 2
   de diciembre**: el nombre sigue en commits anteriores.

## 10. Después de C6 · B (el bloqueo)

1. **Hay un Word en `proyecto-fdd/resultados/informe_fdd.docx`.** Es el informe
   que genera el motor FDD; el escáner lo lee por dentro y no lleva nombres,
   pero la regla dice que no se copian Word al repositorio. No se ha tocado:
   está en `proyecto-fdd/` y no es una de las líneas autorizadas.
2. **Dos avisos fuera del proyecto**, en `asignacion-6-distribucion-planta/`:
   una huella de nombre en dos líneas. No se tocan: no es de este proyecto.
3. **Un clon nuevo del repositorio no trae los ganchos activados**: hay que
   correr `git config core.hooksPath modelo-3d/.githooks` una vez.

## 11. Después de C6 · puntos 5 y 6, y ajustes C

1. **Carga: entre 2,9 y 3,5 s** en este contenedor según la pasada, con un
   tope de 3 s. Hay que medirla en la laptop de la sustentación. Si no
   alcanza, la portada puente ya tapa la espera.
2. **El paso del COP no lleva el esquema como recuadro.** Era opcional; el
   esquema sigue en la vista 2D.
3. **Los ventiladores de EV-02 parados no se distinguen en el plano general
   de la escena 3**, que tiene que enseñar también la banda y el
   estacionamiento: se ve EV-02 en rojo, y el rótulo del minuto 0 lo dice. De
   cerca se ven en las escenas 1 y 2.
4. **Escena 4 sigue en 145 de 150 llamadas de dibujo.** El mobiliario (D) no
   entra en el edificio de fondo de la escena 4.

## 12. Después de C6 · D (mobiliario)

1. **Carga: 3,3 a 3,8 s** en este contenedor con el mobiliario (antes 2,9 a
   3,5). Sigue pendiente medirla en la laptop.
2. **El área de juegos casi no se ve** desde las cámaras de arriba: queda
   debajo del volumen rojo de la esquina, que el corte de maqueta deja a
   1,6 m. Está dibujada; no se ha movido ninguna cámara para enseñarla.
3. **La luz de emergencia** del pasillo es ilustrativa: el informe no dice
   dónde está ni si existe.

## 13. Después de C7 · A, B, D y E

1. **La presentación tiene que cargar el modelo en un iframe** y hablarle con
   `{tipo:'kfc3d', accion:'activar'|'pausar'}`. Lo hace la auditoría, fuera
   del repositorio. `scripts/prueba-iframe.html` es un ejemplo mínimo.
2. **Hasta la Apertura (C, lunes 10:00)**, `activar` lleva al primer paso de
   la escena 1.
3. **La leyenda del bosque usa nombres muy cortos** («Válv. restring.»): con
   los de las tarjetas, la caja tapaba el compresor. El nombre entero va en el
   título emergente de cada muestra.
4. **El orden de los árboles** es por clase, no por árbol: el motor no expone
   qué árbol vota qué clase, y no se toca el motor.
5. **Pantalla completa abierta solo**: el navegador puede pedir permiso la
   primera vez; dentro de la presentación la pone ella.

## 14. Después de C7 · C (la Apertura)

1. **El ciclo de día y noche corre al ritmo de los fotogramas** (cada salto se
   limita a 0,1 s): en una máquina que dibuje menos de 10 fotogramas por
   segundo, el día dura más de 40 s.
2. **Las placas de la Apertura son más pequeñas que las del cierre** (la cámara
   está más lejos para que se vea la ciudad). Se leen; si en el proyector no,
   la cámara se acerca cambiando una sola distancia en `guion.js`.
3. **La disposición de la ciudad es aproximada**: la auditoría puede querer
   mover algún volumen con las capturas aéreas a la vista. Está toda en
   `src/datos/entorno.js`.

## 15. Después de C8

1. **Los vecinos son una lectura de las vistas aéreas**: falta confirmarla con
   las fotos que pase el expositor. Todo está en `src/datos/entorno.js`.
2. **El bosque recorre las lecturas, pero las 100 casillas del panel siguen
   siendo las de la lectura 1**, que es la que describe la tarjeta (clase y
   confianza). Si se quiere que cambien también, hay que decidir qué dice
   entonces la tarjeta.
3. **La visita (escena 3, paso 6) necesita animaciones** para el segundo plano
   (el puesto): con **A** en pausa se queda en el técnico.
4. **El trazado de las tuberías es ilustrativo** hasta que llegue el plano;
   cambia en `PLANO.recorrido` y lo recogen las escenas 1 y 2.
5. **Carga en este contenedor: 3,6 a 4,2 s.** Hay que medirla en la laptop;
   dentro de la presentación se carga desde la diapositiva 19 y no se espera.

## 16. Después de C9 · B

1. **El punto 3 de la sección 15 queda resuelto**: con **A** en pausa, el
   primer → lleva al puesto y el segundo pasa de paso.
2. **El fundido de la portada en la laptop**: en este contenedor el temporizador
   de 0,6 s llega tarde (unos 1,9 s) porque cada cuadro se dibuja por CPU. Con
   la tarjeta gráfica de la laptop debería ser ~0,6 s; si se ve el modelo antes
   de lo esperado, mirar `__modelo.iframe().marcas` en la consola del iframe.
3. **El nombre de Benito Reyes Tejada está en la acera**, no en la calzada: la
   calle no tiene un carril sin autos. Si se prefiere en la calzada, la
   alternativa es quitar los autos de esa calle.

## 17. Después de C9 · A

1. **Medir en la laptop la escena 4 con el bosque**: 127 llamadas y 25 003
   triángulos (128 de noche, en el paso del bosque). La nevada mueve 900 puntos
   por fotograma; si la laptop va justa, **A** la para (y el cielo queda de día).
2. **El reparto de los abetos y la escala del banco (2 u/m) son dibujo.** Si se
   quiere el bosque más cerca o más lejos, cambia en `src/datos/bosqueModelo.js`.
3. **Tres frases del caso sano pasaron a «se dice»** para que quepa la línea del
   empate: están en GUION_OPERACION.md, en sus pasos.
4. **«Lo que cuesta el ruido» va ahora en plano general** (antes, el del
   condensador).

## 18. Después de C10 · A

1. **Qué condensadora va con qué cámara (RF-02, RF-03)**: sigue sin confirmar
   (tabla 7.3, tabla 3.1). Cuando el plano lo confirme, poner `confirmado: true`
   en `PLANO.recorridos` y, si hace falta, cambiar `evaporador`/`camara`. Los
   tres trazados siguen siendo ilustrativos hasta que llegue el plano.

## 19. Después de C10 · B

1. **Ensayar L y J con el expositor**: con las tarjetas apagadas, un clic en un
   punto abre la suya. El estado se queda puesto entre pasos: si en un paso
   hacen falta las tarjetas, hay que volver a pulsar L.

## 20. Después de C10 · C

1. **La mitad del tiempo es de noche** en la Apertura y en la escena 4. Antes de
   explicar números, **G** (o «Día»): desde C11 da 25 s de día enteros.
   Ensayarlo con el expositor.
2. **Dos clases no salieron a la vista de noche** en la medida: caudal de agua
   bajo y compresor desgastado (sus abetos, en esas lecturas, quedan detrás de
   otros). Se miden las copas que se ven; esas dos se juzgan por la paleta de
   día (MEDICIONES, CIEDE2000) y por la luz propia, que es la misma para todas.
3. **Medir en la laptop** que el cambio de luz no baja los fotogramas.

## 21. Después de C11

1. **Opcional D1 (el sol en los pasos de lectura)** queda sin hacer: en esos
   pasos el bosque ocupa todo el fondo y el sol bajo queda detrás de los
   abetos; se ve en «El bosque del modelo».
2. **La franja acorta su nota de la derecha** cuando no cabe (texto entero en el
   título emergente). Si se quiere otra nota corta, está en `ui.js` (`ACORTAR`).
3. **D2 hecho**: ya no se pinta el nombre de la Calle Benito Reyes Tejada.
