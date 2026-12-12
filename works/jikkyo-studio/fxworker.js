/* OtoFX の音を、画面を止めずに裏で計算する */
importScripts('otofx.js');
onmessage = function (e) {
  var d = e.data, y, pk = 1e-6, i;
  try { y = OtoFX.render(d.name, d.o || {}); }
  catch (err) { postMessage({ key: d.key, err: String(err) }); return; }
  for (i = 0; i < y[0].length; i += 3) { var a = Math.abs(y[0][i]); if (a > pk) pk = a; }
  postMessage({ key: d.key, L: y[0], R: y[1], pk: pk }, [y[0].buffer, y[1].buffer]);
};
