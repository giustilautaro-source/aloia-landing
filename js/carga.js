/*
 * "Subís la reserva, aloia completa el resto": los 3 pasos se arman en orden
 * (llega el PDF, se llenan los datos, se pinta el calendario) y vuelven a
 * empezar mientras la sección se ve. Si se pidió menos movimiento, se ve
 * directo terminado. Datos de ejemplo; las fechas dependen de hoy.
 */
(function () {
  var caja = document.querySelector('[data-carga]');
  if (!caja) return;
  var quieto = matchMedia('(prefers-reduced-motion: reduce)').matches || !window.IntersectionObserver;
  var $$ = function (sel) { return Array.prototype.slice.call(caja.querySelectorAll(sel)); };

  // ---------- la semana del calendario (2 días antes del check-in, 4 noches, el día que se va) ----------
  var DIAS = ['do', 'lu', 'ma', 'mi', 'ju', 'vi', 'sá'];
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  var hoy = new Date(); hoy.setHours(12, 0, 0, 0);
  var sem = caja.querySelector('[data-semana-de]');
  // Pablo llega el mismo día que en la MacBook de la portada (misma cuenta que js/demo.js)
  var finMes = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0).getDate();
  var quedan = finMes - hoy.getDate();
  var llega = quedan >= 10 ? 6 : Math.max(6, quedan + 3);
  var corta = function (n) {
    var f = new Date(hoy); f.setDate(f.getDate() + n);
    return ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'][f.getDay()] + ' ' + f.getDate() + ' de ' + MESES[f.getMonth()].slice(0, 3);
  };
  var fechas = caja.querySelectorAll('[data-fecha]');
  if (fechas[0]) fechas[0].textContent = corta(llega);
  if (fechas[1]) fechas[1].textContent = corta(llega + 4);
  var desde = new Date(hoy); desde.setDate(desde.getDate() + llega - 2);
  var mes = caja.querySelector('[data-mes-de]');
  var dLlega = new Date(hoy); dLlega.setDate(dLlega.getDate() + llega);
  mes.textContent = MESES[dLlega.getMonth()].charAt(0).toUpperCase() + MESES[dLlega.getMonth()].slice(1) + ' ' + dLlega.getFullYear();
  for (var i = 0; i < 7; i++) {
    var d = new Date(desde); d.setDate(d.getDate() + i);
    var c = document.createElement('span');
    c.className = 'cz-d' + (i >= 2 && i <= 5 ? ' oc' : '') + (i === 6 ? ' sale' : '');
    c.innerHTML = '<small>' + DIAS[d.getDay()] + '</small><b>' + d.getDate() + '</b>' + (i === 2 ? '<em>Pablo</em>' : '');
    sem.appendChild(c);
  }

  var pasos = $$('.cpaso'), campos = $$('.cz-campo'), celdas = $$('.cz-d.oc');
  var timers = [];
  function poner(el, cl) { el.classList.add(cl); }
  function activo(n) { pasos.forEach(function (p, k) { p.classList.toggle('activo', k === n - 1); }); }
  function limpiar() {
    timers.forEach(clearTimeout); timers = [];
    caja.classList.remove('llego', 'subido', 'guardado');
    campos.concat(celdas).forEach(function (x) { x.classList.remove('ver'); });
    activo(0);
  }
  function terminado() {
    caja.classList.add('llego', 'subido', 'guardado');
    campos.concat(celdas).forEach(function (x) { x.classList.add('ver'); });
  }
  if (quieto) { terminado(); return; }
  caja.classList.add('animada');

  function ciclo() {
    limpiar();
    var t = 400;
    var en = function (ms, fn) { t += ms; timers.push(setTimeout(fn, t)); };
    en(0, function () { activo(1); });
    en(300, function () { caja.classList.add('llego'); });
    en(1100, function () { caja.classList.add('subido'); });
    en(700, function () { activo(2); });
    campos.forEach(function (x) { en(380, function () { poner(x, 'ver'); }); });
    en(700, function () { activo(3); });
    celdas.forEach(function (x) { en(220, function () { poner(x, 'ver'); }); });
    en(450, function () { caja.classList.add('guardado'); });
    en(3800, ciclo);
  }

  var andando = false;
  new IntersectionObserver(function (e) {
    var ve = e[0].isIntersecting;
    if (ve && !andando) { andando = true; ciclo(); }
    else if (!ve && andando) { andando = false; limpiar(); terminado(); }
  }, { threshold: .35 }).observe(caja);
})();
