/* ゲームセンター 3階ボウリング — 物理を店の画面とは別の糸で回す */
importScripts('sim.js', 'core.js');
const core = self.bowlCore((m, tr) => self.postMessage(m, tr || []));
self.onmessage = e => core.msg(e.data);
setInterval(() => core.tick(Date.now()), 16);
