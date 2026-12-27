import test from 'node:test';
import assert from 'node:assert/strict';
import { guideFor } from '../js/app/install.js';
import { isTurned } from '../js/ui/turn.js';

const IOS = (os, rest) => `Mozilla/5.0 (iPhone; CPU iPhone OS ${os} like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) ${rest}`;
const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15';
const DROID = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36';

test('la guía para instalar calza con el aparato, el navegador y la versión', () => {
  const cases = [
    [IOS('18_7', 'Version/27.0 Mobile/15E148 Safari/604.1'), 5, 'iphone', 'menu27'],
    [IOS('18_6', 'Version/26.0 Mobile/15E148 Safari/604.1'), 5, 'iphone', 'menu26'],
    [IOS('17_5', 'Version/17.5 Mobile/15E148 Safari/604.1'), 5, 'iphone', 'share'],
    [IOS('18_5', 'CriOS/140.0.0.0 Mobile/15E148 Safari/604.1'), 5, 'iphone', 'chrome'],
    [IOS('16_3', 'CriOS/110.0.0.0 Mobile/15E148 Safari/604.1'), 5, 'iphone', 'safari'],
    [IOS('16_4', 'FxiOS/120.0 Mobile/15E148 Safari/605.1.15'), 5, 'iphone', 'other'],
    [IOS('18_5', 'Mobile/15E148 Instagram 300.0'), 5, 'iphone', 'leave'],
    [MAC, 5, 'ipad', 'share'],
    [DROID, 5, 'android', 'android'],
    [DROID.replace('; K)', '; K; wv)'), 5, 'android', 'leave'],
  ];
  for (const [ua, touch, system, way] of cases) assert.deepEqual(guideFor(ua, touch), { system, way }, ua);
  assert.equal(guideFor(MAC, 0), null);
});
test('el aviso de girar sale solo en un celular derecho', () => {
  const at = (width, height, type, touch = true, device = { width: 393, height: 852 }) => isTurned({ touch, screen: { ...device, type }, view: { width, height } });
  assert.equal(at(393, 852, 'portrait-primary'), true);
  assert.equal(at(393, 852, undefined), true, 'iPhone antiguo, que no informa su posición');
  assert.equal(at(852, 393, 'landscape-primary'), false);
  assert.equal(at(380, 393, 'landscape-primary'), false, 'pantalla partida en dos con el celular acostado');
  assert.equal(at(820, 1180, 'portrait-primary', true, { width: 820, height: 1180 }), false, 'tablet');
  assert.equal(at(400, 800, 'portrait-primary', false), false, 'ventana angosta en un computador');
});
