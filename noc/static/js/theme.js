(() => {
  const root = document.documentElement;
  const button = document.querySelector('.theme-toggle');
  let theme = localStorage.getItem('noc-theme') === 'light' ? 'light' : 'dark';

  function render() {
    root.dataset.theme = theme;
    const light = theme === 'light';
    const english = root.lang === 'en';
    button.textContent = light ? (english ? '☾ Dark' : '☾ Tối') : (english ? '☀ Light' : '☀ Sáng');
    button.setAttribute('aria-pressed', String(light));
    button.setAttribute('aria-label', light ? (english ? 'Switch to dark theme' : 'Chuyển sang giao diện tối') : (english ? 'Switch to light theme' : 'Chuyển sang giao diện sáng'));
  }

  button.addEventListener('click', () => {
    theme = theme === 'light' ? 'dark' : 'light';
    localStorage.setItem('noc-theme', theme);
    render();
  });
  new MutationObserver(render).observe(root, {attributes: true, attributeFilter: ['lang']});
  render();
})();
