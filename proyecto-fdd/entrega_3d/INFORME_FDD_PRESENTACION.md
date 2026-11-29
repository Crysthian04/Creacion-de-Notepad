# Motor FDD para el modelo 3D — informe de entrega

**Versión 1.0.1.**

**Enfriadora de 100 TR con R-134a, simulada; no es el equipo del KFC.**

Proyecto final, curso 0251, UTP. Sustentación del 2 de diciembre de 2026.
Módulo FDD, carpeta `proyecto-fdd/`. Este documento es el contrato entre el
motor de diagnóstico y el modelo 3D que lo va a incrustar: todo lo que el 3D
necesita saber está aquí, y nada de lo que está aquí se decide en el 3D.

El motor queda **congelado** con la entrega de `FDD_para_3D.zip`. Cualquier
cambio posterior exige un zip nuevo con versión nueva.

La 1.0.1 corrige dos defectos que encontró la auditoría independiente de la
1.0.0 y pone el modelo entrenado en la rama. Está en el §1 bis.

---

## 0. Resumen de una página

| | |
|---|---|
| Versión | **1.0.1** (`FDD_DATOS.version`) |
| Qué se entrega | tres `.js` sin dependencias + dos páginas de prueba |
| Nombres globales | `FDD_DATOS`, `FDD`, `FDD_ESCENARIOS` (uno por archivo) |
| Tamaño total | 9,03 MB en tres .js (de los cuales 9,00 MB son datos) |
| `diagnosticar()` en Chromium | 0,006 ms |
| Carga completa de la página | 233 ms con `<script src>`, 326 ms en línea |
| Pruebas de aceptación | **59 de 59** correctas, en las dos formas de carga |
| Suite de Python | 213 pasadas, 0 fallidas |
| Defectos de la auditoría de la 1.0.0 | (a) corregido · (b) corregido · (c) **documentado y cercado, no corregido** · (d) corregido |
| Defectos de la auditoría de la 1.0.1 | rótulo de la temperatura de condensación: **corregido** · `diagnosticarN` ignoraba la semilla: **corregido** |
| Cifras del informe | las seis reproducidas desde el `.joblib`, coinciden a 1e-12 |
| Modelo entrenado | **en la rama**: `resultados/modelo_rf.joblib.xz`, 44,8 MB, sin Git LFS |

Lo que el motor hace: interpola un mapa de 4 284 estados termodinámicos ya
resueltos, arma once residuos, los pasa por un bosque de 100 árboles y devuelve
una clase con sus votos. Lo que el motor **no** hace: resolver termodinámica en
el navegador, y responder fuera del dominio en que se entrenó.

---

## 1 bis. Qué cambió en la versión 1.0.1

Tres cosas, ni una más.

### Defecto 1 — `T_condensacion_C` estaba mal rotulado. Corregido.

La 1.0.0 ponía `T_condensacion_C: e.T3_C`, y `T3_C` es `med["T_liq"]`
(`src/exportador_web.py:458`): la temperatura del **líquido subenfriado**. En el
punto sano de referencia daba 34,81 °C con la descarga a 1 018,39 kPa, es decir
un condensador de aire condensando a 4,81 K por encima del aire, que no existe.

Corregido con dos campos nuevos, precalculados en Python, porque son dos cosas
distintas y conviene no confundirlas:

| campo del motor | qué es | en el punto sano |
|---|---|---|
| `T_condensacion_C` | saturación del R-134a a `P_descarga`, por CoolProp (campo de malla `T_cond_sat_C`) | **40,0658 °C** |
| `T_condensacion_refrigerante_C` | la que resuelve el solver para el refrigerante (`T_cond_ref_C`) | 40,0658 °C |
| `T_liquido_C` | lo que marca `T_liq`, el valor que la 1.0.0 rotulaba mal | 34,8059 °C |

El approach del condensador al aire pasa de un imposible 4,81 K a **10,07 K**.

**Por qué dos campos y no uno.** Coinciden en **10 de las 11 clases**. Divergen
solo en `incondensables`, y a propósito: `src/ciclo.py:167` sube `P_des` *sin*
alterar `T_cond`, porque el aire atrapado aporta presión parcial mientras el
refrigerante sigue condensando a su propia saturación. A severidad 0,55 la
diferencia es de **2,9895 K** (43,2016 frente a 40,2121 °C). Esa diferencia **es**
el síntoma de la falla, así que borrarla sería perder información.

Para el 3D: `T_condensacion_C` es lo que deduciría quien lee el manómetro de
alta, y es la que conviene mostrar. `T_condensacion_refrigerante_C` está ahí
para quien quiera explicar por qué en `incondensables` las dos no cuadran.

### Defecto 2 — `diagnosticarN` ignoraba la semilla. Corregido.

La 1.0.0 usaba siempre las realizaciones 0 a N−1, de modo que la **lectura 1 de
`diagnosticarN` no era la lectura que acababa de dar `diagnosticar()`** con esa
semilla. Ahora empieza en `semilla % 6` y avanza en círculo, así que la lectura 1
coincide siempre con `diagnosticar()`.

**Qué valores de N cambiaron, escenario por escenario:**

| escenario | semilla | N que cambió | antes | ahora |
|---|---|---|---|---|
| 1 `sano_nominal` | 0 | ninguno | — | — |
| 2 `condensador_sucio_claro` | 5 | ninguna **decisión**; cambia el orden de lecturas (ahora 5, 0, 1) | `condensador_sucio` | `condensador_sucio` |
| 3 `incipiente_con_ruido` | 5 | **N = 3** | `condensador_sucio` | **no emite** |
| 3 `incipiente_con_ruido` | 5 | N = 5 y N = 6: decisión igual, orden distinto | no emite | no emite |
| 4 `incipiente_sin_ruido` | 5 | no aplica (sin ruido) | — | — |
| 5 `fuera_de_dominio` | 0 | no aplica (se rechaza antes) | — | — |
| 6 `persistencia_discrepante` | 0 | ninguno | — | — |

El único cambio de decisión está en el escenario 3, y es exactamente el que la
auditoría señaló: la lectura suelta decía `sano` y `diagnosticarN(…, 3)`
respondía `condensador_sucio`, usando tres lecturas que el público no había
visto. Ahora las lecturas son `sano`, `condensador_sucio`, `condensador_sucio`:
discrepan, y **no se emite diagnóstico**. La historia cuadra.

Que solo cambiara un N tiene una razón: de los seis escenarios, el único que
combinaba semilla distinta de 0 **con** bloque de persistencia era el 2, donde
las seis lecturas coinciden y el orden no importa. El escenario 3 no llevaba
bloque de persistencia en la 1.0.0; se le añadió en la 1.0.1 justamente para que
este caso quede probado. Las comprobaciones de `prueba.html` pasaron de 53 a 59.

### El número de los nodos ciclados: 519, 567 y 623

Los tres números son correctos y cuentan cosas distintas. Comprobado sobre la
malla:

| qué se cuenta | sobre las 4 620 ranuras del array | sobre las 4 284 alcanzables |
|---|---|---|
| `y_capacidad < y_min` | **519** | 463 |
| `ciclado == 1` | **623** | **567** |

El Word dice **519**: allí se contaron los nodos con `y_capacidad < y_min` sobre
las 4 620 ranuras, duplicados incluidos. Los 519 son un subconjunto de los 623.
Las 336 ranuras de diferencia entre 4 620 y 4 284 son copias de `sano` en las
severidades 1 a 4, que nunca se consultan porque a `sano` solo se le pide la
severidad 0. **El número que usa este motor es 567**, y el encabezado de
`src/prueba_defectos.js` ya lo dice (en la 1.0.0 decía 519).

---

## 1. Auditoría de los cuatro defectos

El expositor pidió, por cada defecto, si está corregido y la prueba que lo demuestra.
La prueba es `src/prueba_defectos.js`; su salida completa está en el §13.

### (a) `buscarCelda` saturaba en el borde sin avisar de extrapolación — **CORREGIDO**

Antes, una consulta a 40 °C devolvía el estado del nodo de 36 °C como si fuera
un resultado válido: el `while` de búsqueda se quedaba en el último índice y
nadie se enteraba. Ahora `buscarCelda` devuelve
`{i, t, fuera, distancia, rechazado}`, y de ahí salen tres comportamientos
distintos según cuán lejos caiga la consulta:

| consulta | qué pasa |
|---|---|
| dentro de la malla | se interpola, sin aviso |
| fuera de la malla pero dentro del margen (hasta 38 °C / carga 1,05) | se sirve el nodo del borde **con aviso** y con `estado.extrapolado = true` |
| más allá del margen | `estado` es `null` y se rechaza con `fuera_de_malla` |

Probado: a 36,5 °C aparece el aviso, `extrapolado` es `true` y además se rechaza
por dominio; a 48 °C no se devuelve estado ninguno. Nunca se sirve un borde en
silencio.

### (b) `diagnosticar()` usaba un único sorteo de ruido fijo — **CORREGIDO**

Antes la malla guardaba una sola realización de ruido por nodo
(`res_ruidoso_*`). Dos lecturas del mismo punto daban exactamente lo mismo, así
que la persistencia era imposible de demostrar: pedir tres lecturas repetidas
devolvía tres copias de la misma.

Ahora la malla guarda **6 realizaciones por nodo**, elegidas por `semilla % 6`,
y `diagnosticarN` promedia hasta N = 6. La realización 0 es bit a bit idéntica
a la anterior, así que nada de lo ya publicado cambia de valor.

Probado: las 6 realizaciones del mismo punto dan seis valores distintos de
`res_SH_evap` (0,4303 · −0,7795 · 0,2299 · −0,0842 · 0,4726 · 0,4781); la
semilla 6 vuelve a la realización 0; la semilla 13 da la realización 1;
`diagnosticarN(99)` topa en 6.

**Por qué 6 y no otro número.** Las seis son las que caben: la malla es el único
origen de ruido que el navegador tiene, porque en el 3D no hay generador
aleatorio (sin `Math.random`, todo determinista). Guardar más realizaciones
significa agrandar el archivo de datos; seis cubren `diagnosticarN` hasta N = 6,
que es más de lo que la política de persistencia del informe usa (N = 3 y N = 5).

### (c) Guarda de capacidad: nodos marcados `ciclado` — **DOCUMENTADO Y CERCADO, NO CORREGIDO**

No corregido por decisión del proyecto: corregirlo exige tocar `src/ciclo.py`,
que está fuera de alcance.

**Causa raíz.** En `src/ciclo.py:571-581`, la bandera `ciclado` se levanta
*antes* del reintento a capacidad mínima:

```python
elif y < p.y_min:
    ciclado = True                      # bandera ANTES del reintento
    r2 = _resolver(p.y_min, modo)
    if r2 is not None and r2[0] < max(residuo, tol):
        (...), y_fijo = r2, p.y_min
```

El reintento se rechaza siempre. La traza de los tres primeros nodos afectados
da `residuo_controlado ≈ 1e-12` frente a `r2(y_min) ≈ 5e-2`, y la aceptación
pide `< 1e-4`. El 5e-2 no es un problema numérico: `_lado_secundario` deriva
`T_ret = T_sp + Q_load/c_ev`, que es un supuesto de consigna, y ese supuesto no
puede cumplirse mientras la máquina cicla —si cicla es precisamente porque no
sostiene la consigna—. La fracción de marcha que queda en esos nodos no es
fiable.

**Mitigación, y la prueba de que aguanta.** Los nodos `ciclado` son 567 de los
4 284 alcanzables, y aparecen **únicamente** en las cargas 0,28, 0,31 y 0,34,
es decir enteramente por debajo de 0,40, que es el límite inferior del dominio
de entrenamiento. El motor se niega allí antes de clasificar. Comprobado nodo
a nodo: 567 de 567 quedan cubiertos por un rechazo, y **0** nodos ciclados
quedarían clasificables.

Nota sobre un número que yo mismo cité mal antes: dije «623 nodos ciclados». El
array de malla tiene 4 620 ranuras, de las cuales 336 son copias de `sano` en
las severidades 1 a 4 que nunca se consultan (a `sano` solo se le pide la
severidad 0). Contando esas copias salen 623; contando solo lo alcanzable, 567.
El número correcto es **567**.

### (d) ¿El muestreo LHS de entrenamiento incluyó cargas < 0,40? — **NO, y está CORREGIDO en el motor**

**Respuesta: no.** El dominio declarado es carga 0,40 – 1,00, fuente
`config/params.py RangosContorno`: los mismos rangos del hipercubo latino con
el que se generaron `data/dataset_balanceado.parquet` y
`data/dataset_prevalencia.parquet`. El clasificador nunca vio una carga por
debajo de 0,40.

La malla **sí** baja hasta 0,28, porque el 3D necesita poder dibujar esa zona.
Esa es justo la trampa: un bosque aleatorio no sabe extrapolar, devuelve la hoja
más parecida y lo hace con toda la confianza. Por eso el motor rechaza con
`fuera_de_rango` en los cuatro nodos de carga no entrenada (0,28, 0,31, 0,34,
0,37), comprobado uno por uno.

---

## 2. Reproducibilidad: las seis cifras, recalculadas

Recalculadas desde `resultados/modelo_rf.joblib` y los conjuntos de prueba
sellados, **no** leídas de `metricas.json`. El script aborta si alguna difiere
de `resultados/metricas.json` en más de 1e-12 (`src/figuras_informe.py`).

| cifra | reportado | reproducido | diferencia | n |
|---|---|---|---|---|
| F1 macro, prueba balanceada | 0,7543 | 0,7543 | 0,0000 | 1 997 |
| F1 macro, prevalencia realista | 0,5835 | 0,5835 | 0,0000 | 9 964 |
| Exactitud en la malla, con ruido | 0,7156 | 0,7156 | 0,0000 | 3 010 |
| Exactitud en la malla, sin ruido | 0,7920 | 0,7920 | 0,0000 | 3 010 |
| Detección de defecto incipiente | 0,6951 | 0,6951 | 0,0000 | 610 |
| Diagnóstico de defecto incipiente | 0,4770 | 0,4770 | 0,0000 | 610 |

Las seis coinciden. Ninguna hubo que ajustar.

### Cuál de los dos bosques da cada cifra

Esto importa para la sustentación, porque **el bosque que corre en el navegador
no es el que da todas las cifras del Word.** El paquete entrenado lleva dos:

| clave del paquete | `class_weight` | qué cifras da | ¿corre en el navegador? |
|---|---|---|---|
| `modelo` | sin pesos | F1 macro **0,7543** y exactitud 0,7376 en la prueba balanceada; detección incipiente **0,6951**; diagnóstico incipiente **0,4770**. En prevalencia daría **0,5851**, que es la fila `prevalencia_sin_class_weight` del informe | **sí**: es el que viaja dentro de `fdd-modelo.js` |
| `modelo_balanceado` | `"balanced"` | F1 macro **0,5835** en prevalencia realista y la **tabla I.4** de persistencia (las tasas de falsa alarma de 0,36 · 0,15 · 0,08 · 0,03) | **no** |

Consecuencia práctica, para no decir algo que no se sostenga: en pantalla, con
este motor, se pueden citar el 0,7543, el 0,6951 y el 0,4770, porque los produce
el mismo bosque que está votando ahí. **El 0,5835 y la tabla I.4 son de la
variante con pesos por clase, que no corre en el navegador**; si se citan, se
dice de dónde salen.

### Dónde vive el modelo entrenado

Ya no vive solo en un contenedor. `resultados/modelo_rf.joblib.xz` está **en la
rama**, 44 787 148 bytes (44,8 MB), SHA-256
`ed222d8df0756ad46161a1706a761594478592a46ac32ca9b4bb317bd23bf7af`, sin Git LFS
y de una sola pieza. El original sin comprimir pesa 69 941 924 bytes (69,9 MB) y
sigue fuera del repositorio; se reconstruye con
`python -m src.descomprimir_modelo`. Los detalles, las versiones con que carga y
el resultado de la comprobación están en `resultados/VERIFICAR_MODELO.md`.

Comprobado que el comprimido es el mismo modelo: los **200 árboles** (100 por
bosque) tienen idénticos `threshold`, `feature`, `children_left`,
`children_right`, `value` y `n_node_samples`, y `predict_proba` coincide
**bit a bit, 0,000e+00**, en los dos bosques y los dos conjuntos de prueba.

Un detalle que apareció al comprobarlo y conviene saber: **`predict_proba` con
`n_jobs=-1` no es reproducible en el último bit.** scikit-learn reparte los 100
árboles entre hilos y los suma en el orden en que terminan, así que el *mismo*
modelo, llamado dos veces, difiere de sí mismo en 1 ULP (hasta 3,3e-16). No es
la compresión; con `n_jobs=1` el orden es fijo y la diferencia desaparece. No
mueve ninguna cifra del informe (las seis coinciden a 0,0e+00), y explica por
qué el JavaScript, que acumula en orden lineal, coincide exactamente con Python
en un hilo.

**Configuración del ruido y de la discrepancia: el demo usa la misma que el
informe.** Factor de ruido de instrumento 1,0 (las σ de la tabla del §5) y
discrepancia modelo-planta δ = 0,05 en modo `por_condicion`, es decir
`θ_modelo = θ_planta·(1+ε)` con `ε ~ U(−0,05, +0,05)` sorteado por condición.
Semilla del ruido de malla: 20261110. Esto importa porque el modo cambia el
resultado: con `por_corrida` el sesgo es coherente dentro de la corrida y el
clasificador lo absorbe, lo que da un F1 de 0,7950 en lugar de 0,7572; el
informe usa `por_condicion`, que es el caso más exigente, y el demo también.

---

## 3. Los archivos, los globales y las verificaciones obligatorias

| archivo | tamaño | global que crea | qué es |
|---|---|---|---|
| `fdd-modelo.js` | 9,00 MB | `FDD_DATOS` | bosque (100 árboles, profundidad 16) + malla (73 campos) + física + métricas + metadatos |
| `fdd-motor.js` | 23,9 kB | `FDD` | la API. Sin DOM: no toca `document` ni `window` salvo para publicarse |
| `fdd-escenarios.js` | 8,8 kB | `FDD_ESCENARIOS` | los seis casos fijos con su respuesta esperada |
| `prueba.html` | 10,5 kB | — | prueba de aceptación, carga con `<script src>` |
| `prueba_en_linea.html` | 9,04 MB | — | la misma prueba con los tres `.js` pegados dentro |

Un global por archivo, exactamente tres en total. Verificado con `grep`:

```
$ grep -nE '^var [A-Za-z_]+' fdd-modelo.js fdd-motor.js fdd-escenarios.js
fdd-modelo.js:8:var FDD_DATOS = (function () {
fdd-motor.js:24:var FDD = (function () {
fdd-escenarios.js:9:var FDD_ESCENARIOS = [
```

**Ningún `</script` en los archivos** (rompería la incrustación):

```
$ grep -c '</script' fdd-modelo.js fdd-motor.js fdd-escenarios.js
fdd-modelo.js:0
fdd-motor.js:0
fdd-escenarios.js:0
```

**Todo UTF-8:**

```
$ for f in *.js *.html; do printf '%-26s %s\n' "$f" "$(file -b --mime-encoding "$f")"; done
fdd-escenarios.js          utf-8
fdd-modelo.js              utf-8
fdd-motor.js               utf-8
prueba.html                utf-8
prueba_en_linea.html       utf-8
```

**Nada prohibido.** `grep -nE '\bfetch\s*\(|XMLHttpRequest|^\s*import\s|^\s*export\s|new Worker|Math\.random' *.js`
devuelve solo las dos líneas de comentario que dicen que no se usan. Sin
`import`/`export`, sin `fetch`, sin `XMLHttpRequest`, sin workers, sin
`Math.random`, sin dependencias. Scripts clásicos; funciona por `file://`.

**Probado de las dos formas,** como se pidió, en Chromium bajo `file://`:

| | `prueba.html` (`<script src>`) | `prueba_en_linea.html` (pegado) |
|---|---|---|
| comprobaciones | **59 de 59** | **59 de 59** |
| errores de consola | ninguno | ninguno |
| carga completa | 233 ms | 326 ms |
| `simular()` | 0,018 ms | 0,019 ms |
| `diagnosticar()` | 0,006 ms | 0,007 ms |
| desborde horizontal a 390 px | 0 px | 0 px |

---

## 4. a) La API, con entradas y salidas reales

Cuatro funciones y cuatro accesores de metadatos. Ninguna toca el DOM.

```js
FDD.dominio()                                   // rangos, nodos, clases, ruido
FDD.simular({tAire, hr, carga, falla, severidad, semilla})
FDD.diagnosticar(entrada, {ruido: true|false, semilla})
FDD.diagnosticarN(entrada, {ruido, semilla}, N) // N <= 6
FDD.sensores()   FDD.residuos()   FDD.clases()   FDD.banda()
FDD.version      FDD.equipo       FDD.motivos
```

### Parámetros de `simular()`

| parámetro | tipo | obligatorio | significado |
|---|---|---|---|
| `tAire` | número | sí | temperatura del aire a la entrada del condensador, °C |
| `carga` | número | sí | fracción de carga del edificio, 0 a 1 |
| `falla` | cadena | no (por omisión `"sano"`) | una de las once clases |
| `severidad` | número 0–1 | no (por omisión 0,55) | ignorado si `falla` es `"sano"` |
| `hr` | número | no (por omisión 80) | humedad relativa, %. Se valida pero **no cambia el resultado**: con condensador de aire la humedad no entra en el ciclo |
| `semilla` | entero | no (por omisión 0) | elige la realización de ruido: `semilla % 6` |

`diagnosticar()` acepta dos cosas: el objeto que devuelve `simular()` —y
entonces hereda todos sus rechazos— o un mapa suelto `{res_X: número}`, y
entonces solo comprueba que los once residuos sean finitos.

### Los cinco motivos de rechazo, con su texto exacto
| motivo | texto que devuelve el motor |
|---|---|
| `fuera_de_rango` | fuera del dominio de entrenamiento: el clasificador no vio ningún punto en esta región y un bosque aleatorio extrapola devolviendo la hoja más parecida con toda la confianza del mundo |
| `fuera_de_malla` | fuera de la malla: la consulta se sale más de un paso de nodo del dominio del mapa de operación y no hay estado que interpolar |
| `sin_estado_estacionario` | sin estado estacionario: el modelo físico no tiene solución en este punto, así que no hay residuos que clasificar |
| `residuos_no_disponibles` | sin residuos con ruido en este punto: la referencia sana del gemelo desafinado no converge en esta condición |
| `entrada_invalida` | entrada inválida: algún residuo no es un número finito |


### Ejemplos reales de entrada y salida

Todo lo que sigue es salida literal del motor, redondeada a cuatro decimales
para que quepa. Se genera con `src/gen_ejemplos_api.js`.

**`dominio()`**

```json
{
 "entrenamiento": {
  "tAire_C": [
   24,
   36
  ],
  "hr_pct": [
   60,
   95
  ],
  "carga": [
   0.4,
   1
  ],
  "fuente": "config/params.py RangosContorno: los mismos rangos del hipercubo latino con el que se generaron data/dataset_balanceado.parquet y data/dataset_prevalencia.parquet",
  "ejes_comprobados": [
   "T_amb_C",
   "Q_load_frac"
  ]
 },
 "malla": {
  "tAire_C": [
   24,
   36
  ],
  "carga": [
   0.28,
   1
  ],
  "nodos_tAire": [
   24,
   26,
   28,
   30,
   32,
   34,
   36
  ],
  "nodos_carga": [
   0.28,
   0.31,
   0.34,
   0.37,
   0.4,
   0.5,
   0.6,
   0.7,
   0.8,
   0.9,
   0.95,
   1
  ],
  "severidades": [
   0.15,
   0.35,
   0.55,
   0.75,
   0.95
  ],
  "margen_extrapolacion": {
   "tAire_C": [
    22,
    38
   ],
   "carga": [
    0.25,
    1.05
   ]
  },
  "hr_fija_pct": 80,
  "nota_hr": "Con condensador de aire la humedad no entra en el ciclo: la malla la fija al 80 % y `hr` se valida pero no cambia el resultado."
 },
 "clases": [
  "sano",
  "condensador_sucio",
  "incrustacion_evaporador",
  "caudal_agua_bajo",
  "carga_baja",
  "sobrecarga",
  "txv_restringida",
  "txv_sobrealimenta",
  "compresor_desgastado",
  "incondensables",
  "restriccion_linea_liquido"
 ],
 "n_realizaciones_ruido": 6,
 "ruido": {
  "semilla": 20261110,
  "factor_ruido": 1,
  "nivel_discrepancia": 0.05,
  "modo_discrepancia": "por_condicion"
 },
 "equipo": "Enfriadora de 100 TR con R-134a, simulada; no es el equipo del KFC.",
 "version": "1.0.1"
}
```

**`simular(...).estado`**

```json
{
 "regimen": "controlado",
 "interpolacion": "bilineal",
 "convergio": true,
 "ciclado": false,
 "capacidad_saturada": false,
 "retorno_liquido": false,
 "y_capacidad": 0.6037,
 "T_evaporacion_C": 5.3677,
 "T_condensacion_C": 43.4653,
 "T_condensacion_refrigerante_C": 43.4653,
 "T_liquido_C": 37.6955,
 "P_succion_kPa": 354.1507,
 "P_descarga_kPa": 1114.4165,
 "T_agua_entrada_C": 10.5006,
 "T_agua_salida_C": 7,
 "caudal_refrigerante_kg_s": 1.6167,
 "caudal_agua_kg_s": 16.8,
 "W_elec_W": 75055.9893,
 "Q_evaporador_W": 246179.5,
 "COP": 3.2799,
 "fraccion_marcha": 1,
 "desviacion_setpoint_K": 0,
 "fuera_de_entrenamiento": false,
 "extrapolado": false
}
```

**`simular(...).sensores[0] y [4]`**

```json
[
 {
  "clave": "P_suc",
  "nombre": "Presión de succión",
  "unidad": "psig",
  "ubicacion": "Línea de succión, a la entrada del compresor (manómetro de baja)",
  "medido": 36.6693,
  "sano_predicho": 36.6488,
  "desviacion": 0.0205,
  "sigma": 0.75,
  "fuera_del_ruido": false,
  "criterio_fuera_del_ruido": "|medido − sano| > 2σ del instrumento"
 },
 {
  "clave": "T_des",
  "nombre": "Temperatura de descarga",
  "unidad": "°C",
  "ubicacion": "Línea de descarga, a la salida del compresor",
  "medido": 66.9865,
  "sano_predicho": 62.9205,
  "desviacion": 4.066,
  "sigma": 0.25,
  "fuera_del_ruido": true,
  "criterio_fuera_del_ruido": "|medido − sano| > 2σ del instrumento"
 }
]
```

**`simular(...).residuos[0]`**

```json
{
 "clave": "res_SH_evap",
 "nombre": "Sobrecalentamiento en el evaporador",
 "unidad": "K",
 "banda_p95": 1.0305,
 "banda_sigma": 0.5226,
 "fuera_de_banda": false,
 "criterio_fuera_de_banda": "|residuo| > p95 del residuo en puntos sanos (1.0305 K); por encima de ahi el residuo ya no se explica por el ruido de instrumento",
 "formula_variable": "T_ev_out − T_rocío(P_suc)",
 "sensores": [
  "T_ev_out",
  "P_suc"
 ],
 "con_ruido": -0.3153,
 "sin_ruido": -0.1228,
 "signo_esperado": null,
 "signo_observado": -1,
 "coincide": null,
 "caracteristico": false
}
```

**`simular(...).residuosMapa`**

```json
{
 "res_SH_evap": -0.3153,
 "res_SH_total": -0.2648,
 "res_SC": 0.2545,
 "res_SH_des": 2.9284,
 "res_rp": 0.1989,
 "res_COP": -0.4473,
 "res_kW_TR": 0.13,
 "res_approach_ev": -0.1684,
 "res_dT_agua_ev": 0.1358,
 "res_split_cond": 3.0677,
 "res_dT_air_cd": 1.3454
}
```

**`simular(...).avisos`**

```json
[]
```

**`diagnosticar(...).diagnostico (sin por_clase, que repite lo mismo)`**

```json
{
 "clase": "condensador_sucio",
 "clase_nombre": "Condensador sucio",
 "clase_id": 1,
 "confianza": 0.99,
 "probabilidades": [
  0,
  0.99,
  0,
  0,
  0,
  0,
  0,
  0,
  0.01,
  0,
  0
 ],
 "votos": [
  0,
  99,
  0,
  0,
  0,
  0,
  0,
  0,
  1,
  0,
  0
 ],
 "n_arboles": 100,
 "nota_confianza": "`confianza` es la probabilidad de la clase ganadora, es decir la MEDIA de las distribuciones de clase de los 100 árboles, igual que RandomForestClassifier.predict_proba. NO es la fracción de votos: un árbol que termina en una hoja impura aporta su distribución completa, no un voto entero. `votos` sí son votos duros (el argmax de cada árbol) y suman 100."
}
```

**`diagnosticar(...).diagnostico.por_clase`**

```json
{
 "sano": {
  "probabilidad": 0,
  "votos": 0,
  "nombre": "Máquina sana"
 },
 "condensador_sucio": {
  "probabilidad": 0.99,
  "votos": 99,
  "nombre": "Condensador sucio"
 },
 "incrustacion_evaporador": {
  "probabilidad": 0,
  "votos": 0,
  "nombre": "Incrustación en el evaporador"
 },
 "caudal_agua_bajo": {
  "probabilidad": 0,
  "votos": 0,
  "nombre": "Caudal de agua bajo"
 },
 "carga_baja": {
  "probabilidad": 0,
  "votos": 0,
  "nombre": "Carga baja de refrigerante"
 },
 "sobrecarga": {
  "probabilidad": 0,
  "votos": 0,
  "nombre": "Sobrecarga de refrigerante"
 },
 "txv_restringida": {
  "probabilidad": 0,
  "votos": 0,
  "nombre": "Válvula de expansión restringida"
 },
 "txv_sobrealimenta": {
  "probabilidad": 0,
  "votos": 0,
  "nombre": "Válvula de expansión sobrealimentando"
 },
 "compresor_desgastado": {
  "probabilidad": 0.01,
  "votos": 1,
  "nombre": "Compresor desgastado"
 },
 "incondensables": {
  "probabilidad": 0,
  "votos": 0,
  "nombre": "Incondensables en el condensador"
 },
 "restriccion_linea_liquido": {
  "probabilidad": 0,
  "votos": 0,
  "nombre": "Restricción en la línea de líquido"
 }
}
```

**`rechazo por dominio: simular(carga 0,30).rechazo`**

```json
{
 "motivo": "fuera_de_rango",
 "texto": "fuera del dominio de entrenamiento: el clasificador no vio ningún punto en esta región y un bosque aleatorio extrapola devolviendo la hoja más parecida con toda la confianza del mundo",
 "detalle": {
  "ejes": [
   {
    "eje": "carga",
    "valor": 0.3,
    "rango": [
     0.4,
     1
    ]
   }
  ]
 }
}
```

**`y lo que devuelve diagnosticar() con ese objeto`**

```json
{
 "diagnostico": null,
 "rechazo": {
  "motivo": "fuera_de_rango",
  "texto": "fuera del dominio de entrenamiento: el clasificador no vio ningún punto en esta región y un bosque aleatorio extrapola devolviendo la hoja más parecida con toda la confianza del mundo",
  "detalle": {
   "ejes": [
    {
     "eje": "carga",
     "valor": 0.3,
     "rango": [
      0.4,
      1
     ]
    }
   ]
  }
 }
}
```

**`rechazo por malla: simular(48 °C).rechazo`**

```json
{
 "motivo": "fuera_de_malla",
 "texto": "fuera de la malla: la consulta se sale más de un paso de nodo del dominio del mapa de operación y no hay estado que interpolar",
 "detalle": {
  "margen_tAire_C": [
   22,
   38
  ],
  "margen_carga": [
   0.25,
   1.05
  ]
 }
}
```

**`diagnosticarN(..., 5)`**

```json
{
 "N": 5,
 "lecturas": [
  {
   "realizacion": 0,
   "clase": "incrustacion_evaporador",
   "clase_nombre": "Incrustación en el evaporador",
   "confianza": 0.6633,
   "votos": [
    18,
    0,
    77,
    1,
    0,
    0,
    2,
    1,
    0,
    0,
    1
   ]
  },
  {
   "realizacion": 1,
   "clase": "restriccion_linea_liquido",
   "clase_nombre": "Restricción en la línea de líquido",
   "confianza": 0.3786,
   "votos": [
    11,
    0,
    3,
    0,
    0,
    28,
    16,
    0,
    0,
    4,
    38
   ]
  },
  {
   "realizacion": 2,
   "clase": "incrustacion_evaporador",
   "clase_nombre": "Incrustación en el evaporador",
   "confianza": 0.322,
   "votos": [
    38,
    0,
    43,
    0,
    0,
    7,
    4,
    7,
    0,
    0,
    1
   ]
  },
  {
   "realizacion": 3,
   "clase": "sano",
   "clase_nombre": "Máquina sana",
   "confianza": 0.2637,
   "votos": [
    50,
    1,
    0,
    0,
    0,
    19,
    29,
    0,
    0,
    0,
    1
   ]
  },
  {
   "realizacion": 4,
   "clase": "sano",
   "clase_nombre": "Máquina sana",
   "confianza": 0.3243,
   "votos": [
    79,
    0,
    10,
    0,
    0,
    2,
    7,
    0,
    0,
    0,
    2
   ]
  }
 ],
 "coinciden": false,
 "decision": null,
 "decision_nombre": null,
 "conteo_por_clase": {
  "incrustacion_evaporador": 2,
  "restriccion_linea_liquido": 1,
  "sano": 2
 },
 "rechazo": null,
 "politica": "se emite diagnóstico solo si las 5 lecturas coinciden en la misma clase; si no, no se emite (se mantiene la observación)",
 "realizacion_inicial": 0,
 "nota": "las 5 lecturas son 5 realizaciones de ruido del mismo punto, empezando en la que marca la semilla (0) y avanzando en círculo. La lectura 1 coincide con diagnosticar() a esa semilla. Máximo 6."
}
```
## 5. b) y c) Residuos, sensores y ruido

Un residuo es `valor medido − valor que predice el gemelo sano en el mismo
contorno`. Importante para el 3D: los residuos **no** se calculan sobre las
medidas crudas, sino sobre variables **derivadas** (sobrecalentamiento,
subenfriamiento, COP…). Por eso `res_SC` no es «la diferencia del sensor de
subenfriamiento»: no hay tal sensor, se arma con `P_des` y `T_liq`.

### b) Los once residuos

| residuo | variable derivada | fórmula | unidad | sensores que lo forman | ubicación física de esos sensores |
|---|---|---|---|---|---|
| `res_SH_evap` | Sobrecalentamiento en el evaporador | T_ev_out − T_rocío(P_suc) | K | `T_ev_out`, `P_suc` | Salida del evaporador, junto al bulbo de la válvula de expansión · Línea de succión, a la entrada del compresor (manómetro de baja) |
| `res_SH_total` | Sobrecalentamiento total en la succión | T_suc − T_rocío(P_suc) | K | `T_suc`, `P_suc` | Línea de succión, a la entrada del compresor · Línea de succión, a la entrada del compresor (manómetro de baja) |
| `res_SC` | Subenfriamiento | T_burbuja(P_des) − T_liq | K | `P_des`, `T_liq` | Línea de descarga, a la salida del compresor (manómetro de alta) · Línea de líquido, aguas abajo del filtro deshidratador |
| `res_SH_des` | Sobrecalentamiento de descarga | T_des − T_rocío(P_des) | K | `T_des`, `P_des` | Línea de descarga, a la salida del compresor · Línea de descarga, a la salida del compresor (manómetro de alta) |
| `res_rp` | Relación de presiones | P_des / P_suc (absolutas) | — | `P_des`, `P_suc` | Línea de descarga, a la salida del compresor (manómetro de alta) · Línea de succión, a la entrada del compresor (manómetro de baja) |
| `res_COP` | Coeficiente de desempeño del sistema | Q_evaporador / W_elec | — | `V_agua_ev`, `T_agua_in_ev`, `T_agua_out_ev`, `W_elec` | Tubería de agua del evaporador (caudalímetro de abrazadera) · Entrada de agua al evaporador: retorno del edificio · Salida de agua del evaporador: suministro al edificio · Tablero de alimentación del compresor (analizador de redes) |
| `res_kW_TR` | Consumo específico | (W_elec/1000) / (Q_evaporador/3516,85) | kW/TR | `V_agua_ev`, `T_agua_in_ev`, `T_agua_out_ev`, `W_elec` | Tubería de agua del evaporador (caudalímetro de abrazadera) · Entrada de agua al evaporador: retorno del edificio · Salida de agua del evaporador: suministro al edificio · Tablero de alimentación del compresor (analizador de redes) |
| `res_approach_ev` | Approach del evaporador | T_agua_out_ev − T_rocío(P_suc) | K | `T_agua_out_ev`, `P_suc` | Salida de agua del evaporador: suministro al edificio · Línea de succión, a la entrada del compresor (manómetro de baja) |
| `res_dT_agua_ev` | Salto de temperatura del agua en el evaporador | T_agua_in_ev − T_agua_out_ev | K | `T_agua_in_ev`, `T_agua_out_ev` | Entrada de agua al evaporador: retorno del edificio · Salida de agua del evaporador: suministro al edificio |
| `res_split_cond` | Split del condensador | T_burbuja(P_des) − T_air_in_cd | K | `P_des`, `T_air_in_cd` | Línea de descarga, a la salida del compresor (manómetro de alta) · Entrada de aire al condensador, antes del serpentín |
| `res_dT_air_cd` | Salto de temperatura del aire en el condensador | T_air_out_cd − T_air_in_cd | K | `T_air_out_cd`, `T_air_in_cd` | Salida de aire del condensador, después del ventilador · Entrada de aire al condensador, antes del serpentín |

### c) Los trece sensores, su ruido y dónde van montados

| sensor | magnitud | unidad | σ de ruido | ubicación física |
|---|---|---|---|---|
| `P_suc` | Presión de succión | psig | 0,75 psig (absoluta) | Línea de succión, a la entrada del compresor (manómetro de baja) |
| `P_des` | Presión de descarga | psig | 1,25 psig (absoluta) | Línea de descarga, a la salida del compresor (manómetro de alta) |
| `T_ev_out` | Temperatura a la salida del evaporador | °C | 0,25 °C (absoluta) | Salida del evaporador, junto al bulbo de la válvula de expansión |
| `T_suc` | Temperatura de succión | °C | 0,25 °C (absoluta) | Línea de succión, a la entrada del compresor |
| `T_des` | Temperatura de descarga | °C | 0,25 °C (absoluta) | Línea de descarga, a la salida del compresor |
| `T_liq` | Temperatura de la línea de líquido | °C | 0,25 °C (absoluta) | Línea de líquido, aguas abajo del filtro deshidratador |
| `I_avg` | Corriente media de línea | A | 0,75 % de la lectura | Alimentación eléctrica del compresor (pinza sobre una fase) |
| `W_elec` | Potencia eléctrica activa | W | 0,50 % de la lectura | Tablero de alimentación del compresor (analizador de redes) |
| `T_agua_in_ev` | Agua de retorno al evaporador | °C | 0,1 °C (absoluta) | Entrada de agua al evaporador: retorno del edificio |
| `T_agua_out_ev` | Agua de suministro del evaporador | °C | 0,1 °C (absoluta) | Salida de agua del evaporador: suministro al edificio |
| `V_agua_ev` | Caudal de agua del evaporador | kg/s | 1,00 % de la lectura | Tubería de agua del evaporador (caudalímetro de abrazadera) |
| `T_air_in_cd` | Aire de entrada al condensador | °C | 0,15 °C (absoluta) | Entrada de aire al condensador, antes del serpentín |
| `T_air_out_cd` | Aire de salida del condensador | °C | 0,15 °C (absoluta) | Salida de aire del condensador, después del ventilador |

### Banda de ruido por residuo (puntos sanos)

Medida sobre los 56 nodos sanos del dominio × 6 realizaciones = 336 muestras. En un punto sano el
residuo limpio es **exactamente cero**, así que esto es solo ruido de instrumento
propagado más desafinación del gemelo. Fuente: `src/bundle_3d.py:banda_ruido()`.

| residuo | unidad | media | σ | p95 de \|r\| | máx \|r\| |
|---|---|---|---|---|---|
| `res_SH_evap` | K | 0,0180 | 0,5226 | 1,0305 | 1,5505 |
| `res_SH_total` | K | 0,0040 | 0,4985 | 0,9685 | 1,7342 |
| `res_SC` | K | -0,0020 | 0,4088 | 0,7783 | 1,2020 |
| `res_SH_des` | K | -0,0369 | 1,1198 | 2,0018 | 2,7698 |
| `res_rp` | — | 0,0015 | 0,0592 | 0,1136 | 0,1805 |
| `res_COP` | — | 0,0150 | 0,1898 | 0,3929 | 0,6881 |
| `res_kW_TR` | kW/TR | -0,0015 | 0,0535 | 0,1054 | 0,2038 |
| `res_approach_ev` | K | 0,0130 | 0,4489 | 0,8769 | 1,3904 |
| `res_dT_agua_ev` | K | 0,0124 | 0,1740 | 0,3442 | 0,5930 |
| `res_split_cond` | K | -0,0018 | 0,4423 | 0,8458 | 1,3478 |
| `res_dT_air_cd` | K | -0,0070 | 0,3449 | 0,6905 | 0,9547 |

**Cómo usar la banda de ruido en el 3D.** Para encender la flecha de un residuo,
compárese `|residuo|` con su `p95`. Por encima de ahí el residuo ya no se
explica por el ruido del instrumento. El motor ya lo hace: cada residuo que
devuelve `simular()` trae `banda_p95`, `banda_sigma` y `fuera_de_banda`. No es
un umbral inventado: es la dispersión medida en puntos sanos, donde el residuo
limpio es exactamente cero y por tanto lo único que queda es ruido.

Para los **sensores** el criterio es otro y más simple, porque ahí sí hay medida
directa: `fuera_del_ruido` es `|medido − sano_predicho| > 2σ` del instrumento.

---

## 6. d) `simular()` devuelve medido y sano predicho por cada sensor

Cada entrada de `simular().sensores` trae las dos cifras, para que el 3D pueda
rotular «lo que marca» y «lo que debería marcar» en el mismo punto:

| campo | qué es |
|---|---|
| `medido` | lo que marca el sensor en la máquina degradada, con la severidad pedida |
| `sano_predicho` | lo que el gemelo sano predice para ese mismo contorno |
| `desviacion` | `medido − sano_predicho` |
| `sigma` | σ del instrumento, ya resuelta a unidad física si es relativa |
| `fuera_del_ruido` | `|desviacion| > 2σ` |
| `nombre`, `unidad`, `ubicacion` | para el rótulo |

En un punto sano las trece desviaciones son exactamente 0, lo cual es la
comprobación de que el gemelo y la planta son el mismo modelo cuando no hay
degradación.

---

## 7. e) y f) Las once clases y sus firmas
### e) Las once clases

| clase | nombre en pantalla | componente | parámetro degradado | residuo característico | origen en el código |
|---|---|---|---|---|---|
| `sano` | Máquina sana | — | ninguno | `—` | `src/fallas.py:88-91` |
| `condensador_sucio` | Condensador sucio | Condensador (serpentín y ventiladores) | UA_cd ×(1−0,45f) y caudal de aire ×(1−0,25f) | `res_split_cond` | `src/fallas.py:99` |
| `incrustacion_evaporador` | Incrustación en el evaporador | Evaporador (lado agua) | UA_ev ×(1−0,40f) | `res_approach_ev` | `src/fallas.py:110` |
| `caudal_agua_bajo` | Caudal de agua bajo | Bomba y circuito de agua helada | caudal de agua ×(1−0,40f) | `res_dT_agua_ev` | `src/fallas.py:115` |
| `carga_baja` | Carga baja de refrigerante | Inventario de refrigerante | K_v ×(1−0,35f) y ΔSC = −0,85·f·SC_nom | `res_SC` | `src/fallas.py:130` |
| `sobrecarga` | Sobrecarga de refrigerante | Inventario de refrigerante | ΔSC = +2,0f y UA_cd ×(1−0,20f) | `res_SC` | `src/fallas.py:146` |
| `txv_restringida` | Válvula de expansión restringida | Válvula de expansión termostática | K_v ×(1−0,20f) | `res_SH_evap` | `src/fallas.py:174` |
| `txv_sobrealimenta` | Válvula de expansión sobrealimentando | Válvula de expansión termostática (bulbo) | apertura base sube y la ganancia del lazo cae a cero | `res_SH_evap` | `src/fallas.py:180` |
| `compresor_desgastado` | Compresor desgastado | Compresor | η_v ×(1−0,30f) y η_s ×(1−0,25f) | `res_SH_des` | `src/fallas.py:184` |
| `incondensables` | Incondensables en el condensador | Condensador (lado alta) | P_des ×(1+0,15f) | `res_split_cond` | `src/fallas.py:190` |
| `restriccion_linea_liquido` | Restricción en la línea de líquido | Línea de líquido y filtro deshidratador | ΔP_línea = 0,45f·(P_cond−P_suc), con flasheo | `res_SH_evap` | `src/fallas.py:210` |

### f) Tabla de signos esperados

+1 el residuo sube, −1 baja, 0 no se mueve de forma apreciable, celda vacía = sin
signo predicho para esa clase. Verificada SIN ruido y en todo el dominio por
`tests/test_firmas.py`.

| clase | `SH_evap` | `SH_total` | `SC` | `SH_des` | `rp` | `COP` | `kW_TR` | `approach_ev` | `dT_agua_ev` | `split_cond` | `dT_air_cd` |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `sano` |  |  |  |  |  |  |  |  |  |  |  |
| `condensador_sucio` |  |  | +1 |  | +1 | −1 | +1 |  |  | +1 | +1 |
| `incrustacion_evaporador` |  |  |  |  | +1 | −1 |  | +1 | 0 |  |  |
| `caudal_agua_bajo` |  |  |  |  |  |  |  |  | +1 |  |  |
| `carga_baja` | +1 | +1 | −1 |  |  | −1 |  |  |  |  |  |
| `sobrecarga` | −1 |  | +1 |  |  | −1 |  |  |  | +1 |  |
| `txv_restringida` | +1 | +1 |  | +1 | +1 | −1 |  | +1 |  |  |  |
| `txv_sobrealimenta` | −1 | −1 |  | −1 | −1 | +1 |  | −1 |  |  |  |
| `compresor_desgastado` |  |  |  | +1 |  | −1 | +1 |  |  |  |  |
| `incondensables` |  |  | +1 |  | +1 | −1 |  |  |  | +1 | 0 |
| `restriccion_linea_liquido` | +1 | +1 |  | +1 |  |  |  | +1 |  |  |  |

`f` es la severidad, de 0 a 1. La columna «origen en el código» apunta a la
línea de `src/fallas.py` donde se aplica la degradación, que es la fuente de la
firma.

**De dónde sale la tabla de signos.** No está escrita a mano: sale de
`firmas_esperadas(topologia)` en `src/fallas.py`, y la verifica
`tests/test_firmas.py` recorriendo todo el dominio **sin ruido**. Una celda
vacía significa que para esa clase no hay signo predicho para ese residuo, no
que valga cero: con ruido cualquier residuo se mueve en ambos sentidos.

---

## 8. g) Los votos de los 100 árboles, y qué es exactamente «confianza»

`diagnosticar()` devuelve los once conteos, no solo la clase ganadora:

| campo | qué es | suma |
|---|---|---|
| `votos` | **votos duros**: cuántos de los 100 árboles tienen esa clase como su argmax | exactamente 100 |
| `probabilidades` | media de las distribuciones de clase de los 100 árboles | 1,0 |
| `por_clase` | lo mismo indexado por nombre de clase, con el nombre en pantalla | — |
| `confianza` | `probabilidades[clase ganadora]` | — |

**La aclaración que pidió el expositor: `confianza` NO es la fracción de votos.** Es
la media de las distribuciones de clase de los 100 árboles, que es exactamente
lo que devuelve `RandomForestClassifier.predict_proba` de scikit-learn. La
diferencia es real y se ve en los números: un árbol que acaba en una hoja
**pura** aporta 1,0 a una sola clase y se comporta como un voto; un árbol que
acaba en una hoja **impura** reparte su aporte entre varias clases, así que
contribuye una fracción a cada una en vez de un voto entero.

En el ejemplo del §4, los votos son 99 y 1 y las probabilidades 0,99 y 0,01, que
coinciden porque ahí casi todas las hojas son puras. No tiene por qué pasar: en
los casos de severidad baja, donde las hojas son impuras, `confianza` y la
fracción de votos se separan. **Para el 3D: si se quiere rotular «99 de 100
árboles», úsese `votos`. Si se quiere rotular «confianza 0,99», úsese
`confianza`, y no se diga que son árboles.**

Un aviso sobre cómo leer la confianza en voz alta: es la concordancia interna
del bosque, no una probabilidad de que el diagnóstico sea correcto. El escenario
1 del §9 da confianza 0,3385 a un diagnóstico equivocado y el escenario 2 da
1,0000 a uno correcto; pero también hay casos de confianza alta y diagnóstico
equivocado. La confianza ordena, no certifica.

---

## 9. h) Los seis escenarios

Cada uno se eligió aplicando una **regla escrita en `src/gen_escenarios.js`** a
un barrido completo de 16 716 casos del dominio de entrenamiento (7
temperaturas × 8 cargas × 11 clases × 5 severidades × 6 realizaciones, menos
los rechazados). Ninguno se escogió a dedo y ningún número de
`fdd-escenarios.js` está escrito a mano.


| # | escenario | entradas | lo que devuelve | regla con la que se eligió |
|---|---|---|---|---|
| 1 | Máquina sana en el punto nominal | T=30 °C, carga 0,70, `sano`, semilla 0 | `restriccion_linea_liquido` · confianza 0,3385 · **se equivoca** (verdad: `sano`)<br>N3: **no emite**<br>N6: **no emite** | punto fijo de referencia: 30 °C y carga 0,70, el mismo con el que el informe da la tabla de dibujo de la enfriadora. No se elige por métrica. |
| 2 | Condensador sucio, severidad moderada | T=26 °C, carga 0,80, `condensador_sucio`, sev. 0,55, semilla 5 | `condensador_sucio` · confianza 1,0000 · acierta<br>N3: `condensador_sucio`<br>N6: `condensador_sucio` | mediana de confianza entre los 336 casos de clase `condensador_sucio` con severidad 0.55 que el bosque acierta dentro del dominio de entrenamiento. |
| 3 | Defecto incipiente que el ruido esconde | T=32 °C, carga 1,00, `condensador_sucio`, sev. 0,15, semilla 5 | `sano` · confianza 0,3230 · **se equivoca** (verdad: `condensador_sucio`) | mediana de confianza entre los 2525 casos de severidad 0.15 que el bosque NO acierta dentro del dominio de entrenamiento. |
| 4 | El mismo punto, con residuos limpios | T=32 °C, carga 1,00, `condensador_sucio`, sev. 0,15, semilla 5, **sin ruido** | `condensador_sucio` · confianza 0,7214 · acierta | mismas entradas que `incipiente_con_ruido`, diagnosticado con ruido:false. Aísla el efecto del ruido de instrumento: no es otro defecto. |
| 5 | Carga 0,30: el motor se niega | T=30 °C, carga 0,30, `condensador_sucio`, sev. 0,55, semilla 0 | **se niega**: `fuera_de_rango` | carga 0,30, por debajo del límite inferior del dominio de entrenamiento (0.4). Elegida para que el 3D pueda mostrar la negativa. |
| 6 | Persistencia: seis lecturas que no se ponen de acuerdo | T=24 °C, carga 1,00, `sobrecarga`, sev. 0,15, semilla 0 | `incrustacion_evaporador` · confianza 0,6633 · **se equivoca** (verdad: `sobrecarga`)<br>N3: **no emite**<br>N5: **no emite**<br>N6: **no emite** | mediana de confianza media entre los 746 puntos donde las 6 realizaciones de ruido dan más de una clase Y la lectura 0 se equivoca. |


### Un hallazgo que hay que contar antes de la sustentación

El escenario 1 es la máquina **sana** en el punto nominal, y con una sola
lectura ruidosa el motor dice `restriccion_linea_liquido` con confianza 0,3385.
Está equivocado. No es un fallo del escenario ni una mala elección de punto: lo
medí sobre toda la malla y es sistemático.

| clase `sano`, 56 nodos del dominio × 6 realizaciones = 336 lecturas | acierto |
|---|---|
| con residuos **limpios** | 336 / 336 = **1,0000** |
| con residuos **con ruido** | 198 / 336 = **0,5893** |

Cuando se equivoca, lo que dice es casi siempre `txv_restringida` (74 de las
138 veces), después `incrustacion_evaporador` (24) y `sobrecarga` (11).

**Por qué pasa.** En un punto sano el residuo limpio es exactamente cero, así
que la señal es nula y lo único que el bosque tiene delante es ruido. Con
σ(`res_SH_des`) = 1,1198 K y σ(`res_SH_evap`) = 0,5226 K, un sorteo desafortunado
pone cuatro de los once residuos por encima de su p95 —es lo que pasa en el
escenario 1— y el bosque lee eso como una firma de avería.

**El 1,0000 con residuos limpios no es mérito, y no hay que presentarlo como
tal.** Un vector de once ceros es la definición de «sano»; el bosque tiene una
hoja pura justo ahí. Lo apunto porque el expositor pidió tratar toda métrica
demasiado buena como alarma: la busqué, y la explicación es estructural, no hay
fuga de datos. El F1 de la clase `sano` en la prueba balanceada es 0,4333, que
es la cifra honesta de lo difícil que es esta clase.

**Qué hacer en la sustentación.** Para esto existe la persistencia, y conviene
enseñarlo en ese orden: en el punto nominal sano, `diagnosticarN` con N = 3 y
N = 6 **no emite diagnóstico**, porque las lecturas discrepan. El motor calla en
vez de inventar una avería. Esa es la respuesta correcta y es el argumento del
escenario 1: una lectura suelta de una máquina sana no es fiable, y el sistema
está construido para no actuar sobre ella. Los números del estudio de
persistencia del informe lo respaldan: con N = 1 la tasa de falsa alarma es
0,3604; con N = 3 baja a 0,0817 y la precisión de la orden sube a 0,9448; con
N = 5, falsa alarma 0,0334 y precisión 0,9919, a cambio de cobertura (de 0,7727
a 0,6054).

**Recomendación concreta para el 3D: no mostrar nunca una clase a partir de una
sola lectura.** Llamar a `diagnosticarN(sim, {}, 3)` como mínimo, y cuando
devuelva `decision: null`, rotular «sin diagnóstico: las lecturas discrepan» en
lugar de una avería.

---

## 10. i) Datos para dibujar la enfriadora

### Componentes

| componente | qué dibujar | de dónde sale |
|---|---|---|
| Refrigerante | R-134a | `config/params.py: refrigerante` |
| Capacidad nominal | 100 TR (351 685 W) | `config/params.py: Q_nom` |
| Compresor | **de tornillo**, con válvula deslizante de capacidad; 3,80 L/rev, 49,2 rev/s (≈ 2 950 rpm); capacidad mínima 25 % | `V_disp`, `N_rev`, `y_min` |
| Condensador | **enfriado por aire**: serpentín + ventiladores, 39,20 kg/s de aire | `topologia: chiller_cond_aire`, `m_a_cd` |
| Evaporador | **de agua** (chiller): carcasa y tubos, 16,80 kg/s de agua helada | `topologia`, `m_w_ev` |
| Válvula de expansión | **termostática (TXV)** con bulbo a la salida del evaporador, apertura nominal 75 %, sobrecalentamiento objetivo 5 K | `K_v_valvula`, `a_nom`, `SH_objetivo` |
| Circuito de agua | retorno del edificio → evaporador → suministro a 7 °C, salto nominal 5 K (12 → 7 °C) | `T_agua_sup_sp`, `dT_agua_nom` |
| Alimentación | 480 V, factor de potencia 0,88; auxiliares 8 000 W | `tension_linea`, `fp`, `W_aux` |

Los cuatro estados del ciclo para el diagrama: **1** succión (salida del
evaporador / entrada al compresor), **2** descarga (salida del compresor),
**3** líquido (salida del condensador), **4** entrada al evaporador (salida de
la válvula).

### Punto sano de referencia

| magnitud | valor | unidad | de dónde sale |
|---|---|---|---|
| Presión de succión | 36,6488 | psig | sensor `P_suc` de la malla |
| Presión de descarga | 133,0088 | psig | sensor `P_des` de la malla |
| Presión de succión (abs) | 354,0 | kPa | estado del ciclo, `P1_kPa` |
| Presión de descarga (abs) | 1018,4 | kPa | estado del ciclo, `P2_kPa` |
| Temperatura de evaporación | 5,36 | °C | estado del ciclo, `T4_C` |
| Temperatura de condensación | 40,07 | °C | saturación del R-134a a P_descarga, CoolProp, campo `T_cond_sat_C` |
| Temperatura de condensación del refrigerante | 40,07 | °C | la que resuelve el solver, campo `T_cond_ref_C`. Igual a la anterior salvo en `incondensables` |
| Temperatura del líquido | 34,81 | °C | sensor `T_liq`, campo `T3_C`. **La versión 1.0.0 rotulaba ESTE valor como condensación** |
| Approach del condensador al aire | 10,07 | K | T_condensación − tAire. Con el valor equivocado daba 4,81 K, que ningún condensador de aire da |
| Agua helada, entrada | 10,50 | °C | sensor `T_agua_in_ev` |
| Agua helada, salida | 7,00 | °C | sensor `T_agua_out_ev` (consigna 7,0) |
| Caudal de agua helada | 16,80 | kg/s | `m_w_ev` de `config/params.py` |
| Aire al condensador, entrada | 30,0 | °C | entrada `tAire` |
| Aire al condensador, salida | 37,80 | °C | sensor `T_air_out_cd` |
| Temperatura de descarga | 62,92 | °C | sensor `T_des` |
| Temperatura de líquido | 34,81 | °C | sensor `T_liq` |
| Caudal de refrigerante | 1,572 | kg/s | estado del ciclo, `m_r` |
| Potencia eléctrica | 68544 | W | sensor `W_elec` |
| Corriente media | 93,7 | A | sensor `I_avg` |
| Capacidad frigorífica | 246180 | W | estado del ciclo, `Q_L_W` |
| COP | 3,592 | — | estado del ciclo, `COP` |
| Capacidad del compresor | 0,582 | — | estado del ciclo, `y_capacidad` |

Obtenido con `FDD.simular({tAire: 30, hr: 80, carga: 0.70, falla: "sano"})`.
Las presiones de sensor van en **psig** (es lo que lee un manómetro de
servicio); las del estado del ciclo en **kPa absolutos**. Las dos son
coherentes, y aquí va la cuenta bien hecha —la versión 1.0.0 de este informe
cogía el valor de la **succión** para comprobar la **descarga**:

| | psig × 6,894757 + 101,325 | estado del ciclo | diferencia |
|---|---|---|---|
| succión | 36,6488 → **354,01 kPa** | 354,0099 kPa | 0,0003 kPa |
| descarga | 133,0088 → **1 018,39 kPa** | 1 018,3886 kPa | 0,0003 kPa |

Las dos diferencias son redondeo del psig a cuatro decimales, no desacuerdo.

---

## 11. j) Dominio, y cómo están marcados los nodos problemáticos

| eje | dominio de entrenamiento | malla precalculada | margen hasta el rechazo duro |
|---|---|---|---|
| temperatura del aire | 24 – 36 °C | 24 – 36 °C | 22 – 38 °C |
| carga | 0,40 – 1,00 | 0,28 – 1,00 | 0,25 – 1,05 |
| humedad relativa | 60 – 95 % | fija al 80 % | no aplica |

Nodos de temperatura: 24, 26, 28, 30, 32, 34, 36 °C.  
Nodos de carga: 0,28, 0,31, 0,34, 0,37, 0,40, 0,50, 0,60, 0,70, 0,80, 0,90, 0,95, 1,00.  
Severidades: 0,15, 0,35, 0,55, 0,75, 0,95.


### Las marcas que trae `simular().estado`

| marca | qué significa | qué hace el motor |
|---|---|---|
| `convergio: false` | el modelo físico no tiene solución en ese punto | **rechaza** con `sin_estado_estacionario` |
| `ciclado: true` | la máquina no sostiene la consigna y cicla; la fracción de marcha no es fiable (defecto (c)) | avisa; y como todos caen en carga < 0,40, **rechaza** además por `fuera_de_rango` |
| `capacidad_saturada: true` | a plena capacidad sin alcanzar la consigna | avisa, no rechaza |
| `retorno_liquido: true` | evaporador sobrealimentado, llega líquido al compresor | avisa, no rechaza |
| `extrapolado: true` | la consulta cayó fuera de la malla pero dentro del margen | avisa, no rechaza por sí mismo |
| `fuera_de_entrenamiento: true` | fuera del dominio del clasificador | **rechaza** con `fuera_de_rango` |

Recuento sobre los 4 284 nodos alcanzables:

| | nodos | dentro del dominio de entrenamiento | cubiertos por un rechazo |
|---|---|---|---|
| `ciclado = 1` | 567 | 0 | 567 / 567 |
| `convergio = 0` | 189 | 70 | 189 / 189 (los 70 por `sin_estado_estacionario`) |

Los 70 nodos sin convergencia que caen dentro del dominio están repartidos por
todas las cargas; no forman una zona. Quedan cubiertos por un rechazo distinto
al de dominio, y por eso hacen falta los dos.

---

## 12. k) Rendimiento y tamaños

Medido en Chromium bajo `file://`, media de 200 llamadas (`prueba.html`):

| | `<script src>` | en línea |
|---|---|---|
| `simular()` | 0,018 ms | 0,019 ms |
| `diagnosticar()` | **0,006 ms** | 0,007 ms |
| carga completa de la página | 233 ms | 326 ms |

El presupuesto era 100 ms para `diagnosticar()`; sobra factor 16 000. Lo que
cuesta es la **carga inicial**: 233 ms para leer y parsear 9,04 MB. Para el 3D:
cargar los `.js` una vez al arrancar, no por escenario.

| archivo | bytes | MB |
|---|---|---|
| `fdd-modelo.js` | 8 996 107 | 9,00 |
| `fdd-motor.js` | 24 005 | 0,02 |
| `fdd-escenarios.js` | 8 972 | 0,01 |
| `prueba.html` | 10 504 | 0,01 |
| `prueba_en_linea.html` | 9 039 672 | 9,04 |
| `INFORME_FDD_PRESENTACION.md` | 63 541 | 0,06 |
| `LEEME.txt` | 2 932 | 0,00 |
| **total de la carpeta** | **18 145 733** | **18,15** |

Nota sobre el tamaño: en el plan estimé ~7,9 MB para `fdd-modelo.js` y salieron
**9,00 MB**, un 14 % más. La diferencia son las 6 realizaciones de ruido (la
malla pasó de 4,4 a 5,34 MB), los 13 campos `sano_*`, los dos campos de
temperatura de condensación de la 1.0.1 y el bloque de metadatos.
Si hiciera falta recortar, el camino es bajar de 6 a 3 realizaciones (−0,9 MB
aproximadamente), al coste de que `diagnosticarN` se limite a N = 3.

### Qué se calcula en vivo y qué viene precalculado

Esto conviene tenerlo claro para no prometer en la sustentación algo que el
motor no hace.

**En vivo, en el navegador:** la interpolación entre nodos (bilineal o vecino
más próximo), la elección de la realización de ruido, el recorrido de los 100
árboles y el recuento de votos, y las comprobaciones de dominio, de malla y de
estado estacionario.

**Precalculado en Python, viaja dentro de `fdd-modelo.js`:** todo el estado
termodinámico —presiones, temperaturas, caudales, COP—, resuelto con CoolProp y
scipy; los once residuos limpios; las seis realizaciones con ruido; y lo que el
gemelo sano predice para cada sensor.

Dicho sin rodeos: **el motor no simula termodinámica en el navegador.**
Interpola un mapa de 4 284 estados ya resueltos y clasifica. Fuera de ese mapa
se niega a responder. La equivalencia Python↔JavaScript del bosque está
verificada bit a bit: 100 % idéntica, diferencia máxima 0,000e+00.

---

## 13. l) Commits y salida de las pruebas

| | |
|---|---|
| Rama | `claude/fdd-random-forest-audit-gjehhl` |
| Commit de la 1.0.0 | `673de3a` |
| Commit de la 1.0.1 | `4375d284308c9fb42a21f4075049fd201605502c` |
| Modelo, sin comprimir | `resultados/modelo_rf.joblib`, 69 941 924 bytes, SHA-256 `27fb5066…0ec1` (fuera del repositorio) |
| Modelo, en la rama | `resultados/modelo_rf.joblib.xz`, 44 787 148 bytes, SHA-256 `ed222d8d…f7af` |
| Bosque | 100 árboles, profundidad máxima 16, 96 202 nodos, 48 151 hojas |
| Semilla maestra | 20260902 · semilla del ruido de malla 20261110 |

Scripts que generan la entrega, todos reproducibles:

| script | qué produce |
|---|---|
| `src/bundle_3d.py` | `fdd-modelo.js` |
| `src/gen_escenarios.js` | `fdd-escenarios.js` |
| `src/gen_prueba_en_linea.py` | `prueba_en_linea.html` |
| `src/gen_tablas_informe.js` | las tablas de datos de este informe |
| `src/prueba_defectos.js` | la prueba de los cuatro defectos del §1 |
| `src/comprimir_modelo.py` | `resultados/modelo_rf.joblib.xz` |
| `src/descomprimir_modelo.py` | el `.joblib` de vuelta, en un clon limpio |
| `src/reunir_modelo.py` | reúne las piezas, si alguna vez hiciera falta partirlo |
| `src/verificar_modelo.py` | la comprobación de `resultados/VERIFICAR_MODELO.md` |

### Suite completa de Python

```
........................................................................ [ 33%]
........................................................................ [ 67%]
.....................................................................    [100%]
=============================== warnings summary ===============================
tests/test_exportador.py::test_el_conjunto_evaluado_es_el_completo
tests/test_exportador.py::test_el_conjunto_evaluado_es_el_completo
  sklearn/utils/validation.py:2827: UserWarning: X does not have valid feature
  names, but RandomForestClassifier was fitted with feature names
-- Docs: https://docs.pytest.org/en/stable/how-to/capture-warnings.html
213 passed, 2 warnings in 144.68s (0:02:24)
```

### Prueba de los cuatro defectos (`node src/prueba_defectos.js`)

```
DEFECTO (a) — buscarCelda saturaba en el borde sin avisar de extrapolación.
  Antes: una consulta a 40 °C devolvía el valor de 36 °C como si fuera válido.
   OK  36,5 °C (dentro del margen) avisa  obtenido=true
   OK  36,5 °C marca extrapolado  obtenido=true
   OK  36,5 °C se niega por dominio  obtenido="fuera_de_rango"
   OK  48 °C (fuera del margen) no devuelve estado  obtenido=null
   OK  48 °C se niega por malla  obtenido="fuera_de_malla"
  => CORREGIDO: nunca se sirve un borde en silencio.

DEFECTO (b) — diagnosticar() usaba UN solo sorteo de ruido fijo de la malla.
  Antes: res_ruidoso_* era una única realización; dos lecturas del mismo
  punto daban siempre lo mismo, así que la persistencia no existía.
   OK  6 realizaciones distintas  obtenido=6
      res_SH_evap por realización: 0.4303  -0.7795  0.2299  -0.0842  0.4726  0.4781
   OK  semilla 0 y 6 dan la misma (semilla % 6)  obtenido=0.4303
   OK  semilla 13 -> realización 1  obtenido=1
   OK  diagnosticarN(6) usa las 6  obtenido=6
   OK  diagnosticarN topa en 6  obtenido=6
  => CORREGIDO: 6 realizaciones por nodo, elegidas por `semilla % 6`.

DEFECTO (c) — guarda de capacidad: 519 nodos marcados `ciclado`.
  NO corregido, por decisión del proyecto: exige tocar src/ciclo.py.
  Causa raíz: en src/ciclo.py:571-581 la bandera `ciclado` se pone ANTES
  del reintento a y_min, y el reintento se rechaza porque
  _lado_secundario deriva T_ret = T_sp + Q_load/c_ev, un supuesto de
  consigna que no puede cumplirse mientras la máquina cicla:
  residuo_controlado ~ 1e-12 frente a r2(y_min) ~ 5e-2, y la aceptación
  pide < 1e-4.  Mitigación: esos nodos quedan todos por debajo de
  carga 0,40, o sea fuera del dominio de entrenamiento, y el motor se
  niega allí antes de clasificar. Se comprueba que la valla aguanta:
   OK  nodos `ciclado` cubiertos por un rechazo  obtenido="567/567"
      nodos ciclados que el motor dejaría clasificar: 0
      traza de tres de ellos (todos con carga < 0,40):
        T=24 °C  carga=0.28  fracción_marcha=1  rechazo=fuera_de_rango
        T=24 °C  carga=0.31  fracción_marcha=1  rechazo=fuera_de_rango
        T=24 °C  carga=0.34  fracción_marcha=1  rechazo=fuera_de_rango
  => DOCUMENTADO Y CERCADO, no corregido.

DEFECTO (d) — ¿el muestreo LHS de entrenamiento incluyó cargas < 0,40?
  Respuesta: NO. El dominio de entrenamiento declarado es carga
  [0.4, 1], fuente config/params.py RangosContorno: los mismos rangos del hipercubo latino con el que se generaron data/dataset_balanceado.parquet y data/dataset_prevalencia.parquet.
  La malla SÍ baja a 0.28 para poder dibujar la zona,
  pero el clasificador nunca vio nada por debajo de 0.4.
  Nodos de malla por debajo del dominio: 0.28, 0.31, 0.34, 0.37
   OK  todas las cargas < 0,40 se niegan por `fuera_de_rango`  obtenido=true
  => CORREGIDO: el motor se niega en toda la franja no entrenada.

TODAS LAS COMPROBACIONES PASAN
```

### Verificación del modelo comprimido (`python -m src.verificar_modelo --con-i4`)

```
=== 1. el bosque, bit a bit ===
  1a. arrays internos de los árboles
      modelo               100 de 100 árboles idénticos
      modelo_balanceado    100 de 100 árboles idénticos
  1b. predict_proba con n_jobs=1 (orden de suma fijo)
      modelo               prueba balanceada  IDÉNTICO  máx |dif| 0.000e+00
      modelo               prevalencia        IDÉNTICO  máx |dif| 0.000e+00
      modelo_balanceado    prueba balanceada  IDÉNTICO  máx |dif| 0.000e+00
      modelo_balanceado    prevalencia        IDÉNTICO  máx |dif| 0.000e+00
  1c. modelo original, dos llamadas con n_jobs=-1: difiere  máx |dif| 3.331e-16

=== 2. las seis cifras, desde el comprimido ===
  F1 macro, prueba balanceada    0.7542799882  esperado 0.7542799882  dif 0.0e+00  OK
  exactitud, prueba balanceada   0.7376064096  esperado 0.7376064096  dif 0.0e+00  OK
  F1 macro, prevalencia          0.5835489759  esperado 0.5835489759  dif 0.0e+00  OK
  detección incipiente           0.6950819672  esperado 0.6950819672  dif 0.0e+00  OK
  diagnóstico incipiente         0.4770491803  esperado 0.4770491803  dif 0.0e+00  OK

=== 3. tabla I.4 de persistencia, desde el comprimido ===
   N  falsa alarma   falla perdida   precisión orden   cobertura
   1  0.360374  0.121080  0.473104  0.772741   OK
   2  0.154827  0.185967  0.834378  0.702266   OK
   3  0.081714  0.217324  0.944840  0.659423   OK
   5  0.033368  0.263893  0.991862  0.605402   OK

TODO COINCIDE
```

### Prueba de aceptación en Chromium

`prueba.html` y `prueba_en_linea.html`, las dos: **59 de 59 comprobaciones
correctas**, sin errores de consola, sin desborde horizontal a 390 px. Las 53
comprobaciones son, por cada escenario, la clase, la confianza a cuatro
decimales, que los votos sumen 100, los once conteos de votos, los residuos
fuera de banda, los resultados sin ruido y las decisiones de persistencia; más
los invariantes del motor (100 árboles, 11 clases, 11 residuos, 13 sensores, 6
realizaciones, los dos rangos de dominio, el rechazo de un residuo `NaN` y que
la semilla 13 dé la realización 1); más el tiempo de `diagnosticar()`.

---

## 14. Limitaciones, dichas claro

1. **La clase `sano` acierta 0,5893 con una sola lectura ruidosa** (§9). Es la
   limitación más importante para el demo. Mitigación: usar `diagnosticarN`
   con N ≥ 3 y aceptar que el motor calle.
2. **El defecto (c) no está corregido** (§1): 567 nodos con fracción de marcha
   no fiable, cercados por estar todos fuera del dominio de entrenamiento.
3. **El modelo es estacionario.** No representa arranques, ciclado ni deshielos
   (anexo I del informe). El arranque matutino del local es de carga alta por
   la masa térmica acumulada de noche, y eso queda fuera de lo que este modelo
   puede decir. Corregir el ciclado no lo habilitaría.
4. **Defecto incipiente: diagnóstico 0,4770.** A severidad 0,15 el motor acierta
   la clase menos de la mitad de las veces, aunque detecte que algo pasa el
   0,6951 de las veces. Los escenarios 3 y 4 lo muestran.
5. **Tres clases son débiles en prevalencia realista:** `txv_restringida`
   (F1 0,1983), `sobrecarga` (0,2246) y `txv_sobrealimenta` (0,2685). Con 28
   casos de soporte, `txv_sobrealimenta` tiene un intervalo muy ancho.
6. **La humedad relativa no hace nada.** Con condensador de aire no entra en el
   ciclo; `hr` se valida y se ignora. Si el levantamiento de campo encuentra
   condensador de agua con torre, esto cambia.
7. **El equipo simulado no es el del KFC.** Es una enfriadora de agua de 100 TR
   con R-134a y condensador de aire. El sitio de estudio tiene un congelador de
   expansión directa con R-404A. La física no se reescribió para ese equipo.
8. **A.5 sigue abierto:** la malla guarda 6 realizaciones de ruido por nodo,
   pero `consultar()` solo expone la 0 por la vía directa; las otras cinco se
   alcanzan por `semilla`. No afecta a ningún resultado.
9. **`sensores[].medido` NO lleva ruido, y `fuera_del_ruido` tampoco sirve
   para encender nada.** Los campos `med_*` salen de la malla limpia: son
   idénticos en las seis semillas. Y `fuera_del_ruido` compara `medido` con
   `sano_predicho`, los dos sin ruido, así que en un punto sano la diferencia es
   exactamente 0 y **no enciende ningún sensor**, mientras el clasificador está
   viendo cuatro residuos fuera de banda. En el caso incipiente pasa lo
   contrario: enciende seis sensores y el modelo dice `sano`.

   **Lo que el clasificador ve son los once residuos CON ruido**
   (`residuos[].con_ruido` y su `fuera_de_banda`), no los sensores. Quien
   construya una interfaz no debe presentar `sensores[].medido` como «lo que
   marca el sensor»: para encender un sensor, úsense los `residuos[].sensores`
   de los residuos que tengan `fuera_de_banda = true`. Se deja así, sin cambiar
   la API, porque el motor está congelado; queda documentado aquí.
10. **`predict_proba` con `n_jobs=-1` no es reproducible en el último bit**
   (hasta 3,3e-16 entre dos llamadas al mismo modelo), por el orden de la suma
   entre hilos. No mueve ninguna cifra; se comprueba con `n_jobs=1`.
11. **`V_agua_ev` está en kg/s con un nombre volumétrico.** Defecto de
   nomenclatura, no de cálculo; no se corrige para no romper la equivalencia
   bit a bit con el modelo entrenado.

---

## 15. El motor queda congelado

Con la entrega de `FDD_para_3D.zip`, la API, los datos y los seis escenarios
quedan fijos. Si hace falta cambiar algo, se entrega un zip nuevo con versión
nueva (`FDD_DATOS.version`, hoy `1.0.1`) y se dice qué cambió. El modelo 3D
puede construirse contra esta versión sin miedo a que se mueva debajo.

**Enfriadora de 100 TR con R-134a, simulada; no es el equipo del KFC.**
