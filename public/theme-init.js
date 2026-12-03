// Applies the saved (or system) colour theme before first paint — no light/dark flash.
// Kept as a tiny external file so the Content-Security-Policy can forbid inline scripts.
(function () {
  var theme = 'dark';
  try {
    var prefs = JSON.parse(localStorage.getItem('mll:prefs:v1') || '{}');
    if (prefs.theme === 'light' || prefs.theme === 'dark') theme = prefs.theme;
    else if (window.matchMedia('(prefers-color-scheme: light)').matches) theme = 'light';
  } catch (e) {}
  var root = document.documentElement;
  root.classList.toggle('dark', theme === 'dark');
  root.style.colorScheme = theme;
})();
