"""Escribe resultados/modelo_rf.joblib a partir del .xz versionado.

Los scripts del proyecto (`src.modelo`, `src.exportador_web`,
`src.figuras_informe`, `src.persistencia`, `tests/test_exportador.py`) cargan
`resultados/modelo_rf.joblib`. En la rama solo viaja el `.xz`, así que en un
clon limpio hay que escribir el .joblib una vez antes de correr nada de eso.

Uso:  python -m src.descomprimir_modelo
"""
from __future__ import annotations

from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
DIR_RES = RAIZ / "resultados"
COMPRIMIDO = DIR_RES / "modelo_rf.joblib.xz"
DESTINO = DIR_RES / "modelo_rf.joblib"


def main() -> int:
    import joblib

    if not COMPRIMIDO.exists():
        piezas = sorted(DIR_RES.glob("modelo_rf.joblib.xz.*"))
        if piezas:
            print("el comprimido está partido: corre antes "
                  "`python -m src.reunir_modelo`")
            return 1
        print(f"falta {COMPRIMIDO.relative_to(RAIZ)}")
        return 1
    if DESTINO.exists():
        print(f"{DESTINO.name} ya existe ({DESTINO.stat().st_size:,} bytes); "
              "no se sobrescribe. Bórralo si quieres rehacerlo.")
        return 0
    print(f"cargando {COMPRIMIDO.name} ({COMPRIMIDO.stat().st_size:,} bytes)…")
    paquete = joblib.load(COMPRIMIDO)
    joblib.dump(paquete, DESTINO)
    print(f"escrito {DESTINO.name} ({DESTINO.stat().st_size:,} bytes)")
    print("comprueba con `python -m src.verificar_modelo`")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
