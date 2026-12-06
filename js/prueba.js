/*
 * "Probar gratis" (05/12/2026): antes de la charla, un formulario corto. Los botones con [data-prueba] abren esta
 * ventana (si vienen de un plan, con data-plan="start|plus|pro" ya elegido). Al enviar, se abre WhatsApp con todo
 * escrito para launa: así el primer mensaje ya trae qué alojamiento es, cuántas unidades, dónde y qué necesita.
 * Además el pedido queda guardado en aloia (mi.aloia.app/api/alta, accion 'pedido' → tabla pedidos_prueba), por si
 * la persona no llega a tocar Enviar en WhatsApp.
 * Sin JavaScript, los botones siguen yendo a WhatsApp como antes (el href no se tocó).
 */
(function () {
  var WA = '5491173019000';
  var dlg = document.createElement('dialog');
  dlg.className = 'prueba';
  dlg.setAttribute('aria-labelledby', 'prueba-tit');
  dlg.innerHTML =
    '<form method="dialog" class="prueba-form" novalidate tabindex="-1">' +
      '<button type="button" class="prueba-x" aria-label="Cerrar">&times;</button>' +
      '<div class="prueba-paso" data-paso="1">' +
        '<h2 id="prueba-tit">Probá aloia gratis 30 días<b class="pt">.</b></h2>' +
        '<p class="prueba-lead">Contanos de tu alojamiento. Te escribimos en el día y te dejamos la cuenta lista, con tus unidades cargadas.</p>' +
        '<div class="prueba-campos">' +
          '<label class="pc ancho"><span>Tu nombre</span><input name="nombre" autocomplete="name" required></label>' +
          '<label class="pc ancho"><span>Nombre del alojamiento <i>(opcional)</i></span><input name="alojamiento" autocomplete="organization"></label>' +
          '<label class="pc"><span>¿Qué tenés?</span><select name="tipo" required>' +
            '<option value="">Elegí…</option><option>Cabañas</option><option>Departamentos</option><option>Casas</option>' +
            '<option>Habitaciones (hostel u hotel)</option><option>Otro</option></select></label>' +
          '<label class="pc"><span>¿Cuántas unidades?</span><input name="unidades" type="number" inputmode="numeric" min="1" max="999" required></label>' +
          '<label class="pc ancho"><span>¿Dónde está?</span><input name="donde" placeholder="Ciudad y provincia" required></label>' +
          '<fieldset class="pc ancho"><legend>¿Por dónde te reservan?</legend><div class="prueba-chips">' +
            ['Booking', 'Airbnb', 'WhatsApp o directo', 'Otra plataforma'].map(function (c) {
              return '<label class="chip"><input type="checkbox" name="canales" value="' + c + '"><span>' + c + '</span></label>';
            }).join('') +
          '</div></fieldset>' +
          '<label class="pc ancho"><span>Plan</span><select name="plan">' +
            '<option value="">Todavía no sé</option><option value="start">aloia start (hasta 3 unidades)</option>' +
            '<option value="plus">aloia plus (hasta 15 unidades)</option><option value="pro">aloia pro (hasta 30 unidades)</option></select></label>' +
          '<label class="pc ancho"><span>¿Qué te gustaría resolver? <i>(opcional)</i></span><textarea name="necesita" rows="3" placeholder="Ej.: se me pisan las reservas de Booking y Airbnb, quiero saber cuánto gano por mes…"></textarea></label>' +
        '</div>' +
        '<label class="prueba-web" aria-hidden="true">Web <input name="web" tabindex="-1" autocomplete="off"></label>' +
        '<p class="prueba-error" role="alert" hidden></p>' +
        '<button type="submit" class="btn btn-grande prueba-enviar">Enviar por WhatsApp</button>' +
        '<p class="prueba-nota">Se abre WhatsApp con tus datos ya escritos: solo tocá Enviar.</p>' +
        '<p class="prueba-priv">Usamos estos datos solo para contactarte por tu prueba. Más en <a href="privacidad.html" target="_blank" rel="noopener">Privacidad</a>.</p>' +
      '</div>' +
      '<div class="prueba-paso" data-paso="2" hidden>' +
        '<h2>¡Listo<b class="pt">!</b></h2>' +
        '<p class="prueba-lead">Mandá el mensaje en WhatsApp y te contestamos en el día para dejarte la cuenta lista.</p>' +
        '<p class="prueba-lead">¿No se abrió WhatsApp? <a class="prueba-otra" target="_blank" rel="noopener">Tocá acá</a>.</p>' +
        '<button type="button" class="btn btn-sec prueba-cerrar">Cerrar</button>' +
      '</div>' +
    '</form>';
  document.body.appendChild(dlg);

  var form = dlg.querySelector('form');
  var paso = function (n) { dlg.querySelectorAll('.prueba-paso').forEach(function (p) { p.hidden = p.dataset.paso !== String(n); }); };
  var cerrar = function () { dlg.close(); };
  dlg.querySelector('.prueba-x').onclick = cerrar;
  dlg.querySelector('.prueba-cerrar').onclick = cerrar;
  // tocar afuera de la ventana la cierra
  dlg.addEventListener('click', function (e) { if (e.target === dlg) cerrar(); });

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-prueba]');
    if (!b || typeof dlg.showModal !== 'function') return;   // navegador muy viejo: sigue el link de WhatsApp
    e.preventDefault();
    paso(1);
    dlg.querySelector('.prueba-error').hidden = true;
    if (b.dataset.plan) form.elements.plan.value = b.dataset.plan;
    dlg.showModal();
    // en el celular no se abre el teclado de golpe: el foco va a la ventana
    if (matchMedia('(min-width: 641px)').matches) form.elements.nombre.focus(); else dlg.querySelector('.prueba-form').focus();
  });

  var limpio = function (s) { return String(s || '').replace(/\s+/g, ' ').trim(); };
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = form.elements, err = dlg.querySelector('.prueba-error');
    var nombre = limpio(f.nombre.value), tipo = f.tipo.value, unidades = parseInt(f.unidades.value, 10), donde = limpio(f.donde.value);
    var falta = !nombre ? 'tu nombre' : !tipo ? 'qué tenés' : !(unidades > 0) ? 'cuántas unidades' : !donde ? 'dónde está' : '';
    if (falta) {
      err.textContent = 'Falta ' + falta + '.'; err.hidden = false;
      (!nombre ? f.nombre : !tipo ? f.tipo : !(unidades > 0) ? f.unidades : f.donde).focus();
      return;
    }
    err.hidden = true;
    var canales = [].slice.call(form.querySelectorAll('input[name="canales"]:checked')).map(function (c) { return c.value; });
    var aloj = limpio(f.alojamiento.value), necesita = limpio(f.necesita.value), plan = f.plan.value;
    var lineas = [
      'Hola! Quiero probar aloia 30 días gratis.',
      '',
      '• Nombre: ' + nombre,
      '• Alojamiento: ' + (aloj ? aloj + ' · ' : '') + tipo.toLowerCase() + ', ' + unidades + (unidades === 1 ? ' unidad' : ' unidades'),
      '• Dónde: ' + donde,
    ];
    if (canales.length) lineas.push('• Me reservan por: ' + canales.join(', '));
    if (plan) lineas.push('• Plan: aloia ' + plan);
    if (necesita) lineas.push('• Quiero resolver: ' + necesita);
    // además queda guardado en aloia (por si no llega a mandar el WhatsApp). Sin esperar la respuesta.
    try {
      fetch('https://mi.aloia.app/api/alta', { method: 'POST', mode: 'no-cors', keepalive: true,
        body: JSON.stringify({ accion: 'pedido', nombre: nombre, alojamiento: aloj, tipo: tipo, unidades: unidades, donde: donde,
          canales: canales, plan: plan, necesita: necesita, web: f.web.value }) }).catch(function () {});
    } catch (er) {}
    var url = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(lineas.join('\n'));
    dlg.querySelector('.prueba-otra').href = url;
    window.open(url, '_blank', 'noopener');
    paso(2);
  });
})();
