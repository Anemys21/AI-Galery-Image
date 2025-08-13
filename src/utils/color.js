// Utilitaires couleur: extraction couleur dominante et conversions

export function getDominantColorFromImage(imgEl, sampleStep = 8) {
  try {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const w = Math.max(1, Math.min(256, imgEl.naturalWidth));
    const h = Math.max(1, Math.min(256, imgEl.naturalHeight));
    canvas.width = w; canvas.height = h;
    ctx.drawImage(imgEl, 0, 0, w, h);
    const data = ctx.getImageData(0, 0, w, h).data;
    let r = 0, g = 0, b = 0, c = 0;
    for (let y = 0; y < h; y += sampleStep) {
      for (let x = 0; x < w; x += sampleStep) {
        const i = (y * w + x) * 4;
        const a = data[i + 3];
        if (a < 32) continue;
        r += data[i + 0];
        g += data[i + 1];
        b += data[i + 2];
        c++;
      }
    }
    if (!c) return '#888888';
    return rgbToHex(Math.round(r / c), Math.round(g / c), Math.round(b / c));
  } catch {
    return '#888888';
  }
}

export function rgbToHex(r, g, b) {
  const toHex = (n) => n.toString(16).padStart(2, '0');
  return `#${toHex(clamp01(n255(r)))}${toHex(clamp01(n255(g)))}${toHex(clamp01(n255(b)))}`;
}

export function hexToRgb(hex) {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!m) return { r: 136, g: 136, b: 136 };
  return { r: parseInt(m[1], 16), g: parseInt(m[2], 16), b: parseInt(m[3], 16) };
}

export function colorDistance(hexA, hexB) {
  const a = hexToRgb(hexA), b = hexToRgb(hexB);
  const dr = a.r - b.r, dg = a.g - b.g, db = a.b - b.b;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

function clamp01(n) { return Math.max(0, Math.min(255, Math.round(n))); }
function n255(n) { return Math.max(0, Math.min(255, n)); }


