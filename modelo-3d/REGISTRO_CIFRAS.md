# Registro de cifras — compuerta C2

Cada número que aparece en pantalla, con su origen. Lo genera
`scripts/registro-cifras.mjs` a partir de `src/datos/`; **no se escribe a
mano**. Si una cifra no está en esta tabla, es que no sale de los datos, y eso
es un fallo que la auditoría debe marcar.

Todas las cifras de la escena 1 salen del **informe final del proyecto**
(tabla 5.2 y sección 5). El informe en Word **no** está en este repositorio y no
debe subirse.

## Las cifras

| magnitud | valor | unidad | origen | tabla o sección | dónde aparece |
|---|---|---|---|---|---|
| Punto 1 · presión (Succión, entrada al compresor) | 211,7 | kPa abs. | Calculado | tabla 5.2 | escena 1 · pasos 2 a 6 |
| Punto 1 · temperatura | −24,44 | °C | Calculado | tabla 5.2 | escena 1 · pasos 2 a 6 |
| Punto 1 · entalpía | 353,825 | kJ/kg | Calculado | tabla 5.2 | escena 1 · pasos 2 a 6 |
| Punto 2 · presión (Descarga, salida del compresor) | 1 965,8 | kPa abs. | Calculado | tabla 5.2 | escena 1 · pasos 3 a 6 |
| Punto 2 · temperatura | 56,73 | °C | Calculado | tabla 5.2 | escena 1 · pasos 3 a 6 |
| Punto 2 · entalpía | 399,775 | kJ/kg | Calculado | tabla 5.2 | escena 1 · pasos 3 a 6 |
| Punto 3 · presión (Líquido, salida del condensador) | 1 965,8 | kPa abs. | Calculado | tabla 5.2 | escena 1 · pasos 4 a 6 |
| Punto 3 · temperatura | 40,02 | °C | Calculado | tabla 5.2 | escena 1 · pasos 4 a 6 |
| Punto 3 · entalpía | 260,016 | kJ/kg | Calculado | tabla 5.2 | escena 1 · pasos 4 a 6 |
| Punto 4 · presión (Entrada al evaporador, tras la válvula) | 211,7 | kPa abs. | Calculado | tabla 5.2 | escena 1 · pasos 5 y 6 |
| Punto 4 · temperatura | −29,20 | °C | Calculado | tabla 5.2 | escena 1 · pasos 5 y 6 |
| Punto 4 · entalpía | 260,016 | kJ/kg | Calculado | tabla 5.2 | escena 1 · pasos 5 y 6 |
| Calor absorbido en el evaporador | 93,809 | kJ/kg | Calculado | sección 5, de la tabla 5.2 | escena 1 · paso 6 |
| Trabajo de compresión | 45,950 | kJ/kg | Calculado | sección 5, de la tabla 5.2 | escena 1 · paso 6 |
| Calor rechazado en el condensador | 139,76 | kJ/kg | Calculado | sección 5 | escena 1 · paso 4 |
| COP frigorífico | 2,04 | — | Calculado | sección 5 | escena 1 · paso 6 |
| COP de Carnot | 3,38 | — | Calculado | sección 5 | escena 1 · paso 6 |
| Relación de presiones | 9,29 | — | Calculado | sección 5 | escena 1 · paso 3 |
| F1 macro en la prueba balanceada | 0,7543 | — | Simulado | tabla 12.7 | escena 4 · caso W, paso 4 |
| exactitud en la malla, con ruido | 0,7156 | — | Simulado | sección 12.6 | escena 4 · caso E, paso 4 |
| exactitud en la malla, sin ruido | 0,7920 | — | Simulado | sección 12.6 | escena 4 · caso E, paso 4 |
| detección de defecto incipiente | 0,6950 | — | Simulado | tabla 12.7 | escena 4 · caso E, paso 4 |
| diagnóstico de defecto incipiente | 0,4770 | — | Simulado | tabla 12.7 | escena 4 · caso E, paso 4 |
| tasa de falsa alarma con una lectura (variante con pesos por clase) | 0,3600 | — | Simulado | tabla I.4 | escena 4 · caso Q, paso 3 |
| tasa de falsa alarma con tres lecturas (variante con pesos por clase) | 0,0800 | — | Simulado | tabla I.4 | escena 4 · caso Q, paso 3 |
| Compresor: Dentro de la condensadora RF-01, Heatcraft MOH019L63CF | — | — | Placa | tabla 3.1 | escena 1 · todos los pasos (vista 2D) |
| Condensador: Enfriado por aire, en la azotea | — | — | Placa | tabla 3.1 | escena 1 · todos los pasos (vista 2D) |
| Válvula de expansión: Elemento de expansión del evaporador EV-02 | — | — | Estimado | sección 5, supuestos del ciclo | escena 1 · todos los pasos (vista 2D) |
| Evaporador EV-02: En la cámara de congelados; placa cubierta de escarcha, no legible | — | — | Declarado | tabla 3.1 | escena 1 · todos los pasos (vista 2D) |

## Comprobación interna

El balance del informe se puede rehacer desde la propia tabla 5.2, y cuadra:

| | de la tabla 5.2 | lo que dice el informe |
|---|---|---|
| q evaporador = h₁ − h₄ | 93,809 kJ/kg | 93,809 kJ/kg |
| w compresión = h₂ − h₁ | 45,950 kJ/kg | 45,950 kJ/kg |
| q condensador = h₂ − h₃ | 139,759 kJ/kg | 139,76 kJ/kg |
| COP = q evaporador / w | 2,0415 | 2,04 |
| P₂ / P₁ | 9,29 | 9,29 |

## Supuestos del ciclo (tabla 5.1)

No aparecen en pantalla en C1; se listan porque son el origen de los estados y
la escena 1 los menciona en una de sus frases.

| supuesto | valor | origen | fuente |
|---|---|---|---|
| Aire exterior de diseño | 33,9 °C | Calculado | tabla 5.1, de 93 °F de literatura |
| Rango de la condensadora | −40 a 0 °F | Placa | tabla 3.1 |
| Temperatura de rocío en el evaporador | −20 °F | Estimado | tabla 5.1 |
| Condensación | 110 °F | Estimado | tabla 5.1 |
| Sobrecalentamiento en succión | 8 °F (4,4 K) | Estimado | tabla 5.1 |
| Subenfriamiento del líquido | 3 K | Estimado | tabla 5.1 |
| Consigna real de la cámara | **no disponible** | No disponible | tabla 5.1: «consigna real no disponible» |

## Método

CoolProp 8.0.0, ecuación de Lemmon (2003), referencia IIR. Cada presión se fija con la temperatura de rocío. El subenfriamiento se resta de la temperatura de burbuja a la presión alta.
Origen: Calculado · sección 5.

## Las cifras que la escena 4 calcula EN VIVO

Estas no están en ninguna tabla: las produce el motor FDD 1.0.1 en el navegador
cada vez que se abre un paso, y por eso no se pueden listar con un valor fijo.

| qué | de dónde sale |
|---|---|
| residuos con ruido fuera de su banda | `FDD.simular(...).residuos[].con_ruido` y `fuera_de_banda` |
| banda p95 de cada residuo | `FDD.banda()`, medida en los nodos sanos de la malla |
| votos de los 100 árboles | `diagnosticar(...).diagnostico.votos` (votos duros, suman 100) |
| confianza | `diagnostico.confianza`: media de las distribuciones de los árboles, no una probabilidad de acierto |
| decisión con N lecturas | `FDD.diagnosticarN(sim, {}, N)` |
| tiempo de cálculo | medido con `performance.now()` alrededor de la llamada |

La máquina de la escena 4 **no es la del local**: Enfriadora de 100 TR con R-134a, simulada; no es el equipo del KFC. El rótulo
fijo lo dice en todos los pasos de esa escena.

**El F1 de 0,5835 en prevalencia realista no aparece en la escena 4**: es de la
variante del bosque con pesos por clase, que no corre en el navegador. En esa
escena solo se citan cifras del bosque que está votando en pantalla.

## Cifras que NO aparecen en C2

- Todo lo de las escenas 2, 3 y 5: llegan en C3 y C4.
- El plano está en estado `provisional`, así que **ninguna medida del
  local se muestra como dato**. La franja lo dice en cada pantalla.
- EV-01: cámara no confirmada (Vegetales o pollo (no confirmado))
- EV-03: cámara no confirmada (Vegetales o pollo (no confirmado))
- el plano es provisional: las medidas y posiciones no son del levantamiento
