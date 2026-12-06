// ПАТЧ 3 (продолжение). В js/main.js заменить функцию initMobileMenu целиком.

function initMobileMenu() {
  var burger = document.getElementById('nav-toggle');
  var nav = document.getElementById('site-nav');
  if (!burger || !nav) return;

  var label = burger.querySelector('.visually-hidden');

  function setOpen(open) {
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (label) label.textContent = open ? 'Закрыть меню' : 'Открыть меню';
  }

  burger.addEventListener('click', function () {
    setOpen(burger.getAttribute('aria-expanded') !== 'true');
  });

  // закрываем после перехода по любой ссылке меню
  nav.addEventListener('click', function (event) {
    if (event.target.closest('a')) setOpen(false);
  });

  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape' && event.key !== 'Esc') return;
    if (burger.getAttribute('aria-expanded') !== 'true') return;
    setOpen(false);
    burger.focus();
  });

  // при переходе на десктопную ширину меню сбрасывается
  var mq = window.matchMedia('(min-width: 1000px)');
  var onChange = function (event) { if (event.matches) setOpen(false); };
  if (mq.addEventListener) mq.addEventListener('change', onChange);
  else if (mq.addListener) mq.addListener(onChange);

  setOpen(false);
}
