# Mediciones — compuerta C6

Medido con Chromium y Playwright sobre `Modelo3D_KFC_GrupoA.html` abierto por
`file://`, sin servidor y sin red. Lo genera `scripts/capturas.mjs`.

## Tamaño del archivo

| | |
|---|---|
| `Modelo3D_KFC_GrupoA.html` | 10.092.574 bytes (9,63 MB) |
| three.js incrustado | r184, del proyecto de referencia |
| Fuentes incrustadas | 5 archivos woff2, subconjunto latin (84 kB) |

## Carga

| | |
|---|---|
| Tiempo hasta que la escena responde | **3262 ms** |
| Presupuesto del prompt | menos de 3 000 ms |
| Veredicto | **NO cumple** |

## La barra de navegación

93 comprobaciones: se pulsan las cinco escenas, cada
número de paso de cada escena, los cinco casos de la escena 4, ruido, N y las
tres vistas de la escena 2, y se mira que el estado haya cambiado, que la marca
quede en el botón que toca y que ningún botón se quede con el foco. Además se
pulsa **en el 3D**, encima de RF-01, para ver que abre su ficha.

**Resultado: todas pasan.**


## Coste de dibujo por escena

La escena 1 es la referencia que midió la auditoría de C1. Las escenas 2 a 4 no
deben bajar de 30 fps en la laptop de la sustentación; aquí se comparan sus
llamadas de dibujo y sus triángulos, que es lo que se puede medir sin GPU.

Presupuesto de C5: **150 llamadas de dibujo** y
**60.000 triángulos**
por escena. El medidor falla si una escena se pasa.

Se mide el paso MÁS CARO de cada escena, con las animaciones encendidas.

| escena | pasos | llamadas de dibujo | triángulos | geometrías | dentro del presupuesto |
|---|---|---|---|---|---|
| 1 | 7 | 100 | 10.858 | 211 | sí |
| 2 | 7 | 97 | 4450 | 209 | sí |
| 3 | 6 | 95 | 6582 | 209 | sí |
| 4 | 16 | 145 | 16.454 | 209 | sí |
| 5 | 2 | 63 | 766 | 209 | sí |

## Coste del mobiliario (C6 · D)

Muebles, luminarias, cocina y las dos farolas del estacionamiento. Se mide en
el paso más caro de cada escena: con el mobiliario y sin él. Tope: **+25
llamadas de dibujo** y **+15.000 triángulos** por escena. La escena 4 no lleva
mobiliario en el edificio de fondo.

| escena | llamadas del mobiliario | triángulos del mobiliario | dentro del tope |
|---|---|---|---|
| 1 | 12 | 3176 | sí |
| 2 | 12 | 3176 | sí |
| 3 | 12 | 3176 | sí |
| 4 | 0 | 0 | sí |
| 5 | 2 | 48 | sí |

## Fotogramas por segundo

| resolución | fps |
|---|---|
| 1280 × 720 | **3** |
| 1920 × 1080 | **3** |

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
| Textos medidos | 7254 en 147 pantallas |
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

## Ficha de equipo

Se revisan las **10** fichas, una por equipo:
ninguna se sale de su caja.

### La que se captura

Se abre con Tab (elegir) y Enter, y se cierra con Esc. La corrida FALLA si no
aparece o si le falta algo de lo que tiene que enseñar.

| | |
|---|---|
| Se abrió | **sí** |
| Equipo | RF-01 · Condensadora de baja temperatura
tabla 3.1 y anexo A |
| Modelo, refrigerante, carga y datos eléctricos | sí |
| Función y criticidad (tabla 7.3) | sí |
| Modos del AMEF con su NPR (tabla 8.5) | sí |
| Criterio del núcleo de la 8.5 | sí |
| Sellos de origen a la vista | 9 |
| Cierra con Esc | sí |

## La franja con un equipo elegido

| vista | desbordes |
|---|---|
| ambas | 0 |
| planta | 0 |
| azotea | 0 |

## Componentes tapados por el panel flotante

El panel flota encima del 3D, así que puede taparle al público justo aquello de
lo que se está hablando. En cada paso se compara dónde cae cada componente que
el paso declara como protegido con dónde están el panel y la franja.

| | |
|---|---|
| Componentes tapados | **0** |
Ninguno.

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

38 pasos en tema claro, las escenas 1 y 4 también en oscuro, más la
vista 2D de respaldo (2 temas) y la ayuda. Todas a 1280 × 720, en `capturas/`.

- `c6-e1p1-claro.png`
- `c6-e1p2-claro.png`
- `c6-e1p3-claro.png`
- `c6-e1p4-claro.png`
- `c6-e1p5-claro.png`
- `c6-e1p6-claro.png`
- `c6-e1p7-claro.png`
- `c6-e2p1-claro.png`
- `c6-e2p2-claro.png`
- `c6-e2p3-claro.png`
- `c6-e2p4-claro.png`
- `c6-e2p5-claro.png`
- `c6-e2p6-claro.png`
- `c6-e2p7-claro.png`
- `c6-e3p1-claro.png`
- `c6-e3p2-claro.png`
- `c6-e3p3-claro.png`
- `c6-e3p4-claro.png`
- `c6-e3p5-claro.png`
- `c6-e3p6-claro.png`
- `c6-e4p1-claro.png`
- `c6-e4p2-claro.png`
- `c6-e4p3-claro.png`
- `c6-e4p4-claro.png`
- `c6-e4p5-claro.png`
- `c6-e4p6-claro.png`
- `c6-e4p7-claro.png`
- `c6-e4p8-claro.png`
- `c6-e4p9-claro.png`
- `c6-e4p10-claro.png`
- `c6-e4p11-claro.png`
- `c6-e4p12-claro.png`
- `c6-e4p13-claro.png`
- `c6-e4p14-claro.png`
- `c6-e4p15-claro.png` (paso de reserva)
- `c6-e4p16-claro.png` (paso de reserva)
- `c6-e5p1-claro.png`
- `c6-e5p2-claro.png`
- las escenas 1 y 4, además, en tema oscuro (`-oscuro.png`)
- `c6-respaldo2d-e1-claro.png` y las de las escenas 2, 3 y 4 (sin WebGL)
- `c6-ayuda-claro.png`
