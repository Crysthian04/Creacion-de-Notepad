# Pendientes — modelo 3D

Estado al cierre de la compuerta **C1**.

## 1. Los fps hay que medirlos en la laptop de la sustentación

En este contenedor Chromium rasteriza por CPU (SwiftShader: el renderizador se
identifica como «ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)),
SwiftShader driver)»). Con eso, el modelo da **12 fps** a 1920 × 1080.

**El cuello es el relleno de píxeles, no la escena.** Medido:

| prueba | fps |
|---|---|
| página vacía, mismo bucle | 60 |
| modelo, 1920 × 1080 | 12 |
| modelo, sin sombras | 12 (igual: las sombras no son el coste) |
| modelo, a la mitad de píxeles | 25 (más del doble) |

La escena tiene **98 llamadas de dibujo y 19 186 triángulos**, que para cualquier
GPU real es nada. Con tarjeta de verdad debería ir muy por encima; **hay que
comprobarlo en la laptop con Chrome**, porque desde aquí no se puede.

Cómo medirlo ahí, sin instalar nada: abrir el archivo, pulsar `H` para cerrar la
ayuda si estuviera abierta, y leer el contador de la esquina derecha de la
franja. Para un número más fino, en la consola del navegador:

```js
__modelo.perf.info()      // llamadas de dibujo, triángulos, geometrías
__modelo.perf.sombras(false)   // para ver cuánto cuestan las sombras ahí
```

Si fuera justo, hay dos salidas ya preparadas: **A** apaga las animaciones y con
ellas el redibujado, y **V** pasa a la vista 2D, que no usa la tarjeta gráfica.

## 2. El plano sigue provisional

`PLANO.meta.estado` está en `'provisional'`, así que la franja dice
«Disposición provisional, no a escala» y **ninguna medida del local se presenta
como dato**. La disposición es genérica —rectángulos—, no se infiere de las
fotografías del informe.

Cuando llegue el plano del supervisor de mantenimiento, **solo se cambia
`src/datos/plano.js`**: las coordenadas y `meta.estado` a `'real'`. El rótulo
pasa solo a «Plano del supervisor de mantenimiento (declarado), medidas aprox.».
Ninguna otra parte del código tiene coordenadas del local.

Quedan dos avisos abiertos del validador, que son del informe y no del código:

- **EV-01**: cámara no confirmada (vegetales o pollo).
- **EV-03**: cámara no confirmada (vegetales o pollo).

Se rotularán «cámara no confirmada» en la escena 2 hasta que el supervisor de
mantenimiento confirme cuál es cuál.

## 3. Lo que falta por construir

| compuerta | contenido | lo que hace falta |
|---|---|---|
| **C2** | escena 4, FDD en vivo | el motor 1.0.1 ya está aprobado: se puede empezar |
| **C3** | escenas 3 y 2 | tablas 3.1, 7.3, 8.5, 12.5, 12.6 y anexos A y C del informe |
| **C4** | plano real, versión final y `GUION_OPERACION.md` | el plano del supervisor de mantenimiento |

## 4. Cosas menores anotadas

- La escena 1 dibuja el ciclo como un **lazo rectangular**: es un esquema para
  que se entienda el recorrido, no la disposición física de RF-01 y EV-02. Las
  **cifras** sí son del informe; la **geometría** es ilustrativa.
- En la vista 2D, el sello de la válvula muestra solo el primer tramo de su
  fuente («Estimado · sección 5»); el texto completo está en el título
  emergente. A 34 px no cabía entero sin salirse del lienzo.
- El contador de fps de la franja es instrumentación. Si molesta en la
  sustentación, se quita en C4 con una línea.
