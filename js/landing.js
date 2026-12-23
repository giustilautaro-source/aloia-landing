/*
 * Movimiento de la página, sin librerías:
 * - [data-reveal]: aparece (sube y se aclara) cuando entra en pantalla. Con
 *   style="--d:120ms" se escalona.
 * Si la persona pidió menos movimiento en su teléfono o compu, no se anima nada.
 */
(function () {
  window.__aloiaMotion = true;
  var root = document.documentElement;

  // los botones que llevan a otra parte de la página bajan suave pero no dejan "#..." en la
  // dirección; así, si la persona refresca, no vuelve a saltar a esa parte
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    var destino = id ? document.getElementById(id) : document.body;
    if (!destino) return;
    e.preventDefault();
    if (id) destino.scrollIntoView({ block: 'start' }); else scrollTo(0, 0);
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  });
  // al refrescar, la página arranca siempre desde arriba
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  var nav0 = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
  if (nav0 && nav0.type === 'reload') {
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    var toco = false;
    ['click', 'wheel', 'touchstart', 'keydown'].forEach(function (ev) {
      addEventListener(ev, function () { toco = true; }, { once: true, passive: true });
    });
    var arriba = function () { if (!toco) window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); };
    arriba();
    if (document.readyState === 'complete') setTimeout(arriba, 0);
    else addEventListener('load', function () { setTimeout(arriba, 0); }, { once: true });
  }

  // la barra de arriba muestra su línea cuando ya bajaste un poco
  var nav = document.querySelector('.nav');
  // sobre la foto de la portada, la barra va casi transparente con letras blancas; cuando le pasa por atrás la computadora
  // (pantalla blanca) o ya está en lo blanco de la página, letras oscuras
  var escena = document.querySelector('.escena');
  var alBajar = function () {
    if (!nav) return;
    nav.classList.toggle('con-borde', scrollY > 8);
    if (escena) nav.classList.toggle('sobre-foto', escena.getBoundingClientRect().top > nav.getBoundingClientRect().bottom + 24);
  };
  addEventListener('scroll', alBajar, { passive: true }); alBajar();

  // botón fijo en el celular: aparece cuando ya pasaste los botones de la
  // portada y se va cuando llegás al cierre (que ya tiene el suyo)
  var cta = document.querySelector('.cta-movil');
  var btns = document.querySelector('.portada-btns');
  var cierre = document.querySelector('.cierre');
  // botón flotante de WhatsApp: aparece cuando ya pasaste los botones de la portada.
  // En el celular no se encima con el botón fijo de abajo: sale cuando ese no está.
  var wa = document.querySelector('.wa-flota');
  var esCelular = matchMedia('(max-width: 640px)');
  if (cta && btns && cierre) {
    var verCta = function () {
      var pasoPortada = btns.getBoundingClientRect().bottom < 0;
      var enCierre = cierre.getBoundingClientRect().top < innerHeight;
      var mostrar = pasoPortada && !enCierre;
      cta.classList.toggle('ver', mostrar);
      cta.setAttribute('aria-hidden', mostrar ? 'false' : 'true');
      cta.querySelector('a').tabIndex = mostrar ? 0 : -1;
      if (wa) {
        var verWa = pasoPortada && !(esCelular.matches && mostrar);
        wa.classList.toggle('ver', verWa);
        wa.setAttribute('aria-hidden', verWa ? 'false' : 'true');
        wa.tabIndex = verWa ? 0 : -1;
      }
    };
    addEventListener('scroll', verCta, { passive: true });
    addEventListener('resize', verCta);
    verCta();
  }

  // video de la portada (detrás de la MacBook), si no se pidió menos movimiento ni ahorro de
  // datos. En el celular va una versión más liviana. Mientras carga se ve la foto fija.
  var video = document.querySelector('.portada-video');
  var conDatos = !(navigator.connection && navigator.connection.saveData);
  if (video && conDatos && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var arrancar = function () {
      var movil = !matchMedia('(min-width: 861px)').matches;
      video.src = (movil && video.dataset.srcMovil) || video.dataset.src;
      video.addEventListener('playing', function () { video.classList.add('ver'); }, { once: true });
      var p = video.play(); if (p && p.catch) p.catch(function () {});
    };
    if (document.readyState === 'complete') arrancar(); else addEventListener('load', arrancar, { once: true });
  }

  // video del cierre (persona con la notebook): arranca cuando se ve y queda en bucle.
  // Es el video entero (se ve la notebook completa al principio); el final ya viene
  // fundido despacio con el principio, así al repetirse no hay salto ni pausa.
  if (conDatos && window.IntersectionObserver && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('.cierre-video').forEach(function (v) {
      var cargado = false;
      new IntersectionObserver(function (e) {
        if (e[0].isIntersecting) {
          if (!cargado) {
            cargado = true;
            v.src = v.dataset.src;
            v.addEventListener('playing', function () { v.classList.add('ver'); }, { once: true });
          }
          var p = v.play(); if (p && p.catch) p.catch(function () {});
        } else if (cargado) {
          // fuera de pantalla vuelve al principio, así al regresar arranca de cero sin salto
          v.pause();
          v.currentTime = 0;
        }
      }, { threshold: .35 }).observe(v);
    });
  }

  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !window.IntersectionObserver) {
    root.removeAttribute('data-motion');
    return;
  }
  root.setAttribute('data-motion', '');
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.setAttribute('data-in', ''); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: .12 });
  document.querySelectorAll('[data-reveal]').forEach(function (el) { io.observe(el); });
})();

// (12/12/2026) planes: mensual o anual (2 meses gratis)
(function () {
  var g = document.querySelector('.periodo'); if (!g) return;
  g.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-periodo]'); if (!b) return;
    var p = b.getAttribute('data-periodo');
    g.querySelectorAll('button').forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
    document.querySelectorAll('#precios [data-pmes]').forEach(function (el) { el.textContent = el.getAttribute(p === 'anio' ? 'data-panio' : 'data-pmes'); });
  });
})();
