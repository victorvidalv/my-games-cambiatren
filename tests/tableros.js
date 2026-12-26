/** Todos los tableros del juego: 15 niveles por modo, con tres versiones cada uno. */
import { MAPS, MODES, versionsOf } from '../js/engine/levels.js';

export const BOARDS = Object.keys(MODES).flatMap((mode) => MAPS.flatMap((_, level) => versionsOf(level, mode).map((board, version) => ({ mode, level, version, board, name: `${mode} ${level + 1}${'ABC'[version]}` }))));
/** Recorre los que cumplen algo. */
export const each = (ok, fn) => BOARDS.filter((b) => ok(b.board, b)).forEach((b) => { const { mode, level, version, name } = b; fn({ mode, level, version }, name, b.board); });
