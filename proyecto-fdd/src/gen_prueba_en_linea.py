"""Genera entrega_3d/prueba_en_linea.html: prueba.html con los tres .js pegados.

El expositor pidió que prueba.html funcione de las dos formas. Esta es la segunda:
el mismo HTML, mismas comprobaciones, pero sin <script src>, para el caso en que
el modelo 3D pegue el motor dentro de un único archivo.
Uso:  python -m src.gen_prueba_en_linea
"""
from pathlib import Path

DIR = Path(__file__).resolve().parent.parent / "entrega_3d"
JS = ["fdd-modelo.js", "fdd-motor.js", "fdd-escenarios.js"]


def construir() -> Path:
    html = (DIR / "prueba.html").read_text(encoding="utf-8")
    viejo = "\n".join('<script src="%s"></script>' % f for f in JS)
    assert viejo in html, "no encuentro los tres <script src> en prueba.html"
    trozos = []
    for f in JS:
        texto = (DIR / f).read_text(encoding="utf-8")
        assert "</script" not in texto, f"{f} contiene `</script`"
        trozos.append("<script>\n// ===== %s pegado en línea =====\n%s\n</script>" % (f, texto))
    salida = DIR / "prueba_en_linea.html"
    salida.write_text(html.replace(viejo, "\n".join(trozos)), encoding="utf-8")
    print(f"  entrega_3d/{salida.name}  {salida.stat().st_size / 1e6:.2f} MB")
    return salida


if __name__ == "__main__":
    construir()
