/*
 * Tarjetas "vivas": parecen la app y se arman solas cuando llegás a verlas
 * (los renglones aparecen, la plata cuenta, los avisos se tildan, el chat
 * llega). Una sola vez cada una. Datos de ejemplo. Si la persona pidió menos
 * movimiento, se ven directo terminadas.
 */
(function () {
  var quieto = matchMedia('(prefers-reduced-motion: reduce)').matches || !window.IntersectionObserver;
  var $$ = function (sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); };

  // ---------- fechas y textos que dependen de hoy ----------
  var DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  var hoy = new Date(); hoy.setHours(12, 0, 0, 0);
  var mas = function (n) { var d = new Date(hoy); d.setDate(d.getDate() + n); return d; };
  $$('[data-fecha]').forEach(function (el) { var d = mas(+el.dataset.fecha); el.textContent = DIAS[d.getDay()].slice(0, 3) + ' ' + d.getDate() + ' de ' + MESES[d.getMonth()].slice(0, 3); });
  $$('[data-fecha-larga]').forEach(function (el) { var d = mas(+el.dataset.fechaLarga); el.textContent = d.getDate() + ' de ' + MESES[d.getMonth()]; });
  $$('[data-dia-mes]').forEach(function (el) { var d = mas(+el.dataset.diaMes); el.textContent = d.getDate() + ' ' + MESES[d.getMonth()].slice(0, 3); });
  $$('[data-dia-semana]').forEach(function (el) { el.textContent = DIAS[mas(+el.dataset.diaSemana).getDay()]; });
  $$('[data-mes]').forEach(function (el) { var m = MESES[hoy.getMonth()]; el.textContent = m.charAt(0).toUpperCase() + m.slice(1); });
  $$('[data-anio]').forEach(function (el) { el.textContent = hoy.getFullYear(); });
  // la ocupación: las noches del mes en curso, 16 ocupadas
  var nochesMes = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0).getDate();
  $$('.ocupa-noches').forEach(function (el) { for (var i = 0; i < nochesMes; i++) el.appendChild(document.createElement('i')); });
  $$('[data-ocupacion]').forEach(function (el) { el.textContent = Math.round(16 / nochesMes * 100); });
  $$('[data-ocupacion-barra]').forEach(function (el) { el.style.setProperty('--w', Math.round(16 / nochesMes * 100) + '%'); });
  $$('[data-noches-mes]').forEach(function (el) { el.textContent = nochesMes; });

  function seguido(pasos) {   // [[ms, fn], ...] uno atrás del otro
    if (quieto) { pasos.forEach(function (p) { p[1](); }); return; }
    var t = 0; pasos.forEach(function (p) { t += p[0]; setTimeout(p[1], t); });
  }

  var ARMAR = {
    reserva: function (el) {
      var li = $$('.renglones li', el);
      seguido(li.map(function (x) { return [380, function () { x.classList.add('ver'); }]; })
        .concat([[1300, function () { el.classList.add('listo'); }]]));
    },
    avisos: function (el) {
      var it = $$('.aviso-it', el);
      var pasos = it.map(function (x) { return [320, function () { x.classList.add('ver'); }]; });
      it.forEach(function (x) { pasos.push([900, function () { x.classList.add('hecho'); }]); });
      pasos.push([500, function () { el.classList.add('listo'); }]);
      seguido(pasos);
    },
    finanzas: function (el) {
      el.classList.add('vivo');
      var noches = $$('.ocupa-noches i', el);
      var ocup = [1, 2, 3, 7, 8, 9, 12, 13, 14, 19, 20, 21, 22, 26, 27, 28]; // 16 de 30
      if (noches.length) seguido(ocup.map(function (n) { return [70, function () { noches[n].classList.add('on'); }]; }));
    },
    respuesta: function (el) {
      var caja = el.querySelector('.respuesta-txt'), txt = caja.dataset.escribe;
      if (quieto) { caja.textContent = txt; el.classList.add('lista'); return; }
      setTimeout(function () {
        el.classList.add('escribiendo');
        var i = 0;
        (function sig() {
          i += 2; caja.textContent = txt.slice(0, i);
          if (i < txt.length) setTimeout(sig, 22);
          else { el.classList.remove('escribiendo'); el.classList.add('lista'); }
        })();
      }, 900);
    },
    factura: function (el) {
      seguido([
        [900, function () { el.classList.add('tocando'); }],
        [220, function () { el.classList.remove('tocando'); el.classList.add('enviando'); }],
        [1400, function () { el.classList.remove('enviando'); el.classList.add('listo'); }]
      ]);
    },
    chat: function (el) {
      var msj = $$('.wa-msj', el), escribe = el.querySelector('.wa-escribe'), globo = document.querySelector('.globo-cel');
      seguido([
        [300, function () { msj[0].classList.add('ver'); }],
        [700, function () { globo && globo.classList.add('ver'); }],
        [900, function () { msj[1].classList.add('ver'); }],
        [1200, function () { escribe.style.opacity = 1; }],
        [1600, function () { escribe.style.display = 'none'; msj[2].classList.add('ver'); }]
      ]);
    }
  };

  // (12/12/2026) el registro de huéspedes, de punta a punta y en ronda: los 4 pasos en el celular, "¡Listo!",
  // el aviso de que te llegó y el registro completo en aloia. Con menos movimiento, queda en el final.
  ARMAR.registro = function (el) {
    var fotos = $$('.rv-p', el), pasos = $$('.rv-pasos li', el);
    var mostrar = function (n) {   // n: 1..7
      el.dataset.paso = n;
      fotos.forEach(function (f, i) { f.classList.toggle('ver', i === Math.min(n, 5) - 1); });
      pasos.forEach(function (p, i) { p.classList.toggle('ver', i === Math.min(n, 5) - 1); });
      el.classList.toggle('aviso', n === 5 || n === 6); el.classList.toggle('app', n === 6);
    };
    if (quieto) { mostrar(6); return; }
    var n = 0, DUR = [0, 2600, 2600, 2400, 2600, 2200, 9800, 900];
    (function sig() { n = n % 7 + 1; mostrar(n); setTimeout(sig, DUR[n]); })();
  };

  var io = quieto ? null : new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      ARMAR[e.target.dataset.viva](e.target);
    });
  }, { threshold: .45 });
  $$('[data-viva]').forEach(function (el) {
    if (!ARMAR[el.dataset.viva]) return;
    if (quieto) ARMAR[el.dataset.viva](el); else io.observe(el);
  });
  if (quieto) $$('.wa-escribe').forEach(function (x) { x.style.display = 'none'; });
})();
