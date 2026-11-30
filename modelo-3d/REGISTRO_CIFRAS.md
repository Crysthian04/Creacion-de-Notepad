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
| AA-01 · Carrier WeatherMaker 50TC-A12A1A5A0A0A0 · R-410A | — | — | Placa | tabla 3.1 y anexo A | escena 2 · pasos 3 y 4 |
| AA-02 · Lennox LCM120U4EN1Y · R-410A | — | — | Placa | tabla 3.1 y anexo A | escena 2 · pasos 3 y 4 |
| AA-03 · Lennox LPH060-1G0Y432 · R-410A | — | — | Placa | tabla 3.1 y anexo A | escena 2 · pasos 3 y 4 |
| RF-01 · Heatcraft MOH019L63CF · R-404A | — | — | Placa | tabla 3.1 y anexo A | escena 2 · pasos 3 y 4 |
| RF-02 · Heatcraft MOH010X63CFMT · R-404A | — | — | Placa | tabla 3.1 y anexo A | escena 2 · pasos 3 y 4 |
| RF-03 · Heatcraft MOH010X63CFMT · R-404A | — | — | Placa | tabla 3.1 y anexo A | escena 2 · pasos 3 y 4 |
| EV-01 · Climate Control LSC090AEWMC6K · R-404A (circuito) | — | — | Placa | tabla 3.1 y anexo A | escena 2 · pasos 3 y 4 |
| EV-02 · Climate Control (por descarte) · R-404A | — | — | No disponible | tabla 3.1 y anexo A | escena 2 · pasos 3 y 4 |
| EV-03 · Friga-Bohn FBADT120·C · R-404A (placa: R-22 / R-404A) | — | — | Placa | tabla 3.1 y anexo A | escena 2 · pasos 3 y 4 |
| EXT-01 · No identificado (extractor tipo hongo) · no aplica | — | — | No disponible | tabla 3.1 y anexo A | escena 2 · pasos 3 y 4 |
| F1 Congelador (RF-01 + EV-02): Crítico | 57 | — | Calculado | tabla 7.3 | escena 2 · paso 5 |
| F7 Extracción (EXT-01): Crítico (veto) | 44 | — | Calculado | tabla 7.3 | escena 2 · paso 5 |
| F2 Cámara de media temperatura (RF-02 o RF-03 + EV-01): Semicrítico | 26 | — | Calculado | tabla 7.3 | escena 2 · paso 5 |
| F3 Cámara de media temperatura (RF-03 o RF-02 + EV-03): Semicrítico | 26 | — | Calculado | tabla 7.3 | escena 2 · paso 5 |
| F4 Aire acondicionado (AA-01): No crítico | 22 | — | Calculado | tabla 7.3 | escena 2 · paso 5 |
| F5 Aire acondicionado (AA-02): No crítico | 11 | — | Calculado | tabla 7.3 | escena 2 · paso 5 |
| F6 Aire acondicionado (AA-03): No crítico | 11 | — | Calculado | tabla 7.3 | escena 2 · paso 5 |
| M12 · Circuito: fuga en uniones o válvula de servicio (S 9 · O 6 · D 9) | 486 | NPR | Calculado | tabla 8.5 | escena 2 · paso 6 |
| M26 · Paneles de cámara: humedad o pérdida de aislamiento (S 9 · O 6 · D 9) | 486 | NPR | Calculado | tabla 8.5 | escena 2 · paso 6 |
| M16 · Ventiladores de EV-02: motor detenido (S 7 · O 5 · D 9) | 315 | NPR | Calculado | tabla 8.5 | escena 2 · paso 6 |
| M17 · Resistencia de deshielo: abierta (S 5 · O 5 · D 9) | 225 | NPR | Calculado | tabla 8.5 | escena 2 · paso 6 |
| M02 · Compresor: golpe de líquido (S 8 · O 3 · D 9) | 216 | NPR | Calculado | tabla 8.5 | escena 2 · paso 6 |
| M25 · Liberador interno de puerta: no abre desde adentro (S 10 · O 2 · D 9) | 180 | NPR | Calculado | tabla 8.5 | escena 2 · paso 6 |
| M30 · Contactor y bornes: contactos pegados o calientes (S 10 · O 1 · D 9) | 90 | NPR | Calculado | tabla 8.5 | escena 2 · paso 6 |
| M31 · Desconectador de azotea: no abre o corroído (S 10 · O 1 · D 9) | 90 | NPR | Calculado | tabla 8.5 | escena 2 · paso 6 |
| La temperatura solo se lee en un indicador exterior, sin registro. | — | — | Declarado | sección 3 | escena 3 · paso 1 |
| No hay alarma de temperatura en ninguna cámara. | — | — | Declarado | sección 3 y modo M28 | escena 3 · paso 1 |
| Entre las 12:00 a. m. y las 8:00 a. m. no hay nadie en el local. | — | — | Declarado | sección 3 | escena 3 · paso 1 |
| Una falla nocturna se descubre al día siguiente. | — | — | Declarado | sección 3 | escena 3 · paso 1 |
| Empieza la desviación: Los ventiladores de EV-02 se detienen: corriente cero con el compresor en marcha y fuera de deshielo. | 0 | min | Propuesta | tabla 12.5, modo M16 | escena 3 · pasos 2 a 4 |
| Sale el aviso: Retardo general de 30 minutos antes de avisar, para no disparar con cada apertura de puerta. | 30 | min | Propuesta | tabla 12.5 (valor de referencia, Danfoss, 2018) | escena 3 · pasos 2 a 4 |
| Confirmación y contención: Meta de respuesta de 60 minutos: la confirmación y la contención caben en la primera hora y media. | 90 | min | Propuesta | sección 12.6 | escena 3 · pasos 2 a 4 |
| El contratista, en sitio a más tardar: Máximo 2 horas después del reporte. | 150 | min | Declarado | anexo C | escena 3 · pasos 2 a 4 |
| Margen del protocolo con cama de hielo, de las cámaras de vegetales y pollo | 240 | min | Declarado | sección 3 y sección 12.6 | escena 3 · paso 4 |
| El producto congelado no se queda con cama de hielo: se traslada a otra sucursal. | — | — | Declarado | sección 9.10 | escena 3 · paso 4 |
| Meta del indicador «Visitas con orden de trabajo completa» | 100 % | — | Propuesta | tabla 12.6 y metas de la sección 12.6 | escena 3 · paso 5 |
| Hoy la empresa externa no entrega informes técnicos: no deja mediciones, hallazgos ni registro de lo que hizo. | — | — | Declarado | sección 3 | escena 3 · paso 5 |
| Uso del modelo: ver antes de intervenir: planificar la visita del contratista y capacitar al personal nuevo | — | — | Propuesta | propuesta del grupo | escena 5 · paso 2 |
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

## El bosque del modelo (C9 · A)

Los abetos detrás de la máquina SON los árboles del modelo: uno por árbol de
`FDD_DATOS.modelo.arboles`. Lo que sigue se lee del motor FDD 1.0.1, que no
se modifica.

| qué | valor | origen | fuente |
|---|---|---|---|
| árboles del modelo (= abetos) | 100 | Calculado · motor FDD | `FDD_DATOS.modelo.arboles.length` |
| nodos del árbol más pequeño | 713 | Calculado · motor FDD | `arboles[i].izq.length` |
| nodos del árbol más grande | 1 259 | Calculado · motor FDD | `arboles[i].izq.length` |
| profundidad máxima | 16 (en todos) | Calculado · motor FDD | recorrido de `izq`/`der` desde la raíz |
| altura de cada abeto | nodos × 0,0036 m (de 2,57 a 4,53 m; × 2,0 u/m en el dibujo) | Calculado · motor FDD (los nodos); el factor es dibujo | `src/datos/bosqueModelo.js` |
| voto de cada abeto | el de su árbol en la lectura a la vista | Calculado · motor FDD | `votosPorArbol` en `src/datos/fdd.js`, con la regla de `recorrerBosque` del motor; la prueba de la escena 4 comprueba que suman el `votos` del motor |

Como la profundidad es la misma en todos, **no** se usa para la altura. El
sitio de cada abeto (reparto de Poisson con semilla fija 9173),
la especie, la nieve, el cielo y la hora del día son **ilustrativos**: no miden
nada. La hora del día no toca la máquina, ni los residuos, ni los votos.

La máquina de la escena 4 **no es la del local**: Enfriadora de 100 TR con R-134a, simulada; no es el equipo del KFC. El rótulo
fijo lo dice en todos los pasos de esa escena.

**El F1 de 0,5835 en prevalencia realista no aparece en la escena 4**: es de la
variante del bosque con pesos por clase, que no corre en el navegador. En esa
escena solo se citan cifras del bosque que está votando en pantalla.

## Medidas del exterior del edificio

Estas medidas **no salen como número en pantalla**: su sello es «Estimado» y lo
que hacen es dar la proporción y el encaje del volumen. Se tomaron con la
herramienta «Medir distancia» de Google Maps sobre la vista satelital, así que
son aproximadas. Las imágenes de referencia (satelital y Street View) **no se
incrustan, no se usan como textura y no están en este repositorio**.

| medida | valor | unidad | origen | fuente | para qué se usa |
|---|---|---|---|---|---|
| frente del edificio, paralelo a la Av. Nicanor de Obarrio | 35,86 | m | Estimado | Google Maps, 28 nov 2026 | volumen del edificio en 3D y 2D |
| fondo del edificio, paralelo a la Calle Benito Reyes Tejada | 23,89 | m | Estimado | Google Maps, 28 nov 2026 | volumen del edificio en 3D y 2D |
| de la fachada a la acera de Obarrio | 17,05 | m | Estimado | Google Maps, 28 nov 2026 | volumen del edificio en 3D y 2D |
| del costado del edificio a la acera de Benito Reyes Tejada | 8,19 | m | Estimado | Google Maps, 28 nov 2026 | volumen del edificio en 3D y 2D |
| altura hasta el pretil (NO medida) | 4,20 | m | Estimado | supuesto del grupo: una planta con pretil | alto del volumen |
| alto del pretil (NO medida) | 0,60 | m | Estimado | supuesto del grupo: una planta con pretil | alto del volumen |

La distribución interior sigue siendo **provisional**. Para que quepa dentro del
edificio medido se reescala entera, con un solo factor
(`escalaInterior()` = 1,4619); los equipos **no** se
deforman: conservan su tamaño en metros.

## Cifras que NO aparecen en C2

- Todo lo de las escenas 2, 3 y 5: llegan en C3 y C4.
- El plano está en estado `provisional`, así que **ninguna medida del
  local se muestra como dato**. La franja lo dice en cada pantalla.
- EV-01: cámara no confirmada (Vegetales o pollo (no confirmado))
- EV-03: cámara no confirmada (Vegetales o pollo (no confirmado))
- el plano es provisional: las medidas y posiciones no son del levantamiento
