/**
 * Los logros: qué hay que hacer, qué medalla dan y qué diseño desbloquean. Aquí no hay nada de la pantalla (ver js/ui/awards.js).
 * Cada uno se calcula mirando lo guardado (ver js/app/storage.js), así quien ya jugaba recibe los que se pueden comprobar.
 * `value` es cuánto se lleva y `goal`, cuánto hace falta. Un logro ganado no se pierde.
 */
import { MAPS, MODES } from './levels.js';
import { best as dayBest } from './daily.js';

const LAST = MAPS.length - 1;
const records = (all, mode) => all[mode] ?? {};
const passed = (all, mode, level) => (records(all, mode)[level]?.passed || (level === LAST && all.cima?.[mode] != null) ? 1 : 0);
/** Corazones perdidos, la mejor vez, al pasar ese nivel subiendo desde el 1. Una subida completa sirve también para los niveles de más abajo. */
const lostAt = (all, mode, level) => Math.min(all.tramo?.[mode]?.[level] ?? Infinity, all.cima?.[mode] ?? Infinity);
const golden = (all, mode) => Object.values(records(all, mode)).filter((r) => r.lost === 0).length;
/** Trenes bien llevados. Antes de que se contaran, al menos los de los récords. */
export const totalTrains = (all) => Math.max(all.suma?.trenes ?? 0, Object.keys(MODES).flatMap((m) => Object.values(records(all, m))).reduce((sum, r) => sum + (r.trains ?? 0), 0));
const sum = (key) => (all) => all.suma?.[key] ?? 0;
const kinds = (key) => (all) => Object.keys(all.suma?.[key] ?? {}).length;
const days = (ok) => (all) => dayBest(all.diario).filter(ok).length;

/** Los ocho de cada modo. */
const ofMode = (mode, prizes) => {
  const { label } = MODES[mode], [p5, p10, end, clean5, one10, one, perfect, gold] = prizes;
  const make = (id, icon, medal, name, text, value, prize, goal = 1) => ({ id: `${mode}-${id}`, group: label, icon, medal, name, text, value, goal, prize });
  return [
    make('5', 'flag', 'bronce', 'Primeras vías', `Pasa el nivel 5 de ${label}.`, (a) => passed(a, mode, 4), p5),
    make('10', 'flag', 'bronce', 'Media torre', `Pasa el nivel 10 de ${label}.`, (a) => passed(a, mode, 9), p10),
    make('fin', 'flag', 'plata', `Torre ${label}`, `Termina los 15 niveles de ${label}.`, (a) => passed(a, mode, LAST), end),
    make('5-sin', 'heart', 'bronce', 'Partida limpia', `Desde el nivel 1, pasa el 5 de ${label} sin perder vidas.`, (a) => +(lostAt(a, mode, 4) === 0), clean5),
    make('10-una', 'heart', 'plata', 'Buen pulso', `Desde el nivel 1, pasa el 10 de ${label} perdiendo una vida como máximo.`, (a) => +(lostAt(a, mode, 9) <= 1), one10),
    make('fin-una', 'heart', 'oro', 'Casi perfecta', `Termina ${label} perdiendo una vida como máximo.`, (a) => +((a.cima?.[mode] ?? Infinity) <= 1), one),
    make('perfecta', 'star', 'oro', 'Subida perfecta', `Termina ${label} sin perder ninguna vida.`, (a) => +(a.cima?.[mode] === 0), perfect),
    make('dorada', 'star', 'oro', 'Torre dorada', `Consigue el corazón dorado en los 15 niveles de ${label}.`, (a) => golden(a, mode), gold, MAPS.length),
  ];
};
const via = (name) => ({ kind: 'via', name }), tren = (name) => ({ kind: 'tren', name }), estacion = (name) => ({ kind: 'estacion', name }), color = (name) => ({ kind: 'color', name });
const make = (group, icon) => (id, medal, name, text, goal, value, prize) => ({ id, group, icon, medal, name, text, goal, value, prize });
const skill = make('Destreza', 'bolt'), trip = make('Viaje del día', 'calendar'), often = make('Constancia', 'train'), rescue = make('Rescates y paisajes', 'hand');

export const AWARDS = [
  ...ofMode('normal', [via('menta'), tren('franja'), estacion('banderines'), estacion('flores'), null, via('nieve'), color('lima'), tren('estrella')]),
  ...ofMode('dificil', [via('rosada'), null, tren('banderas'), estacion('toldo'), null, via('ladrillo'), color('lila'), estacion('campana')]),
  ...ofMode('experto', [estacion('faroles'), null, tren('bronce'), null, null, via('trigo'), tren('real'), estacion('gala')]),
  skill('racha-25', 'bronce', 'En racha', 'Lleva 25 trenes seguidos sin fallar.', 25, sum('racha')),
  skill('racha-75', 'plata', 'Imparable', 'Lleva 75 trenes seguidos sin fallar.', 75, sum('racha')),
  skill('racha-200', 'oro', 'Leyenda de la vía', 'Lleva 200 trenes seguidos sin fallar.', 200, sum('racha')),
  skill('justo-10', 'bronce', 'Por un pelo', 'Logra 10 veces un «¡Justo!».', 10, sum('justos')),
  skill('justo-100', 'plata', 'Reflejos de gato', 'Logra 100 veces un «¡Justo!».', 100, sum('justos')),
  skill('sin-freno', 'plata', 'Sin frenos', 'Pasa 10 niveles con semáforo sin usarlo.', 10, sum('sinSemaforo')),
  trip('viaje-1', 'bronce', 'Buen viaje', 'Completa un viaje del día.', 1, days((d) => d.passed)),
  trip('viaje-7', 'plata', 'Pasajero frecuente', 'Completa el viaje del día en 7 días distintos.', 7, days((d) => d.passed), via('cielo')),
  trip('viaje-30', 'oro', 'Un mes a bordo', 'Completa el viaje del día en 30 días distintos.', 30, days((d) => d.passed)),
  trip('viaje-limpio', 'plata', 'Viaje redondo', 'Completa un viaje del día sin perder vidas.', 1, days((d) => d.passed && !d.lost)),
  trip('viaje-limpio-10', 'oro', 'Diez viajes redondos', 'Completa 10 viajes del día sin perder vidas.', 10, days((d) => d.passed && !d.lost)),
  often('trenes-250', 'bronce', 'Maquinista', 'Lleva 250 trenes a su estación.', 250, totalTrains),
  often('trenes-1000', 'plata', 'Jefe de estación', 'Lleva 1.000 trenes a su estación.', 1000, totalTrains, tren('oeste')),
  often('trenes-5000', 'oro', 'Toda una vida en rieles', 'Lleva 5.000 trenes a su estación.', 5000, totalTrains),
  often('dias-3', 'bronce', 'De vuelta', 'Juega en 3 días distintos.', 3, (a) => a.suma?.dias?.n ?? 0),
  often('dias-10', 'plata', 'De la casa', 'Juega en 10 días distintos.', 10, (a) => a.suma?.dias?.n ?? 0),
  often('dias-30', 'oro', 'Parte del andén', 'Juega en 30 días distintos.', 30, (a) => a.suma?.dias?.n ?? 0),
  rescue('rescate-10', 'bronce', 'Manos rápidas', 'Salva a 10 personas o animales en la vía.', 10, sum('rescates')),
  rescue('rescate-50', 'plata', 'Guardián de la vía', 'Salva a 50 personas o animales en la vía.', 50, sum('rescates')),
  rescue('rescate-200', 'oro', 'Héroe del riel', 'Salva a 200 personas o animales en la vía.', 200, sum('rescates')),
  rescue('gente', 'plata', 'Todos a salvo', 'Salva al excursionista, a la abuela, al niño y a la trabajadora.', 4, (a) => ['hiker', 'granny', 'boy', 'worker'].filter((who) => a.suma?.salvados?.[who]).length),
  { ...rescue('climas', 'plata', 'Cazador de climas', 'Pasa niveles con los 16 climas distintos.', 16, kinds('climas')), icon: 'cloud' },
];
export const progress = (award, all) => Math.min(award.goal, award.value(all));
/** Los que ya se cumplieron y todavía no se han entregado. */
export const earned = (all) => AWARDS.filter((a) => !all.logros?.[a.id] && a.value(all) >= a.goal);
/** Los diseños desbloqueados de un tipo: 'via', 'tren', 'estacion' o 'color'. */
export const prizes = (all, kind) => AWARDS.filter((a) => a.prize?.kind === kind && all.logros?.[a.id]).map((a) => a.prize.name);

/** Sortea un diseño: si hay uno recién desbloqueado que no ha salido (`fresh`), ese; si no, cualquiera distinto del último. */
export function pickDesign(can, last, fresh, random) {
  const now = can.filter((name) => fresh.includes(name)), rest = can.filter((name) => name !== last), from = now.length ? now : rest.length ? rest : can;
  return from[Math.floor(random() * from.length)];
}
