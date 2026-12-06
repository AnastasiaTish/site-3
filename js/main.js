// js/main.js
(function () {
  'use strict';

  /* ==========================================================
     Утилиты
     ========================================================== */

  function plural(n, one, few, many) {
    var n10 = n % 10;
    var n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return one;
    if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) return few;
    return many;
  }

  function toISODate(date) {
    var y = date.getFullYear();
    var m = String(date.getMonth() + 1).padStart(2, '0');
    var d = String(date.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + d;
  }

  function formatDate(iso) {
    var parts = String(iso).split('-');
    if (parts.length !== 3) return iso;
    var date = new Date(Date.UTC(+parts[0], +parts[1] - 1, +parts[2]));
    if (isNaN(date.getTime())) return iso;
    try {
      return new Intl.DateTimeFormat('ru-RU', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC'
      }).format(date).replace(/\s?г\.$/, '');
    } catch (error) {
      return iso;
    }
  }

  /* ==========================================================
     1. Мобильное меню: закрывать после перехода по ссылке
     ========================================================== */

  function initMobileMenu() {
    var toggle = document.getElementById('nav-toggle');
    if (!toggle) return;

    var links = document.querySelectorAll('.nav a, .site-header__actions a, .logo');

    Array.prototype.forEach.call(links, function (link) {
      link.addEventListener('click', function () {
        toggle.checked = false;
      });
    });
  }

  /* ==========================================================
     2. Выпадающий список туров: закрытие по Esc и вне списка
     ========================================================== */

  function initDropdowns() {
    var dropdowns = document.querySelectorAll('.nav__dropdown details');
    if (!dropdowns.length) return;

    document.addEventListener('click', function (event) {
      Array.prototype.forEach.call(dropdowns, function (details) {
        if (details.open && !details.contains(event.target)) {
          details.open = false;
        }
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape' && event.key !== 'Esc') return;
      Array.prototype.forEach.call(dropdowns, function (details) {
        if (!details.open) return;
        details.open = false;
        var summary = details.querySelector('summary');
        if (summary) summary.focus();
      });
    });
  }

  /* ==========================================================
     3. Каталог: ближайшие даты выездов
     ========================================================== */

  function fillNearestDates(cards) {
    var today = toISODate(new Date());

    Array.prototype.forEach.call(cards, function (card) {
      var target = card.querySelector('[data-nearest]');
      if (!target) return;

      var dates = String(card.getAttribute('data-dates') || '')
        .split(',')
        .map(function (value) { return value.trim(); })
        .filter(Boolean)
        .sort();

      var upcoming = dates.filter(function (date) { return date >= today; });

      if (upcoming.length) {
        target.textContent = formatDate(upcoming[0]);
        target.setAttribute('datetime', upcoming[0]);
      } else if (dates.length) {
        target.textContent = 'даты уточняются по запросу';
        target.removeAttribute('datetime');
      } else {
        target.textContent = 'по запросу';
        target.removeAttribute('datetime');
      }
    });
  }

  /* ==========================================================
     4. Каталог: фильтрация по типу, длительности и дате
     ========================================================== */

  function initCatalog() {
    var form = document.getElementById('catalog-filters');
    var list = document.getElementById('catalog-list');
    if (!form || !list) return;

    var typeField = form.querySelector('#filter-type');
    var daysField = form.querySelector('#filter-days');
    var dateField = form.querySelector('#filter-date');
    var counter = document.getElementById('catalog-count');
    var emptyState = document.getElementById('catalog-empty');

    var cards = Array.prototype.slice.call(list.querySelectorAll('[data-tour]'));
    var total = cards.length;

    // Дата раньше сегодняшней не имеет смысла
    if (dateField) {
      dateField.min = toISODate(new Date());
    }

    function getTypes(card) {
      return String(card.getAttribute('data-type') || '')
        .split(/\s+/)
        .filter(Boolean);
    }

    function getDates(card) {
      return String(card.getAttribute('data-dates') || '')
        .split(',')
        .map(function (value) { return value.trim(); })
        .filter(Boolean);
    }

    function cardMatches(card) {
      var typeValue = typeField ? typeField.value : 'all';
      if (typeValue !== 'all' && getTypes(card).indexOf(typeValue) === -1) {
        return false;
      }

      var daysValue = daysField ? daysField.value : 'all';
      if (daysValue !== 'all' && card.getAttribute('data-days') !== daysValue) {
        return false;
      }

      var dateValue = dateField ? dateField.value : '';
      if (dateValue) {
        var hasUpcoming = getDates(card).some(function (date) {
          return date >= dateValue;
        });
        if (!hasUpcoming) return false;
      }

      return true;
    }

    function updateCounter(visible) {
      if (!counter) return;
      if (visible === 0) {
        counter.textContent = 'Подходящих туров не найдено';
        return;
      }
      counter.textContent = 'Найдено ' + visible + ' ' +
        plural(visible, 'тур', 'тура', 'туров') + ' из ' + total;
    }

    function applyFilters() {
      var visible = 0;

      cards.forEach(function (card) {
        var matches = cardMatches(card);
        card.hidden = !matches;
        if (matches) visible += 1;
      });

      updateCounter(visible);

      if (emptyState) {
        emptyState.hidden = visible !== 0;
      }

      if (list) {
        list.hidden = visible === 0;
      }
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      applyFilters();
    });

    form.addEventListener('change', applyFilters);

    if (dateField) {
      dateField.addEventListener('input', applyFilters);
    }

    form.addEventListener('reset', function () {
      window.setTimeout(applyFilters, 0);
    });

    fillNearestDates(cards);
    applyFilters();
  }

  /* ==========================================================
     Инициализация
     ========================================================== */

  function init() {
    initMobileMenu();
    initDropdowns();
    initCatalog();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
# ИТОГОВЫЙ СПИСОК ФАЙЛОВ ПРОЕКТА

karelskiy-marshrut/
├── index.html                 13 страниц
├── catalog.html
├── tour-ruskeala.html
├── tour-kizhi.html
├── tour-karelia-kids.html
├── tour-valaam.html
├── tour-winter.html
├── tour-bigring.html
├── about.html
├── how-to-get.html
├── reviews.html
├── contacts.html
├── privacy.html
├── css/
│   └── style.css              единая таблица стилей, 19 разделов
├── js/
│   └── main.js                меню, дропдаун, фильтры каталога, даты
└── img/                       ← НЕ ПОСТАВЛЯЕТСЯ КОДОМ, требуется от заказчика
    ├── logo.png               (используется в JSON-LD главной)
    ├── hero-karelia.jpg       960×640
    ├── about-guides.jpg       720×540
    ├── tour-ruskeala.jpg      640×420
    ├── tour-kizhi.jpg         640×420
    ├── tour-deti.jpg          640×420
    ├── tour-valaam.jpg        640×420
    ├── tour-zima.jpg          640×420
    └── tour-kolco.jpg         640×420
