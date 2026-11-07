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
