(function () {
  let timer;

  function applyTheme() {
    const now = new Date();
    const hour = now.getHours();
    const daylight = hour >= 6 && hour < 18;
    document.documentElement.dataset.theme = daylight ? 'light' : 'dark';

    const next = new Date(now);
    if (hour >= 18) next.setDate(next.getDate() + 1);
    next.setHours(daylight ? 18 : 6, 0, 0, 0);
    clearTimeout(timer);
    timer = setTimeout(applyTheme, Math.max(1, next.getTime() - now.getTime()));
  }

  applyTheme();
  window.addEventListener('focus', applyTheme);
  window.addEventListener('pageshow', applyTheme);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) applyTheme();
  });
})();
