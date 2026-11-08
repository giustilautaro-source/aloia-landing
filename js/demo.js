/*
 * La pantalla de la MacBook de la portada, "en vivo", igual que aloia:
 * Inicio con la tarjeta de hoy y el calendario → se toca "+ Nueva reserva" →
 * se suelta el PDF de Booking → el formulario se completa solo → Guardar →
 * la reserva aparece pintada en el calendario y llega el aviso. Después vuelve
 * a empezar. Dibujada con HTML (no es una captura) sobre un lienzo de 1300×844
 * que se achica para entrar en la pantalla. Datos de ejemplo. Si la persona
 * pidió menos movimiento, queda quieta con la reserva ya cargada.
 */
(function () {
  var root = document.getElementById('demo');
  if (!root) return;
  var W = 1300, H = 844;
  var quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- fechas (relativas a hoy, para que nunca quede vieja) ----------
  var DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  var hoy = new Date(); hoy.setHours(12, 0, 0, 0);
  var mas = function (n) { var d = new Date(hoy); d.setDate(d.getDate() + n); return d; };
  var mismoDia = function (a, b) { return a.toDateString() === b.toDateString(); };
  var corta = function (d) { return DIAS[d.getDay()].slice(0, 3) + ' ' + d.getDate() + ' de ' + MESES[d.getMonth()].slice(0, 3); };
  var cap = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };

  // ---------- qué mes se muestra ----------
  // Como en la app: el mes en curso, del 1 al último día (los días de antes del 1 quedan en blanco).
  // Si faltan menos de 10 días para que termine el mes, se muestra el que viene, así la reserva
  // nueva siempre entra en el calendario.
  var finMes = function (y, m) { return new Date(y, m + 1, 0).getDate(); };
  var quedan = finMes(hoy.getFullYear(), hoy.getMonth()) - hoy.getDate();
  var esteMes = quedan >= 10;
  var ver = new Date(hoy.getFullYear(), hoy.getMonth() + (esteMes ? 0 : 1), 1, 12);

  // Reservas de ejemplo: [nombre, desde (días desde hoy), noches]. Martina llega mañana.
  var arranque = esteMes ? 6 : Math.max(6, quedan + 3);   // cuándo entra la reserva nueva
  var NUEVA = ['Pablo', arranque, 4];
  var RES = [['Camila', -13, 4], ['Diego', -5, 3], ['Martina', 1, 3], ['Lucía', arranque + 6, 3], ['Sofía', arranque + 12, 3], ['Andrés', arranque + 17, 4]];

  // La grilla: las semanas del mes, de lunes a domingo
  var hueco = (ver.getDay() + 6) % 7, nDias = finMes(ver.getFullYear(), ver.getMonth());
  var dias = [];
  for (var i = 0; i < hueco; i++) dias.push(null);
  for (i = 1; i <= nDias; i++) dias.push(new Date(ver.getFullYear(), ver.getMonth(), i, 12));
  while (dias.length % 7) dias.push(null);
  var semanas = dias.length / 7;
  var desdeHoy = function (d) { return Math.round((d - hoy) / 864e5); };
  function estado(d, lista) {
    var n = desdeHoy(d);
    for (var k = 0; k < lista.length; k++) {
      var r = lista[k];
      if (n >= r[1] && n < r[1] + r[2]) return { tipo: 'occ', nombre: r[0], pasada: n < 0, nueva: r === NUEVA };
    }
    for (k = 0; k < lista.length; k++) if (n === lista[k][1] + lista[k][2]) return { tipo: 'sale', nombre: lista[k][0], pasada: n < 0, nueva: lista[k] === NUEVA };
    return { tipo: 'libre' };
  }
  // cuántas reservas tienen alguna noche en el mes que se ve
  function enElMes(r) {
    for (var k = 0; k < r[2]; k++) { var d = mas(r[1] + k); if (d.getMonth() === ver.getMonth() && d.getFullYear() === ver.getFullYear()) return true; }
    return false;
  }
  var cuantas = RES.filter(enElMes).length;
  var textoMes = function (n) { return (esteMes ? 'en curso' : 'por venir') + ' · ' + n + (n === 1 ? ' reserva' : ' reservas'); };

  // ---------- íconos del menú (los mismos trazos que la app) ----------
  var IC = {
    inicio: '<path d="M4 11l8-7 8 7"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-5h4v5"/>',
    calendario: '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    reservas: '<rect x="4.5" y="3.5" width="15" height="17" rx="2.5"/><path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4"/>',
    resenas: '<path d="M12 3.8l2.5 5.1 5.6.8-4.05 3.95.95 5.6L12 16.6l-5 2.65.95-5.6L3.9 9.7l5.6-.8z"/>',
    respuestas: '<path d="M4.5 5h15a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5H10l-4.5 3.5V16h-1A1.5 1.5 0 0 1 3 14.5v-8A1.5 1.5 0 0 1 4.5 5z"/><path d="M8 9.5h8M8 12.5h5"/>',
    finanzas: '<circle cx="12" cy="12" r="8.5"/><path d="M14.8 9.2c-.5-.9-1.6-1.4-2.8-1.4-1.6 0-2.8.8-2.8 2s1.2 1.7 2.8 2.1 2.8 1 2.8 2.2-1.2 2-2.8 2c-1.3 0-2.4-.5-2.9-1.5M12 6v1.8M12 16.2V18"/>',
    reportes: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
    config: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
    pdf: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h4"/>',
    campana: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
    ok: '<path d="M5 12.5l4.2 4.2L19 7"/>'
  };
  var svg = function (p) { return '<svg viewBox="0 0 24 24">' + p + '</svg>'; };
  var MENU = [['Inicio', 'inicio'], ['Calendario', 'calendario'], ['Reservas', 'reservas'], ['Reseñas', 'resenas'], ['Respuestas', 'respuestas'], ['Finanzas', 'finanzas'], ['Reportes', 'reportes']];

  // ---------- el calendario ----------
  var mes = cap(MESES[ver.getMonth()]) + ' ' + ver.getFullYear();
  function celda(d) {
    if (!d) return '<div class="dd vacio"></div>';
    var e = estado(d, RES.concat([NUEVA]));
    var cls = 'dd', nm = '';
    if (mismoDia(d, hoy)) cls += ' hoy';
    if (e.tipo === 'occ') { cls += ' occ'; nm = e.nombre; }
    if (e.tipo === 'sale') { cls += ' sale'; nm = '<em>SALE</em> ' + e.nombre; }
    if (e.pasada) cls += ' fin';
    if (e.nueva) cls += ' nueva';
    if (e.tipo === 'libre' && desdeHoy(d) >= 0) nm = '<span class="libre">Disponible</span>';
    if (e.tipo === 'sale' && !e.pasada) nm += '<span class="libre abajo">Disponible</span>';
    return '<div class="' + cls + '"><span class="num">' + d.getDate() + '</span><span class="nm">' + nm + '</span></div>';
  }

  // ---------- la app ----------
  root.innerHTML =
    '<div class="ap" style="width:' + W + 'px;height:' + H + 'px">' +
      '<header class="ap-franja">' +
        '<span class="ap-marca"><span class="wordmark">aloia<i>.</i></span><span class="by">by launa</span></span>' +
        '<span class="ap-sep"></span><span class="ap-neg"><b>Madre Tierra</b><small>Uspallata, Mendoza</small></span>' +
        '<span class="ap-salir">Salir</span>' +
      '</header>' +
      '<aside class="ap-menu">' + MENU.map(function (m, i) { return '<span class="ap-tab' + (i ? '' : ' on') + '">' + svg(IC[m[1]]) + m[0] + '</span>'; }).join('') +
        '<span class="ap-tab ap-config">' + svg(IC.config) + 'Configuración</span></aside>' +
      '<section class="ap-hoja">' +
        '<div class="ap-saludo"><div><h1>Hola, Carla</h1><p>Hoy es ' + DIAS[hoy.getDay()] + ', ' + hoy.getDate() + ' de ' + MESES[hoy.getMonth()] + '</p>' +
          '<span class="ap-chip">☀️ 21° · Uspallata</span></div>' +
          '<span class="ap-btn" id="d-nueva">+ Nueva reserva</span></div>' +
        '<div class="ap-hoy"><div class="ap-hoy-top"><span class="ap-pill">● Cabaña libre</span><b>Libre 1 noche más</b></div>' +
          '<div class="ap-hoy-pie"><span><small>Próximo ingreso</small> <b>Martina Sosa</b> · mañana · 3 noches <i class="ap-tag">Señada</i></span><span class="ap-btn-sec">Enviar voucher</span></div></div>' +
        '<div class="ap-cal sem' + semanas + '"><div class="ap-cal-tit"><b>' + mes + '</b><small id="d-cuantas">' + textoMes(cuantas) + '</small></div>' +
          '<div class="ap-sem">' + ['LU', 'MA', 'MI', 'JU', 'VI', 'SÁ', 'DO'].map(function (s) { return '<span>' + s + '</span>'; }).join('') + '</div>' +
          '<div class="ap-grilla">' + dias.map(celda).join('') + '</div></div>' +
      '</section>' +

      // el formulario de Nueva reserva
      '<div class="ap-velo" id="d-velo"></div>' +
      '<div class="ap-modal" id="d-modal">' +
        '<div class="ap-modal-cab"><b>Nueva reserva</b><span class="ap-x">×</span></div>' +
        '<div class="ap-modal-cuerpo">' +
          '<div class="ap-subir" id="d-subir"><span class="ap-subir-ic">' + svg(IC.pdf) + '</span><span><b id="d-subir-t">Subí el PDF o la captura de la reserva</b><small id="d-subir-s">El PDF de Booking o capturas de Booking o Airbnb: se completa sola.</small></span><span class="ap-spin"></span></div>' +
          '<div class="ap-form">' +
            '<p class="ap-leyenda">RESERVA</p>' +
            '<div class="ap-fila3">' + campo('Nombres', 'f-nom') + campo('Apellidos', 'f-ape') + campo('Canal', 'f-canal', 'Directa', true) + '</div>' +
            '<div class="ap-huesp"><span><b>Adultos</b><small>18 años o más</small></span><span class="ap-step"><i>−</i><b id="f-adu">2</b><i>+</i></span></div>' +
            '<div class="ap-fila3">' + campo('Check-in', 'f-in', 'Elegí la fecha de entrada') + campo('Check-out', 'f-out', 'Elegí la fecha de salida') + campo('Precio total US$', 'f-precio') + '</div>' +
            '<div class="ap-fila3">' + campo('Comisión US$', 'f-com', '—') + campo('Teléfono del huésped', 'f-tel', 'ej. +54 9 261 555 1234') + '<span></span></div>' +
          '</div>' +
        '</div>' +
        '<div class="ap-modal-pie"><span class="ap-btn-sec">Cancelar</span><span class="ap-btn" id="d-guardar">Guardar</span></div>' +
      '</div>' +
      // el archivo que se suelta
      '<div class="ap-archivo" id="d-archivo">' + svg(IC.pdf) + 'reserva-booking.pdf</div>' +
      // avisos
      '<div class="ap-toast" id="d-toast">' + svg(IC.ok) + '<span><b>Reserva guardada</b><small>Pablo Giménez · 4 noches · Booking</small></span></div>' +
      '<div class="ap-aviso" id="d-aviso"><span>Recordá: <b>Martina llega mañana.</b> Mandale el pedido de registro de huéspedes.</span></div>' +
      '<span class="ap-campana">' + svg(IC.campana) + '<i>3</i></span>' +
      '<div class="ap-cursor" id="d-cursor"><svg viewBox="0 0 24 24"><path d="M5 3l14 8.2-6.3 1.4L9.6 19z"/></svg></div>' +
    '</div>';

  function campo(label, id, ph, select) {
    return '<label class="ap-campo"><span>' + label + '</span><span class="ap-input' + (select ? ' sel' : '') + '" id="' + id + '" data-ph="' + (ph || '') + '">' + (select ? ph : '<i>' + (ph || '') + '</i>') + '</span></label>';
  }

  var ap = root.querySelector('.ap');
  var $ = function (id) { return document.getElementById(id); };

  // Se achica para entrar en la pantalla, mida lo que mida
  function escalar() { ap.style.transform = 'scale(' + root.clientWidth / W + ')'; }
  escalar();
  if (window.ResizeObserver) new ResizeObserver(escalar).observe(root); else addEventListener('resize', escalar);

  // ---------- la "persona" usando la app ----------
  var cursor = $('d-cursor');
  function centro(el, dx, dy) {
    var x = 0, y = 0, e = el;
    while (e && e !== ap) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; }
    return [x + el.offsetWidth * (dx == null ? .5 : dx), y + el.offsetHeight * (dy == null ? .5 : dy)];
  }
  function ir(el, dx, dy) { var p = centro(el, dx, dy); cursor.style.left = p[0] + 'px'; cursor.style.top = p[1] + 'px'; }
  function tocar(el) { el.classList.add('apretado'); cursor.classList.add('click'); setTimeout(function () { el.classList.remove('apretado'); cursor.classList.remove('click'); }, 220); }
  function poner(id, txt) { var el = $(id); el.textContent = txt; el.classList.add('lleno', 'flash'); setTimeout(function () { el.classList.remove('flash'); }, 700); }
  function vaciar() {
    ['f-nom', 'f-ape', 'f-in', 'f-out', 'f-precio', 'f-com', 'f-tel'].forEach(function (id) { var el = $(id); el.classList.remove('lleno'); el.innerHTML = '<i>' + el.dataset.ph + '</i>'; });
    $('f-canal').textContent = 'Directa'; $('f-canal').classList.remove('lleno'); $('f-adu').textContent = '2';
    $('d-subir').className = 'ap-subir'; $('d-subir-t').textContent = 'Subí el PDF o la captura de la reserva';
    $('d-subir-s').textContent = 'El PDF de Booking o capturas de Booking o Airbnb: se completa sola.';
  }
  var nuevas = function () { return ap.querySelectorAll('.dd.nueva'); };
  function mostrarNueva(si, escalonado) {
    $('d-cuantas').textContent = textoMes(cuantas + (si ? 1 : 0));
    nuevas().forEach(function (c, i) { setTimeout(function () { c.classList.toggle('ver', si); }, escalonado ? i * 170 : 0); });
  }

  if (quieto) { mostrarNueva(true); cursor.style.display = 'none'; return; }

  var timers = [];
  var en = function (ms, fn) { timers.push(setTimeout(fn, ms)); };
  var precio = 480, inicio = mas(NUEVA[1]), salida = mas(NUEVA[1] + NUEVA[2]);

  function ciclo() {
    timers = [];
    vaciar(); mostrarNueva(false);
    ap.classList.remove('con-modal');
    $('d-toast').classList.remove('ver'); $('d-aviso').classList.remove('ver');
    cursor.style.left = '1040px'; cursor.style.top = '620px';

    en(1400, function () { ir($('d-nueva'), .55, .6); });
    en(2300, function () { tocar($('d-nueva')); });
    en(2550, function () { ap.classList.add('con-modal'); });
    // el PDF de Booking entra volando y se suelta en el recuadro
    en(3300, function () { ir($('d-subir'), .35, .55); $('d-archivo').className = 'ap-archivo ver'; });
    en(4100, function () { $('d-archivo').className = 'ap-archivo ver suelto'; $('d-subir').className = 'ap-subir leyendo'; $('d-subir-t').textContent = 'Leyendo la reserva…'; $('d-subir-s').textContent = 'reserva-booking.pdf'; });
    en(4500, function () { $('d-archivo').className = 'ap-archivo'; });
    en(5600, function () { $('d-subir').className = 'ap-subir listo'; $('d-subir-t').textContent = 'Listo: se completó sola'; $('d-subir-s').textContent = 'Revisá los datos y guardá.'; });
    // se completa sola, campo por campo
    var pasos = [
      function () { poner('f-nom', 'Pablo'); }, function () { poner('f-ape', 'Giménez'); }, function () { poner('f-canal', 'Booking'); },
      function () { poner('f-adu', '4'); }, function () { poner('f-in', corta(inicio)); }, function () { poner('f-out', corta(salida)); },
      function () { poner('f-precio', String(precio)); }, function () { poner('f-com', '72,00'); }, function () { poner('f-tel', '+54 9 351 555 0404'); }
    ];
    pasos.forEach(function (fn, i) { en(5800 + i * 260, fn); });
    en(8600, function () { ir($('d-guardar')); });
    en(9400, function () { tocar($('d-guardar')); });
    en(9650, function () { ap.classList.remove('con-modal'); });
    en(10000, function () { mostrarNueva(true, true); cursor.style.left = '1180px'; cursor.style.top = '760px'; });
    en(10400, function () { $('d-toast').classList.add('ver'); });
    en(13400, function () { $('d-toast').classList.remove('ver'); });
    en(13900, function () { $('d-aviso').classList.add('ver'); });
    en(17800, function () { $('d-aviso').classList.remove('ver'); });
    en(18600, ciclo);
  }

  // arranca cuando la MacBook se ve (y se pausa si sale de pantalla, para no gastar batería)
  var andando = false;
  var io = new IntersectionObserver(function (e) {
    if (e[0].isIntersecting && !andando) { andando = true; ciclo(); }
    else if (!e[0].isIntersecting && andando) { andando = false; timers.forEach(clearTimeout); }
  }, { threshold: .25 });
  io.observe(root);
})();
