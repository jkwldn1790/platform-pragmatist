// Apply the saved preference before first paint.
(() => {
  const root = document.documentElement;
  let theme = root.dataset.themeDefault;
  try {
    theme = localStorage.getItem("theme") || theme;
  } catch {}
  root.classList.toggle("dark", theme === "dark" ||
    (theme === "system" && matchMedia("(prefers-color-scheme: dark)").matches));
})();
