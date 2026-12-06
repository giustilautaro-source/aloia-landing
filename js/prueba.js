/*
 * "Probar gratis" (05/12/2026): antes de la charla, un formulario corto. Los botones con [data-prueba] abren esta
 * ventana (si vienen de un plan, con data-plan="start|plus|pro" ya elegido).
 * (06/12/2026) Lautaro: ya no abre WhatsApp. Se envía directo a aloia (mi.aloia.app/api/alta, accion 'pedido' → tabla
 * pedidos_prueba), con el WhatsApp de la persona (y su mail, opcional): a launa le llega al Panel de suscripciones y
 * un aviso al celular, y le escribe. Si el envío falla, ofrece escribir por WhatsApp como antes.
 * Sin JavaScript, los botones siguen yendo a WhatsApp (el href no se tocó).
 */
(function () {
  var WA = '5491173019000';
  var dlg = document.createElement('dialog');
  dlg.className = 'prueba';
  dlg.setAttribute('aria-labelledby', 'prueba-tit');
  var check = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  // (06/12/2026) el WhatsApp con el código del país (Argentina ya elegida), para que el número quede bien escrito
  var PAISES = [['ar', '🇦🇷', 'Argentina', '54'], ['uy', '🇺🇾', 'Uruguay', '598'], ['cl', '🇨🇱', 'Chile', '56'], ['br', '🇧🇷', 'Brasil', '55'],
    ['py', '🇵🇾', 'Paraguay', '595'], ['bo', '🇧🇴', 'Bolivia', '591'], ['pe', '🇵🇪', 'Perú', '51'], ['co', '🇨🇴', 'Colombia', '57'],
    ['mx', '🇲🇽', 'México', '52'], ['es', '🇪🇸', 'España', '34'], ['us', '🇺🇸', 'Estados Unidos', '1']];
  var flecha = '<svg class="prueba-enviar-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  dlg.innerHTML =
    '<form method="dialog" class="prueba-form" novalidate tabindex="-1">' +
      '<button type="button" class="prueba-x" aria-label="Cerrar">&times;</button>' +
      '<div class="prueba-top">' +
        '<span class="prueba-eti">Prueba gratis</span>' +
        '<h2 id="prueba-tit">Probá aloia gratis 30 días<b class="pt">.</b></h2>' +
        '<p class="prueba-lead">Contanos de tu alojamiento y te dejamos la cuenta lista para empezar.</p>' +
        '<ul class="prueba-ventajas"><li>' + check + 'Te escribimos en el día</li><li>' + check + 'Te ayudamos a empezar</li><li>' + check + '30 días sin cargo</li></ul>' +
      '</div>' +
      '<div class="prueba-cuerpo">' +
      '<div class="prueba-paso" data-paso="1">' +
        '<section class="prueba-grupo"><h3><span>1</span>Sobre vos</h3><div class="prueba-campos">' +
          '<label class="pc ancho"><span>Tu nombre</span><input name="nombre" autocomplete="name" autocapitalize="words" placeholder="Nombre y apellido" required></label>' +
          '<div class="pc ancho"><label for="prueba-wa"><span>Tu WhatsApp</span></label><div class="prueba-tel">' +
            '<select name="pais" aria-label="Código del país">' + PAISES.map(function (p) {
              return '<option value="' + p[0] + '" title="' + p[2] + '">' + p[1] + ' +' + p[3] + '</option>';
            }).join('') + '</select>' +
            '<input id="prueba-wa" name="whatsapp" type="tel" inputmode="tel" autocomplete="tel-national" placeholder="11 5555 1234" required></div>' +
            '<small class="prueba-ayuda">Código de área y número, sin el 0 ni el 15.</small></div>' +
          '<label class="pc ancho"><span>Tu mail <i>(opcional)</i></span><input name="email" type="email" inputmode="email" autocomplete="email" placeholder="Para crearte la cuenta"></label>' +
        '</div></section>' +
        '<section class="prueba-grupo"><h3><span>2</span>Tu alojamiento</h3><div class="prueba-campos">' +
          '<label class="pc ancho"><span>Nombre del alojamiento <i>(opcional)</i></span><input name="alojamiento" autocomplete="organization" autocapitalize="words" placeholder="Ej.: Cabañas del Bosque"></label>' +
          '<label class="pc"><span>¿Qué tenés?</span><select name="tipo" required>' +
            '<option value="">Elegí…</option><option>Cabañas</option><option>Departamentos</option><option>Casas</option>' +
            '<option>Habitaciones (hostel u hotel)</option><option>Otro</option></select></label>' +
          '<label class="pc"><span>¿Cuántas unidades?</span><input name="unidades" type="number" inputmode="numeric" min="1" max="999" placeholder="Ej.: 4" required></label>' +
          '<label class="pc ancho"><span>¿Dónde está?</span><input name="donde" autocapitalize="words" placeholder="Ciudad y provincia" required></label>' +
        '</div></section>' +
        '<section class="prueba-grupo"><h3><span>3</span>Cómo trabajás</h3><div class="prueba-campos">' +
          '<fieldset class="pc ancho"><legend>¿Por dónde te reservan?</legend><div class="prueba-chips">' +
            ['Booking', 'Airbnb', 'WhatsApp o directo', 'Otra plataforma'].map(function (c) {
              return '<label class="chip"><input type="checkbox" name="canales" value="' + c + '"><span>' + check + c + '</span></label>';
            }).join('') +
          '</div></fieldset>' +
          '<label class="pc ancho"><span>Plan</span><select name="plan">' +
            '<option value="">Todavía no sé</option><option value="start">aloia start (hasta 3 unidades)</option>' +
            '<option value="plus">aloia plus (hasta 15 unidades)</option><option value="pro">aloia pro (hasta 30 unidades)</option></select></label>' +
          '<label class="pc ancho"><span>¿Qué te gustaría resolver? <i>(opcional)</i></span><textarea name="necesita" rows="3" placeholder="Ej.: se me pisan las reservas de Booking y Airbnb, quiero saber cuánto gano por mes…"></textarea></label>' +
        '</div></section>' +
        '<label class="prueba-web" aria-hidden="true">Web <input name="web" tabindex="-1" autocomplete="off"></label>' +
        '<p class="prueba-error" role="alert" hidden></p>' +
        '<button type="submit" class="btn btn-grande prueba-enviar"><span class="prueba-enviar-tx">Pedir mi prueba gratis</span>' + flecha + '</button>' +
        '<p class="prueba-nota">Te escribimos por WhatsApp en el día para dejarte la cuenta lista.</p>' +
        '<p class="prueba-priv">Usamos estos datos solo para contactarte por tu prueba. Más en <a href="privacidad.html" target="_blank" rel="noopener">Privacidad</a>.</p>' +
      '</div>' +
      '<div class="prueba-paso prueba-listo" data-paso="2" hidden>' +
        '<span class="prueba-listo-ic">' + check + '</span>' +
        '<h3>¡Listo!</h3>' +
        '<p class="prueba-lead">Recibimos tus datos. Te escribimos por WhatsApp en el día<span class="prueba-al"></span> para dejarte la cuenta lista.</p>' +
        '<button type="button" class="btn btn-sec prueba-cerrar">Cerrar</button>' +
      '</div>' +
      '</div>' +
    '</form>';
  document.body.appendChild(dlg);

  var form = dlg.querySelector('form');
  // (06/12/2026) Lautaro: al terminar queda solo el cartel de "¡Listo!", sin el encabezado de la prueba
  var paso = function (n) { dlg.classList.toggle('es-listo', n === 2); dlg.querySelectorAll('.prueba-paso').forEach(function (p) { p.hidden = p.dataset.paso !== String(n); }); };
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

  form.elements.pais.addEventListener('change', function () {
    var ar = form.elements.pais.value === 'ar';
    form.elements.whatsapp.placeholder = ar ? '11 5555 1234' : 'Número con código de área';
    dlg.querySelector('.prueba-ayuda').textContent = ar ? 'Código de área y número, sin el 0 ni el 15.' : 'Sin el código del país: ya está elegido a la izquierda.';
  });
  // el número completo: +54 9 261 5551234 (en Argentina, sin el 0 del código de área ni el 15); si está mal, ''
  var armarWA = function (pais, num) {
    var p = PAISES.filter(function (x) { return x[0] === pais; })[0] || PAISES[0], d = String(num).replace(/\D/g, '');
    if (d.indexOf(p[3]) === 0 && d.length > p[3].length + 7) d = d.slice(p[3].length);   // ya puso el código del país
    d = d.replace(/^0+/, '');
    if (p[0] === 'ar') {
      if (d.charAt(0) === '9' && d.length === 11) d = d.slice(1);
      if (d.length === 12 && /^\d{2,4}15/.test(d)) d = d.replace(/^(\d{2,4})15/, '$1');
      return d.length === 10 ? '+54 9 ' + d : '';
    }
    return d.length >= 6 && d.length <= 13 ? '+' + p[3] + ' ' + d : '';
  };
  // (06/12/2026) Lautaro: la primera letra de cada palabra en mayúscula mientras escribe ("pedro perez" → "Pedro Perez"),
  // salvo de, del, la, los… en el medio ("Cabañas del Sol", "San Martín de los Andes"). No cambia el largo: el cursor queda donde estaba.
  var CHICAS = ['de', 'del', 'la', 'las', 'los', 'el', 'y', 'e', 'en', 'da', 'do', 'dos', 'das', 'van', 'von'];
  var mayus = function (v) {
    var n = 0;
    return v.replace(/[^\s,.()\/-]+/g, function (w) {
      var primera = n++ === 0;
      if (!primera && CHICAS.indexOf(w.toLowerCase()) >= 0) return w.toLowerCase();
      return w.charAt(0).toUpperCase() + w.slice(1);
    });
  };
  ['nombre', 'alojamiento', 'donde'].forEach(function (k) {
    var el = form.elements[k];
    el.addEventListener('input', function () {
      var v = el.value, m = mayus(v);
      if (m === v) return;
      var a = el.selectionStart, b = el.selectionEnd;
      el.value = m;
      try { el.setSelectionRange(a, b); } catch (er) {}
    });
  });
  var limpio = function (s) { return String(s || '').replace(/\s+/g, ' ').trim(); };
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = form.elements, err = dlg.querySelector('.prueba-error');
    var nombre = mayus(limpio(f.nombre.value)), tipo = f.tipo.value, unidades = parseInt(f.unidades.value, 10), donde = mayus(limpio(f.donde.value));
    var whatsapp = armarWA(f.pais.value, f.whatsapp.value), email = limpio(f.email.value);
    var waOk = !!whatsapp, mailOk = !email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    var falta = !nombre ? 'tu nombre' : !waOk ? (limpio(f.whatsapp.value) ? 'revisar tu WhatsApp: código de área y número' : 'tu WhatsApp') : !mailOk ? 'revisar tu mail' : !tipo ? 'qué tenés' : !(unidades > 0) ? 'cuántas unidades' : !donde ? 'dónde está' : '';
    if (falta) {
      err.textContent = 'Falta ' + falta + '.'; err.hidden = false;
      (!nombre ? f.nombre : !waOk ? f.whatsapp : !mailOk ? f.email : !tipo ? f.tipo : !(unidades > 0) ? f.unidades : f.donde).focus();
      return;
    }
    err.hidden = true;
    var canales = [].slice.call(form.querySelectorAll('input[name="canales"]:checked')).map(function (c) { return c.value; });
    var aloj = mayus(limpio(f.alojamiento.value)), necesita = limpio(f.necesita.value), plan = f.plan.value;
    var lineas = [
      'Hola! Quiero probar aloia 30 días gratis.',
      '',
      '• Nombre: ' + nombre,
      '• WhatsApp: ' + whatsapp + (email ? ' · ' + email : ''),
      '• Alojamiento: ' + (aloj ? aloj + ' · ' : '') + tipo.toLowerCase() + ', ' + unidades + (unidades === 1 ? ' unidad' : ' unidades'),
      '• Dónde: ' + donde,
    ];
    if (canales.length) lineas.push('• Me reservan por: ' + canales.join(', '));
    if (plan) lineas.push('• Plan: aloia ' + plan);
    if (necesita) lineas.push('• Quiero resolver: ' + necesita);
    var btn = dlg.querySelector('.prueba-enviar'), tx = btn.querySelector('.prueba-enviar-tx');
    if (btn.disabled) return;
    btn.disabled = true; tx.textContent = 'Enviando…';
    // si el envío falla (sin internet, aloia caída): que pueda escribirnos por WhatsApp con todo ya escrito
    var fallo = function (m) {
      btn.disabled = false; tx.textContent = 'Pedir mi prueba gratis';
      var url = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(lineas.join('\n'));
      err.innerHTML = '';
      err.appendChild(document.createTextNode((m || 'No se pudo enviar.') + ' Probá de nuevo o '));
      var a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'escribinos por WhatsApp';
      err.appendChild(a); err.appendChild(document.createTextNode('.')); err.hidden = false;
    };
    fetch('https://mi.aloia.app/api/alta', { method: 'POST', headers: { 'content-type': 'text/plain;charset=UTF-8' },
      body: JSON.stringify({ accion: 'pedido', nombre: nombre, whatsapp: whatsapp, email: email, alojamiento: aloj, tipo: tipo, unidades: unidades,
        donde: donde, canales: canales, plan: plan, necesita: necesita, web: f.web.value }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (x) {
        if (!x.ok) return fallo(x.j && x.j.error);
        dlg.querySelector('.prueba-al').textContent = ' al ' + whatsapp;
        btn.disabled = false; tx.textContent = 'Pedir mi prueba gratis';
        form.reset(); form.elements.pais.dispatchEvent(new Event('change')); paso(2); dlg.querySelector('.prueba-form').scrollTop = 0; dlg.scrollTop = 0;
      })
      .catch(function () { fallo(); });
  });
})();
