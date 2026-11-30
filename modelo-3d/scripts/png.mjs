// C10 · C3: lee un PNG (8 bits, RGB o RGBA, sin entrelazar), como los que da
// Playwright, para medir colores de una captura. Solo con zlib de Node.
import { inflateSync } from 'node:zlib';

export function leerPNG(buf) {
  let o = 8, ancho = 0, alto = 0, tipo = 0;
  const datos = [];
  while (o < buf.length) {
    const largo = buf.readUInt32BE(o), nombre = buf.toString('ascii', o + 4, o + 8);
    const cuerpo = buf.subarray(o + 8, o + 8 + largo);
    if (nombre === 'IHDR') {
      ancho = cuerpo.readUInt32BE(0); alto = cuerpo.readUInt32BE(4);
      if (cuerpo[8] !== 8 || cuerpo[12] !== 0) throw new Error('PNG no admitido');
      tipo = cuerpo[9];
    } else if (nombre === 'IDAT') datos.push(cuerpo);
    else if (nombre === 'IEND') break;
    o += 12 + largo;
  }
  const bpp = tipo === 6 ? 4 : 3;
  const crudo = inflateSync(Buffer.concat(datos));
  const fila = ancho * bpp;
  const px = Buffer.alloc(alto * fila);
  for (let y = 0; y < alto; y++) {
    const f = crudo[y * (fila + 1)];
    const ent = crudo.subarray(y * (fila + 1) + 1, (y + 1) * (fila + 1));
    for (let i = 0; i < fila; i++) {
      const a = i >= bpp ? px[y * fila + i - bpp] : 0;
      const b = y > 0 ? px[(y - 1) * fila + i] : 0;
      const c = (i >= bpp && y > 0) ? px[(y - 1) * fila + i - bpp] : 0;
      let v = ent[i];
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
        v += (pa <= pb && pa <= pc) ? a : (pb <= pc ? b : c); }
      px[y * fila + i] = v & 255;
    }
  }
  /** El color medio de un cuadrado de (2r+1)² píxeles, en «#rrggbb». */
  const color = (x, y, r = 2) => {
    let s = [0, 0, 0], n = 0;
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
      const X = Math.round(x) + i, Y = Math.round(y) + j;
      if (X < 0 || Y < 0 || X >= ancho || Y >= alto) continue;
      const k = Y * fila + X * bpp; s[0] += px[k]; s[1] += px[k + 1]; s[2] += px[k + 2]; n++;
    }
    return '#' + s.map(v => Math.round(v / n).toString(16).padStart(2, '0')).join('');
  };
  return { ancho, alto, color };
}
