/** Cuánto se distinguen dos colores. */
// Diferencia entre dos colores (CIEDE2000), con la vista de cualquiera y como los ve alguien con daltonismo rojo-verde completo (Machado y otros, 2009).
const SIGHT = {
  comun: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
  protanopia: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  deuteranopia: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
};
const times = (m, v) => m.map((row) => row.reduce((sum, a, i) => sum + a * v[i], 0));
const linear = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
function lab(hex, sight) {
  const seen = times(SIGHT[sight], linear(hex)).map((c) => Math.min(1, Math.max(0, c)));
  const [x, y, z] = times([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]], seen).map((c, i) => c / [0.95047, 1, 1.08883][i]).map((t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116));
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
const RAD = Math.PI / 180;
export function apart(one, two, sight) {
  const [L1, a1, b1] = lab(one, sight), [L2, a2, b2] = lab(two, sight), mean = ((Math.hypot(a1, b1) + Math.hypot(a2, b2)) / 2) ** 7, G = 1.5 - 0.5 * Math.sqrt(mean / (mean + 25 ** 7));
  const c1 = Math.hypot(a1 * G, b1), c2 = Math.hypot(a2 * G, b2), hue = (a, b) => (Math.atan2(b, a * G) / RAD + 360) % 360, h1 = hue(a1, b1), h2 = hue(a2, b2);
  let turn = h2 - h1; if (turn > 180) turn -= 360; if (turn < -180) turn += 360;
  let h = (h1 + h2) / 2; if (Math.abs(h1 - h2) > 180) h += h < 180 ? 180 : -180;
  const L = (L1 + L2) / 2, c = (c1 + c2) / 2, T = 1 - 0.17 * Math.cos((h - 30) * RAD) + 0.24 * Math.cos(2 * h * RAD) + 0.32 * Math.cos((3 * h + 6) * RAD) - 0.2 * Math.cos((4 * h - 63) * RAD);
  const dL = (L2 - L1) / (1 + (0.015 * (L - 50) ** 2) / Math.sqrt(20 + (L - 50) ** 2)), dC = (c2 - c1) / (1 + 0.045 * c), dH = (2 * Math.sqrt(c1 * c2) * Math.sin((turn / 2) * RAD)) / (1 + 0.015 * c * T);
  const twist = -2 * Math.sqrt(c ** 7 / (c ** 7 + 25 ** 7)) * Math.sin(60 * Math.exp(-(((h - 275) / 25) ** 2)) * RAD);
  return Math.sqrt(dL ** 2 + dC ** 2 + dH ** 2 + twist * dC * dH);
}
