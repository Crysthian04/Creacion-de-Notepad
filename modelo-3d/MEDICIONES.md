# Mediciones — compuerta C2

Medido con Chromium y Playwright sobre `Modelo3D_KFC_GrupoA.html` abierto por
`file://`, sin servidor y sin red. Lo genera `scripts/capturas.mjs`.

## Tamaño del archivo

| | |
|---|---|
| `Modelo3D_KFC_GrupoA.html` | 9.770.883 bytes (9,32 MB) |
| three.js incrustado | r184, del proyecto de referencia |
| Fuentes incrustadas | 5 archivos woff2, subconjunto latin (84 kB) |

## Carga

| | |
|---|---|
| Tiempo hasta que la escena responde | **1622 ms** |
| Presupuesto del prompt | menos de 3 000 ms |
| Veredicto | **cumple** |

## Coste de dibujo por escena

La escena 1 es la referencia que midió la auditoría de C1. Las escenas 2 a 4 no
deben bajar de 30 fps en la laptop de la sustentación; aquí se comparan sus
llamadas de dibujo y sus triángulos, que es lo que se puede medir sin GPU.

| escena | llamadas de dibujo | triángulos | geometrías |
|---|---|---|---|
| 1 | 96 | 18.536 | 125 |
| 4 | 90 | 14.500 | 125 |

## Fotogramas por segundo

| resolución | fps |
|---|---|
| 1280 × 720 | **9** |
| 1920 × 1080 | **9** |

Medidos durante 2 s con las animaciones encendidas, en el paso 1 de la escena 1.
Chromium sin aceleración por hardware en este contenedor, así que en la laptop
con Chrome deberían ser iguales o mejores.

Este número **varía entre corridas del mismo archivo** según lo cargado que esté
el contenedor: en C2 dio 12 y en las correcciones de C2 dio entre 7 y 9, con las
mismas llamadas de dibujo y los mismos triángulos. No es un cambio de la escena;
por eso la comparación entre escenas se hace con la tabla de arriba, que no
depende de la máquina.

## Tamaño de letra en la captura a 1280 × 720

La regla es que ningún texto baje de 24 px en la captura a 1280 × 720.
Medido en el navegador, no deducido del CSS: se recorre cada elemento con texto
visible y se multiplica su `font-size` por la escala del escenario (y por la del
`viewBox` en el SVG de respaldo).

| | |
|---|---|
| Textos medidos | 2484 en 88 pantallas |
| Texto más pequeño encontrado | **24,0 px** |
| Por debajo de 24 px | **ninguno** |

Cumple.

## Contenido que se sale de su caja

Se recorre cada hijo del panel y de la franja y se compara con el rectángulo de
su contenedor. Un texto cortado por el borde no se ve en la sustentación.

| | |
|---|---|
| Elementos desbordados | **ninguno** |

Cumple.

## Choques entre textos y contra las tuberías

Se comparan todas las cajas de texto visibles entre sí, y las del SVG de
respaldo contra el trazo de las tuberías, muestreado cada 6 unidades. Se
ignoran los pares padre/hijo y se deja 2 px de holgura.

| | |
|---|---|
| Choques | **ninguno** |

Cumple.

## Validador del plano

| | |
|---|---|
| Consistente | **sí** |
| Errores | 0 |
| Avisos | 3 |

- EV-01: cámara no confirmada (Vegetales o pollo (no confirmado))
- EV-03: cámara no confirmada (Vegetales o pollo (no confirmado))
- el plano es provisional: las medidas y posiciones no son del levantamiento

## Errores de consola

Ninguno.

## Capturas

24 pasos en tema claro, las escenas 1 y 4 también en oscuro, más la
vista 2D de respaldo (2 temas) y la ayuda. Todas a 1280 × 720, en `capturas/`.

- `c2-e1p1-claro.png`
- `c2-e1p2-claro.png`
- `c2-e1p3-claro.png`
- `c2-e1p4-claro.png`
- `c2-e1p5-claro.png`
- `c2-e1p6-claro.png`
- `c2-e2p1-claro.png`
- `c2-e3p1-claro.png`
- `c2-e4p1-claro.png`
- `c2-e4p2-claro.png`
- `c2-e4p3-claro.png`
- `c2-e4p4-claro.png`
- `c2-e4p5-claro.png`
- `c2-e4p6-claro.png`
- `c2-e4p7-claro.png`
- `c2-e4p8-claro.png`
- `c2-e4p9-claro.png`
- `c2-e4p10-claro.png`
- `c2-e4p11-claro.png`
- `c2-e4p12-claro.png`
- `c2-e4p13-claro.png`
- `c2-e4p14-claro.png` (paso de reserva)
- `c2-e4p15-claro.png` (paso de reserva)
- `c2-e5p1-claro.png`
- las escenas 1 y 4, además, en tema oscuro (`-oscuro.png`)
- `c2-respaldo2d-e1-claro.png`, `c2-respaldo2d-e1-oscuro.png` (escena 1 sin WebGL)
- `c2-respaldo2d-e4-claro.png`, `c2-respaldo2d-e4-oscuro.png` (escena 4 sin WebGL)
- `c2-ayuda-claro.png`
