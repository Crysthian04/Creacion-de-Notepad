"""Guarda resultados/modelo_rf.joblib comprimido, sin cambiar su contenido.

El modelo es el único sitio donde existe `modelo_balanceado` (class_weight
='balanced'), que es el que da el F1 de 0,5835 en prevalencia y la tabla I.4 de
persistencia. Si vive solo en el contenedor, se pierde. Comprimido con xz entra
en el repositorio sin Git LFS.

Uso:  python -m src.comprimir_modelo
"""
from __future__ import annotations

import hashlib
import sys
from pathlib import Path

import joblib

RAIZ = Path(__file__).resolve().parent.parent
ORIGINAL = RAIZ / "resultados" / "modelo_rf.joblib"
COMPRIMIDO = RAIZ / "resultados" / "modelo_rf.joblib.xz"
LIMITE_DURO = 95 * 1024 * 1024      # por debajo del tope de 100 MB de GitHub
TROZO = 45 * 1024 * 1024


def sha256(ruta: Path) -> str:
    h = hashlib.sha256()
    with ruta.open("rb") as f:
        for bloque in iter(lambda: f.read(1 << 20), b""):
            h.update(bloque)
    return h.hexdigest()


def main() -> int:
    if not ORIGINAL.exists():
        print(f"no existe {ORIGINAL}", file=sys.stderr)
        return 1
    n0 = ORIGINAL.stat().st_size
    print(f"original     {ORIGINAL.name}  {n0:,} bytes  ({n0 / 1e6:.1f} MB, "
          f"{n0 / 2**20:.1f} MiB)")
    print(f"             sha256 {sha256(ORIGINAL)}")

    print("cargando…")
    paquete = joblib.load(ORIGINAL)
    print(f"             claves: {sorted(paquete)}")
    print("comprimiendo con xz nivel 3 (tarda)…")
    joblib.dump(paquete, COMPRIMIDO, compress=("xz", 3))

    n1 = COMPRIMIDO.stat().st_size
    print(f"comprimido   {COMPRIMIDO.name}  {n1:,} bytes  ({n1 / 1e6:.1f} MB, "
          f"{n1 / 2**20:.1f} MiB)  — {100 * n1 / n0:.1f} % del original")
    print(f"             sha256 {sha256(COMPRIMIDO)}")

    if n1 > LIMITE_DURO:
        print(f"pasa de {LIMITE_DURO / 1e6:.0f} MB: partiendo en trozos de "
              f"{TROZO / 1e6:.0f} MB")
        datos = COMPRIMIDO.read_bytes()
        for i in range(0, len(datos), TROZO):
            pieza = COMPRIMIDO.with_suffix(COMPRIMIDO.suffix + f".{i // TROZO:03d}")
            pieza.write_bytes(datos[i:i + TROZO])
            print(f"             {pieza.name}  {pieza.stat().st_size:,} bytes  "
                  f"sha256 {sha256(pieza)}")
        COMPRIMIDO.unlink()
        print("             (se borra el .xz entero; usa src/reunir_modelo.py)")
    else:
        print(f"cabe de una pieza (por debajo de {LIMITE_DURO / 1e6:.0f} MB)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
