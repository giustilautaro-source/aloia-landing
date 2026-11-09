/*
 * Movimiento de la página, sin librerías:
 * - [data-reveal]: aparece (sube y se aclara) cuando entra en pantalla. Con
 *   style="--d:120ms" se escalona.
 * Si la persona pidió menos movimiento en su teléfono o compu, no se anima nada.
 */
(function () {
  window.__aloiaMotion = true;
  var root = document.documentElement;

  // la barra de arriba muestra su línea cuando ya bajaste un poco
  var nav = document.querySelector('.nav');
  var alBajar = function () { nav && nav.classList.toggle('con-borde', scrollY > 8); };
  addEventListener('scroll', alBajar, { passive: true }); alBajar();

  // botón fijo en el celular: aparece cuando ya pasaste los botones de la
  // portada y se va cuando llegás al cierre (que ya tiene el suyo)
  var cta = document.querySelector('.cta-movil');
  var btns = document.querySelector('.portada-btns');
  var cierre = document.querySelector('.cierre');
  if (cta && btns && cierre) {
    var verCta = function () {
      var pasoPortada = btns.getBoundingClientRect().bottom < 0;
      var enCierre = cierre.getBoundingClientRect().top < innerHeight;
      var mostrar = pasoPortada && !enCierre;
      cta.classList.toggle('ver', mostrar);
      cta.setAttribute('aria-hidden', mostrar ? 'false' : 'true');
      cta.querySelector('a').tabIndex = mostrar ? 0 : -1;
    };
    addEventListener('scroll', verCta, { passive: true });
    addEventListener('resize', verCta);
    verCta();
  }

  // video de la portada (detrás de la MacBook): solo en compu, si no se pidió menos movimiento
  // ni ahorro de datos. Mientras carga, y en el celular, se ve la foto fija del mismo lugar.
  var video = document.querySelector('.escena-video');
  var conDatos = !(navigator.connection && navigator.connection.saveData);
  if (video && conDatos && matchMedia('(min-width: 861px)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var arrancar = function () {
      video.src = video.dataset.src;
      video.addEventListener('playing', function () { video.classList.add('ver'); }, { once: true });
      var p = video.play(); if (p && p.catch) p.catch(function () {});
    };
    if (document.readyState === 'complete') arrancar(); else addEventListener('load', arrancar, { once: true });
  }

  // videos livianos (anfitriona recibiendo en "Lo que ganás" y persona con la notebook en el cierre):
  // arrancan recién cuando se ven
  if (conDatos && window.IntersectionObserver && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('.ganas-video, .cierre-video').forEach(function (v) {
      new IntersectionObserver(function (e, obs) {
        if (!e[0].isIntersecting) return;
        obs.disconnect();
        v.src = v.dataset.src;
        v.addEventListener('playing', function () { v.classList.add('ver'); }, { once: true });
        // al final de cada vuelta se funde con la imagen fija, así no se nota el corte
        v.addEventListener('timeupdate', function () {
          if (!v.duration) return;
          if (v.duration - v.currentTime < 0.8) v.classList.add('fundido');
          else if (v.currentTime < 0.6) v.classList.remove('fundido');
        });
        var p = v.play(); if (p && p.catch) p.catch(function () {});
      }, { rootMargin: '200px 0px' }).observe(v);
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
