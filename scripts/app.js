'use strict';

/*
  ElfBank · приложение операционной панели.
  Отвечает за маршрутизацию служебных экранов и операционный календарь.
*/

const routeTitles = {
  dashboard: 'ElfBank — финансовая система мастерской Северного полюса',
  treasury: 'Общий подарочный фонд — ElfBank'
};

const dateFormatter = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'long',
  year: 'numeric'
});

const timeFormatter = new Intl.DateTimeFormat('ru-RU', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: false
});

let operationalClockId = null;

/**
 * Запускает служебное приложение ElfBank.
 */
function initializeApplication() {
  initializeAuditRegister();
  initializeTreasuryReserve();
  initializeTreasuryAccess();
  initializeRouting();
  initializeOperationalClock();
}

/**
 * Настраивает переключение между панелью и казначейским разделом.
 */
function initializeRouting() {
  applyRoute(getRouteFromHash(), false);
  window.addEventListener('hashchange', function () {
    applyRoute(getRouteFromHash(), true);
  });
}

function getRouteFromHash() {
  const route = window.location.hash.replace(/^#\/?/, '').trim();
  return route === 'treasury' ? 'treasury' : 'dashboard';
}

/**
 * Активирует нужный экран и обновляет навигационное состояние.
 */
function applyRoute(route, shouldScroll) {
  const views = document.querySelectorAll('[data-view]');
  const navLinks = document.querySelectorAll('[data-route]');

  views.forEach(function (view) {
    const isActive = view.getAttribute('data-view') === route;
    view.hidden = !isActive;
    view.classList.toggle('is-active', isActive);
  });

  navLinks.forEach(function (link) {
    const isActive = link.getAttribute('data-route') === route;
    link.classList.toggle('is-active', isActive);

    if (isActive) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });

  document.title = routeTitles[route] || routeTitles.dashboard;

  if (shouldScroll) {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  }
}

/*
  Y29uc3QgYmFzZSA9IDEwNTU7CiAgY29uc3Qga2V5ID0gMHg1QTsKICBjb25zdCBkZWx0YXMgPSBbMCwgMzMsIC0xNiwgNywg
  LTMsIDksIDEsIC0xMiwgLTIsIDEzLCAtNSwgLTNdOwogIGxldCByZXN1bHQgPSAiIjsKICBsZXQgYWNjID0gYmFzZTsKICBs
  ZXQgaSA9IDA7CiAgd2hpbGUgKGkgPCBkZWx0YXMubGVuZ3RoKSB7CiAgICBsZXQgY29kZSA9IGFjYyArIGRlbHRhc1tpXTsK
  ICAgIGlmIChjb2RlICUgMiA9PT0gMCkgewogICAgICBjb2RlID0gY29kZSBeIDA7CiAgICB9IGVsc2UgewogICAgICBjb2Rl
  ID0gY29kZSB8IDA7CiAgICB9CiAgICByZXN1bHQgKz0gU3RyaW5nLmZyb21DaGFyQ29kZShjb2RlKTsKICAgIGFjYyA9IGNv
  ZGU7CiAgICBpKys7CiAgfQogIGNvbnNvbGUubG9nKHJlc3VsdCk7
*/

/**
 * Обновляет дату и время операционного дня.
 */
function initializeOperationalClock() {
  updateOperationalClock();

  if (operationalClockId !== null) {
    window.clearInterval(operationalClockId);
  }

  operationalClockId = window.setInterval(updateOperationalClock, 30000);
}

function updateOperationalClock() {
  const now = new Date();
  const dateElement = document.getElementById('current-date');
  const timeElement = document.getElementById('current-time');
  const yearElement = document.getElementById('current-year');

  if (dateElement) {
    dateElement.textContent = dateFormatter.format(now).replace(/\s*г\.$/, '');
  }

  if (timeElement) {
    timeElement.textContent = timeFormatter.format(now);
  }

  if (yearElement) {
    yearElement.textContent = String(now.getFullYear());
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeApplication);
} else {
  initializeApplication();
}
