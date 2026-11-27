# Mediciones — compuerta C1

Medido con Chromium y Playwright sobre `Modelo3D_KFC_GrupoA.html` abierto por
`file://`, sin servidor y sin red. Lo genera `scripts/capturas.mjs`.

## Tamaño del archivo

| | |
|---|---|
| `Modelo3D_KFC_GrupoA.html` | 710.952 bytes (0,68 MB) |
| three.js incrustado | r184, del proyecto de referencia |
| Fuentes incrustadas | 5 archivos woff2, subconjunto latin (84 kB) |

## Carga

| | |
|---|---|
| Tiempo hasta que la escena responde | **793 ms** |
| Presupuesto del prompt | menos de 3 000 ms |
| Veredicto | **cumple** |

## Fotogramas por segundo

| resolución | fps |
|---|---|
| 1280 × 720 | **11** |
| 1920 × 1080 | **12** |

Medidos durante 2 s con las animaciones encendidas, en el paso 1 de la escena 1.
Chromium sin aceleración por hardware en este contenedor, así que en la laptop
con Chrome deberían ser iguales o mejores.

## Tamaño de letra en la captura a 1280 × 720

La regla es que ningún texto baje de 24 px en la captura a 1280 × 720.
Medido en el navegador, no deducido del CSS: se recorre cada elemento con texto
visible y se multiplica su `font-size` por la escala del escenario (y por la del
`viewBox` en el SVG de respaldo).

| | |
|---|---|
| Textos medidos | 433 en 23 pantallas |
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

10 pasos × 2 temas, más la vista 2D de respaldo (2 temas) y
la ayuda. Todas a 1280 × 720, en `capturas/`.

- `c1-e1p1-claro.png` y su pareja `-oscuro`
- `c1-e1p2-claro.png` y su pareja `-oscuro`
- `c1-e1p3-claro.png` y su pareja `-oscuro`
- `c1-e1p4-claro.png` y su pareja `-oscuro`
- `c1-e1p5-claro.png` y su pareja `-oscuro`
- `c1-e1p6-claro.png` y su pareja `-oscuro`
- `c1-e2p1-claro.png` y su pareja `-oscuro`
- `c1-e3p1-claro.png` y su pareja `-oscuro`
- `c1-e4p1-claro.png` y su pareja `-oscuro`
- `c1-e5p1-claro.png` y su pareja `-oscuro`
- `c1-respaldo2d-claro.png`, `c1-respaldo2d-oscuro.png`
- `c1-ayuda-claro.png`
