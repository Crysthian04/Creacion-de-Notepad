"""Comprueba que el modelo comprimido es el mismo modelo que el original.

Tres niveles, de lo más estricto a lo más legible:
  1. `predict_proba` de los DOS modelos ("modelo" y "modelo_balanceado"), bit a
     bit, sobre la prueba balanceada y sobre la de prevalencia.
  2. las seis cifras del informe, recalculadas desde el comprimido.
  3. la tabla I.4 de persistencia (N = 1, 2, 3 y 5) desde el comprimido.

El nivel 1 es el que decide: si `predict_proba` coincide bit a bit, toda métrica
que se derive de él coincide por construcción. Los niveles 2 y 3 están para
poder leer los números.

Uso:  python -m src.verificar_modelo            (niveles 1 y 2)
      python -m src.verificar_modelo --con-i4   (añade el nivel 3, tarda)
"""
from __future__ import annotations

import hashlib
import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd

RAIZ = Path(__file__).resolve().parent.parent
DIR_RES = RAIZ / "resultados"
ORIGINAL = DIR_RES / "modelo_rf.joblib"
COMPRIMIDO = DIR_RES / "modelo_rf.joblib.xz"


def sha256(ruta: Path) -> str:
    h = hashlib.sha256()
    with ruta.open("rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            h.update(b)
    return h.hexdigest()


def _ruta_comprimida() -> Path:
    if COMPRIMIDO.exists():
        return COMPRIMIDO
    piezas = sorted(DIR_RES.glob("modelo_rf.joblib.xz.*"))
    if piezas:
        raise SystemExit("el modelo está partido en piezas: "
                         "corre antes `python -m src.reunir_modelo`")
    raise SystemExit(f"falta {COMPRIMIDO.relative_to(RAIZ)}")


def main(con_i4: bool = False) -> int:
    import joblib

    from config.params import SEMILLA_MAESTRA, ParametrosEquipo
    from src.calibracion import aplicar_calibracion
    from src.fallas import clases
    from src.features import construir_matriz_X
    from src.modelo import evaluar, particionar

    ruta_c = _ruta_comprimida()
    fallos: list[str] = []

    print("=== archivos ===")
    for r in (ORIGINAL, ruta_c):
        if r.exists():
            n = r.stat().st_size
            print(f"  {r.name:26s} {n:>12,} bytes  ({n / 1e6:7.1f} MB)  "
                  f"sha256 {sha256(r)}")
        else:
            print(f"  {r.name:26s} no está en este clon")

    print("\n=== versiones ===")
    import sklearn
    print(f"  Python       {sys.version.split()[0]}")
    print(f"  scikit-learn {sklearn.__version__}")
    print(f"  joblib       {joblib.__version__}")
    print(f"  numpy        {np.__version__}")

    print(f"\ncargando {ruta_c.name}…")
    comp = joblib.load(ruta_c)
    orig = joblib.load(ORIGINAL) if ORIGINAL.exists() else None
    print(f"  claves: {sorted(comp)}")

    # --- los conjuntos de prueba -------------------------------------------
    p = aplicar_calibracion(ParametrosEquipo())
    topo = p.topologia
    nombres = list(clases(topo))
    df_bal = pd.read_parquet(RAIZ / "data" / "dataset_balanceado.parquet")
    df_prev = pd.read_parquet(RAIZ / "data" / "dataset_prevalencia.parquet")
    part = particionar(df_bal, topo, SEMILLA_MAESTRA)
    X_te, y_te = part.sellado._X, np.asarray(part.sellado._y)
    extra_te = part.sellado._extra
    X_prev = construir_matriz_X(df_prev, topo)
    y_prev = np.asarray(df_prev["clase_id"])
    print(f"  prueba balanceada  {X_te.shape[0]:>6} filas")
    print(f"  prevalencia        {X_prev.shape[0]:>6} filas")

    # --- nivel 1: los árboles y predict_proba ------------------------------
    #
    # OJO con `n_jobs`. Con n_jobs=-1, scikit-learn acumula las distribuciones
    # de los árboles repartiendo el bosque entre hilos, y el ORDEN de esa suma
    # cambia de una llamada a otra. Resultado: el MISMO modelo, llamado dos
    # veces, ya difiere de sí mismo en 1 ULP (2,220e-16). No es la compresión:
    # es la suma en punto flotante. Por eso aquí se fuerza n_jobs=1, que da un
    # orden fijo y permite una comparación bit a bit de verdad. El JavaScript
    # acumula en ese mismo orden lineal, que es por lo que coincide exactamente.
    print("\n=== 1. el bosque, bit a bit ===")
    if orig is None:
        print("  no hay original en este clon: no se puede comparar (esto es lo "
              "normal para quien audita; usa el sha256 de arriba).")
    else:
        print("  1a. arrays internos de los árboles")
        for clave in ("modelo", "modelo_balanceado"):
            distintos = 0
            for t1, t2 in zip(orig[clave].estimators_, comp[clave].estimators_):
                for attr in ("threshold", "feature", "children_left",
                             "children_right", "value", "n_node_samples"):
                    if not np.array_equal(getattr(t1.tree_, attr),
                                          getattr(t2.tree_, attr)):
                        distintos += 1
                        break
            n = len(orig[clave].estimators_)
            print(f"      {clave:20s} {n - distintos} de {n} árboles idénticos "
                  f"(umbral, variable, hijos, valor y n_muestras)")
            if distintos:
                fallos.append(f"{clave}: {distintos} árboles difieren")

        print("  1b. predict_proba con n_jobs=1 (orden de suma fijo)")
        for clave in ("modelo", "modelo_balanceado"):
            jo, jc = orig[clave].n_jobs, comp[clave].n_jobs
            orig[clave].n_jobs = comp[clave].n_jobs = 1
            try:
                for nombre, X in (("prueba balanceada", X_te), ("prevalencia", X_prev)):
                    a = orig[clave].predict_proba(X)
                    b = comp[clave].predict_proba(X)
                    igual = np.array_equal(a, b)
                    dif = float(np.max(np.abs(a - b)))
                    print(f"      {clave:20s} {nombre:18s} "
                          f"{'IDÉNTICO' if igual else 'DIFIERE'}  máx |dif| {dif:.3e}")
                    if not igual:
                        fallos.append(f"predict_proba difiere: {clave} / {nombre}")
            finally:
                orig[clave].n_jobs, comp[clave].n_jobs = jo, jc

        print("  1c. el mismo modelo consigo mismo, con n_jobs=-1, para que se vea")
        print("      que el ULP no viene de la compresión:")
        m = orig["modelo"]
        j = m.n_jobs
        m.n_jobs = -1
        try:
            a, b = m.predict_proba(X_te), m.predict_proba(X_te)
            print(f"      modelo original, dos llamadas: "
                  f"{'idéntico' if np.array_equal(a, b) else 'difiere'}  "
                  f"máx |dif| {float(np.max(np.abs(a - b))):.3e}")
        finally:
            m.n_jobs = j

    # --- nivel 2: las seis cifras ------------------------------------------
    print("\n=== 2. las seis cifras, desde el comprimido ===")
    from src.figuras_informe import por_nivel_de_severidad

    res_bal = evaluar(comp["modelo"], X_te, y_te, "prueba_balanceada", nombres)
    res_prev = evaluar(comp["modelo_balanceado"], X_prev, y_prev,
                       "prevalencia_realista", nombres)
    niv = por_nivel_de_severidad(comp["modelo"], X_te, y_te, extra_te, nombres)
    # Dos ficheros, porque cada uno guarda una parte:
    #   resultados/metricas.json    <- lo que escribió el entrenamiento
    #   export_informe/metricas.json <- lo que escribió src.figuras_informe,
    #                                   que es donde está el desglose por nivel
    #                                   de severidad (0,6951 y 0,4770).
    guard = json.loads((DIR_RES / "metricas.json").read_text(encoding="utf-8"))
    g = guard["metricas"]
    ruta_inf = RAIZ / "export_informe" / "metricas.json"
    gn = (json.loads(ruta_inf.read_text(encoding="utf-8"))
          ["por_nivel_de_severidad"]["prueba_balanceada"]) if ruta_inf.exists() else None

    comprobaciones = [
        ("F1 macro, prueba balanceada", res_bal["f1_macro"], g["prueba_balanceada"]["f1_macro"]),
        ("exactitud, prueba balanceada", res_bal["exactitud_global"],
         g["prueba_balanceada"]["exactitud_global"]),
        ("F1 macro, prevalencia", res_prev["f1_macro"], g["prevalencia_realista"]["f1_macro"]),
    ]
    if gn is not None:
        comprobaciones += [
            ("detección incipiente", niv["incipiente"]["deteccion"],
             gn["incipiente"]["deteccion"]),
            ("diagnóstico incipiente", niv["incipiente"]["diagnostico"],
             gn["incipiente"]["diagnostico"]),
        ]
    else:
        print("  (falta export_informe/metricas.json: no se comprueba el desglose "
              "por nivel de severidad)")
    for nombre, obtenido, esperado in comprobaciones:
        d = abs(obtenido - esperado)
        ok = d <= 1e-12
        print(f"  {nombre:30s} {obtenido:.10f}  esperado {esperado:.10f}  "
              f"dif {d:.1e}  {'OK' if ok else 'FALLA'}")
        if not ok:
            fallos.append(f"{nombre}: {obtenido} != {esperado}")

    # --- nivel 3: tabla I.4 -------------------------------------------------
    if con_i4:
        print("\n=== 3. tabla I.4 de persistencia, desde el comprimido ===")
        from src.persistencia import (N_LECTURAS, evaluar_politicas,
                                      generar_lecturas)
        from config.params import N_MUESTRAS_PREVALENCIA

        df = generar_lecturas(p, SEMILLA_MAESTRA, N_MUESTRAS_PREVALENCIA,
                              N_LECTURAS, verbose=True)
        res = evaluar_politicas(df, comp["modelo_balanceado"], topo)
        gp = json.loads((DIR_RES / "persistencia.json").read_text(encoding="utf-8"))
        gpol = gp["politicas"] if "politicas" in gp else gp["valores"]["politicas"]
        print("   N  falsa alarma   falla perdida   precisión orden   cobertura")
        for N in (1, 2, 3, 5):
            t = res["politicas"][str(N)]
            e = gpol[str(N)]
            pares = [
                (t["deteccion"]["tasa_falsa_alarma"], e["deteccion"]["tasa_falsa_alarma"]),
                (t["deteccion"]["tasa_falla_perdida"], e["deteccion"]["tasa_falla_perdida"]),
                (t["diagnostico"]["precision_de_la_orden"],
                 e["diagnostico"]["precision_de_la_orden"]),
                (t["diagnostico"]["cobertura_sobre_fallas"],
                 e["diagnostico"]["cobertura_sobre_fallas"]),
            ]
            marca = "OK" if all(abs(a - b) <= 1e-12 for a, b in pares) else "FALLA"
            print(f"  {N:2d}  " + "  ".join(f"{a:.6f}" for a, _ in pares) + f"   {marca}")
            for i, (a, b) in enumerate(pares):
                if abs(a - b) > 1e-12:
                    fallos.append(f"tabla I.4 N={N} columna {i}: {a} != {b}")

    print("\n" + ("TODO COINCIDE" if not fallos else f"{len(fallos)} DIFERENCIAS:"))
    for f in fallos:
        print("  - " + f)
    return 0 if not fallos else 1


if __name__ == "__main__":
    raise SystemExit(main(con_i4="--con-i4" in sys.argv))
