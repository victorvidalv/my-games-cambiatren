import test from 'node:test';
import { difficulty, climbs, between } from './personas.js';

difficulty('normal');
test('normal le queda cómodo a quien ya juega bien', () => between(climbs('buena', 'normal').top, 0.9, 1, 'termina'));
