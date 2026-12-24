// Applies the saved theme before first paint (no flash). Kept in its own file
// so the Content-Security-Policy can forbid inline scripts.
(function () {
  var t = null;
  try { t = localStorage.getItem('theme'); } catch (e) { /* storage unavailable */ }
  document.documentElement.dataset.theme = t || 'cream';
})();
