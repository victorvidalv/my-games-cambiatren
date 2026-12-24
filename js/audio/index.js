/** Puerta de entrada del audio. El navegador solo permite sonar después del primer toque. */
import { createMixer } from './synth.js';
import { createPlayer } from './music.js';
import { FX } from './fx.js';

const KEY = 'cambiavia.sonido';
let ctx = null, mix = null, player = null, theme = null, soft = false;
let prefs = { music: true, fx: true };
try { prefs = { ...prefs, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { /* sin guardado */ }

function apply() {
  if (!ctx) return;
  player.play(prefs.music ? theme : null);
  mix.music.gain.setTargetAtTime(soft ? 0.2 : 0.55, ctx.currentTime, 0.2);
}
export const audioPrefs = () => ({ ...prefs });
export function setAudioPref(name, on) {
  prefs[name] = on;
  try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch { /* sin guardado */ }
  apply();
}
/** Tema del nivel; con `quiet` suena más bajo (menú y pausa). */
export function music(level, quiet = false) { theme = level; soft = quiet; apply(); }
export function fx(name, options = {}) {
  if (!prefs.fx || ctx?.state !== 'running') return;
  FX[name](ctx, mix.fx, ctx.currentTime + 0.005, options);
}
function unlock() {
  try {
    if (!ctx) {
      ctx = new AudioContext({ latencyHint: 'interactive' });
      mix = createMixer(ctx);
      player = createPlayer(ctx, mix.music);
      apply();
    }
    if (ctx.state !== 'running' && !document.hidden) ctx.resume();
  } catch { /* sin audio disponible: el juego sigue igual */ }
}
for (const ev of ['pointerdown', 'pointerup', 'keydown']) document.addEventListener(ev, unlock, { capture: true });
document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });
