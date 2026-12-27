/* Copy buttons and full-size pictures. */
(() => {
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* Copy buttons */
  $$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    const was = b.textContent, text = b.dataset.copy || b.parentElement.querySelector('p').innerText;
    try { await navigator.clipboard.writeText(text); b.textContent = 'Copied'; }
    catch { b.textContent = 'Copy failed'; }
    setTimeout(() => { b.textContent = was; }, 1600);
  }));

  /* Full-size pictures, shown in their original colours */
  const zooms = $$('[data-zoom]');
  if (zooms.length) {
    const d = document.createElement('dialog');
    d.setAttribute('aria-label', 'Full-size picture');
    d.innerHTML = '<img alt=""><div><p></p><button data-go="-1">Previous</button><button data-go="1">Next</button><button data-close>Close</button></div>';
    document.body.append(d);
    let i = 0;
    const put = n => {
      i = (n + zooms.length) % zooms.length;
      const img = zooms[i].querySelector('img');
      d.querySelector('img').src = zooms[i].dataset.zoom || img.currentSrc || img.src;
      d.querySelector('img').alt = d.querySelector('p').textContent = img.alt;
    };
    if (zooms.length < 2) $$('[data-go]', d).forEach(b => b.remove());
    zooms.forEach((z, n) => z.addEventListener('click', () => { put(n); d.showModal(); document.documentElement.classList.add('body-lock'); }));
    d.addEventListener('click', e => {
      if (e.target.dataset.go) put(i + +e.target.dataset.go);
      else if (e.target.dataset.close !== undefined || e.target === d) d.close();
    });
    d.addEventListener('keydown', e => { if (e.key === 'ArrowRight') put(i + 1); if (e.key === 'ArrowLeft') put(i - 1); });
    d.addEventListener('close', () => document.documentElement.classList.remove('body-lock'));
  }
})();
