import test from 'node:test';
import { difficulty, climbs, between } from './personas.js';

difficulty('experto');
test('experto es otro salto: un buen jugador casi nunca lo termina, y quien es experto ya domina Difícil', () => {
  const { top, usual } = climbs('buena', 'experto');
  between(top, 0, 0.08, 'termina'); between(usual, 5, 12, 'nivel en que suele caer');
  between(climbs('experta', 'dificil').top, 0.9, 1, 'experta en difícil');
});
