"""Reúne resultados/modelo_rf.joblib.xz desde sus piezas .000, .001, …

Solo hace falta si el comprimido pasó de 95 MB y hubo que partirlo.
Uso:  python -m src.reunir_modelo
"""
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
DIR_RES = RAIZ / "resultados"
DESTINO = DIR_RES / "modelo_rf.joblib.xz"


def main() -> int:
    piezas = sorted(DIR_RES.glob("modelo_rf.joblib.xz.*"))
    if not piezas:
        print("no hay piezas que reunir; el .xz debería estar completo")
        return 1
    with DESTINO.open("wb") as salida:
        for pieza in piezas:
            print(f"  + {pieza.name}  {pieza.stat().st_size:,} bytes")
            salida.write(pieza.read_bytes())
    print(f"  = {DESTINO.name}  {DESTINO.stat().st_size:,} bytes")
    print("comprueba con `python -m src.verificar_modelo`")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
