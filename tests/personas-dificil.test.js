import test from 'node:test';
import { difficulty, climbs, between } from './personas.js';

difficulty('dificil');
test('difícil es un salto: a quien le cuesta Normal casi nunca lo termina, pero avanza varios niveles', () => {
  const { top, usual } = climbs('casual', 'dificil');
  between(top, 0, 0.08, 'termina'); between(usual, 6, 12, 'nivel en que suele caer');
});
