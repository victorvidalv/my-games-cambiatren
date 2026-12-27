/** Puerta de entrada del audio. El navegador solo permite sonar después del primer toque. */
import { createMixer } from './synth.js';
import { createPlayer } from './music.js';
import { createScenery } from './scenery.js';
import { createRails, stereo } from './rails.js';
import { TRAIN } from './train.js';
import { FX } from './fx.js';

const KEY = 'cambiavia.sonido', OPEN = 18000;
let rails, priority, scenery = null, arrival = null;

// Si se pulsa ¡Vamos! enseguida, la descarga de vapor no tapa la salida.
function fadeArrival() {
  if (!arrival) return;
  arrival.gain.setTargetAtTime(0, ctx.currentTime, 0.025);
  arrival = null;
}
let ctx = null, mix = null, player = null, veil = null, swell = null, theme = null, soft = false;
let prefs = { music: true, fx: true, musicLevel: 80, trains: 80, nature: 85 };
try { prefs = { ...prefs, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { /* sin guardado */ }

function apply() {
  if (!ctx) return;
  player.play(prefs.music && prefs.musicLevel > 0 ? theme : null);
  const t = ctx.currentTime;
  mix.music.gain.setTargetAtTime((soft ? .2 : .55) * prefs.musicLevel / 80, t, .1);
  mix.trains.gain.setTargetAtTime(prefs.fx ? prefs.trains / 100 : 0, t, .04);
  mix.nature.gain.setTargetAtTime(prefs.fx ? prefs.nature / 100 : 0, t, .04);
  mix.fx.gain.setTargetAtTime(prefs.fx ? .9 : 0, t, .04);
}
export const audioPrefs = () => ({ ...prefs });
export function setAudioPref(name, on) {
  prefs[name] = on;
  if (!prefs.fx) { scenery?.stop(); scenery?.station(false); fadeArrival(); }
  try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch { /* sin guardado */ }
  apply();
}
/** Tema del nivel; con `quiet` suena más bajo (menú y pausa). */
export function music(level, quiet = false) { scenery?.station(false); fadeArrival(); theme = level; soft = quiet; apply(); }
export function railEvent(game, event, tall) {
  if (prefs.fx && ctx?.state === 'running') rails.event(game, event, tall);
}
export function landscapeAudio(scene, game, tall) {
  if (!scene) scenery?.stop();
  else if (prefs.fx && ctx?.state === 'running') {
    scenery.tick(scene);
    rails.tick(game, tall);
  }
}
export function fx(name, options = {}) {
  if (!prefs.fx || ctx?.state !== 'running') return;
  if (name === 'depart' && scenery.play('engine')) return;
  if (['rescueCall', 'last', 'ghostEnter', 'miss'].includes(name)) {
    const t = ctx.currentTime, g = priority.gain;
    g.cancelScheduledValues(t);
    g.setTargetAtTime(.72, t, .025);
    g.setTargetAtTime(1, t + .48, .24);
  }
  if (name === 'rescueCall') {
    if (options.who) scenery.call(options.who, options.pan);
    scenery.duck();
    FX.rescueCall(ctx, stereo(ctx, mix.fx, options.pan ?? 0), ctx.currentTime + .005, options);
    return;
  }
  if (name === 'animal') return scenery.animal(options.kind);
  if (['last', 'miss', 'brake', 'green', 'swap', 'streak', 'close', 'rescueSaved', 'ghostEnter'].includes(name)) scenery.duck();
  if (name === 'leaving' || name === 'arriving') fadeArrival();
  if (name === 'arriving') {
    arrival = ctx.createGain();
    arrival.connect(mix.trains);
  }
  if (name === 'arriving' || name === 'leaving') scenery.station(name === 'arriving');
  const out = Object.hasOwn(TRAIN, name) || name === 'depart' ? mix.trains : mix.fx;
  FX[name](ctx, name === 'arriving' ? arrival : out, ctx.currentTime + 0.005, options);
}
/** Semáforo en rojo: la música queda lejos y apagada. En verde vuelve de golpe, un poco más fuerte, y se asienta. */
export function hush(on) {
  if (!ctx) return;
  const t = ctx.currentTime, f = veil.frequency, g = swell.gain;
  f.cancelScheduledValues(t); g.cancelScheduledValues(t);
  f.setTargetAtTime(on ? 380 : OPEN, t, on ? 0.09 : 0.05);
  g.setTargetAtTime(on ? 0.6 : 1.35, t, on ? 0.12 : 0.03);
  if (!on) g.setTargetAtTime(1, t + 0.5, 0.7);
}
/** Últimos trenes del nivel: la música empuja más. */
export const drive = (on) => player?.drive(on);
function unlock() {
  try {
    if (!ctx) {
      ctx = new AudioContext({ latencyHint: 'interactive' });
      mix = createMixer(ctx);
      scenery = createScenery(ctx, mix.nature, mix.trains);
      rails = createRails(ctx, mix.trains);
      // La música pasa por un velo que se cierra con el semáforo en rojo y se abre en verde.
      veil = ctx.createBiquadFilter(); veil.type = 'lowpass'; veil.frequency.value = OPEN; swell = ctx.createGain();
      priority = ctx.createGain();
      veil.connect(swell).connect(priority).connect(mix.music);
      player = createPlayer(ctx, veil);
      apply();
    }
    if (ctx.state !== 'running' && !document.hidden) ctx.resume();
  } catch { /* sin audio disponible: el juego sigue igual */ }
}
for (const ev of ['pointerdown', 'pointerup', 'keydown']) document.addEventListener(ev, unlock, { capture: true });
document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });
