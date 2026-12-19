/* Zwevende gouden blaadjes: rustig achter de kaart bovenaan, en een kort buitje na het versturen van de RSVP. */
{
  const rust = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const blad = '<svg viewBox="0 0 40 80" aria-hidden="true"><path d="M20 2C34 18 38 44 20 78C2 44 6 18 20 2Z" fill="url(#bladgoud)"/><path d="M20 6V76" stroke="#8C6A28" stroke-width="1.2" fill="none" opacity=".55"/></svg>';
  const r = (a, b) => a + Math.random() * (b - a);
  const stuk = (x, extra = '') =>
    `<span class="blad${extra}" style="--x:${x}%;--w:${r(11, 20).toFixed(1)}px;--t:${r(11, 18).toFixed(1)}s;--d:${(-r(0, 18)).toFixed(1)}s;--dx:${r(-70, 70).toFixed(0)}px;--r:${r(2.6, 5).toFixed(1)}s;--z:${r(0, 360).toFixed(0)}deg">${blad}</span>`;

  /* één verloop voor alle blaadjes */
  document.body.insertAdjacentHTML('afterbegin', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="bladgoud" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#B8954E"/><stop offset=".35" stop-color="#EBD9A6"/><stop offset=".6" stop-color="#C9A45C"/><stop offset="1" stop-color="#9C7A3A"/></linearGradient></defs></svg>');

  const hero = document.querySelector('.hero');
  if (hero && !rust) {
    const smal = matchMedia('(max-width: 600px)').matches;
    let html = '', voor = '';
    if (smal) {
      /* telefoon: weinig ruimte naast de kaart, dus een paar langs de randen, ervoor maar half doorzichtig */
      for (let i = 0; i < 4; i++) html += stuk(r(-4, 9));
      for (let i = 0; i < 4; i++) html += stuk(r(88, 100));
      voor = Array.from({ length: 3 }, (_, i) => stuk(i % 2 ? r(0, 8) : r(90, 98))).join('');
    } else {
      /* groot scherm: in het ivoren vlak links en rechts van de kaart */
      for (let i = 0; i < 6; i++) html += stuk(r(2, 30));
      for (let i = 0; i < 6; i++) html += stuk(r(70, 97));
    }
    const laag = document.createElement('div');
    laag.className = 'blaadjes';
    laag.setAttribute('aria-hidden', 'true');
    laag.innerHTML = html;
    hero.prepend(laag);
    const lagen = [laag];
    if (voor) {
      const v = document.createElement('div');
      v.className = 'blaadjes voorlaag';
      v.setAttribute('aria-hidden', 'true');
      v.innerHTML = voor;
      hero.appendChild(v);
      lagen.push(v);
    }
    const hoogte = () => lagen.forEach(l => l.style.setProperty('--h', hero.offsetHeight + 80 + 'px'));
    hoogte();
    const meet = new ResizeObserver(hoogte);
    meet.observe(hero);
    /* alleen bewegen zolang de kaart in beeld is */
    const kijk = new IntersectionObserver(e => lagen.forEach(l => l.classList.toggle('stil', !e[0].isIntersecting)));
    kijk.observe(hero);
  }

  /* RSVP verstuurd: één kort buitje over het bedankbericht */
  const ok = document.getElementById('f-ok');
  if (ok && !rust) {
    const buitje = () => {
      const laag = document.createElement('div');
      laag.className = 'blaadjes buitje';
      laag.setAttribute('aria-hidden', 'true');
      laag.innerHTML = Array.from({ length: 16 }, () => stuk(r(0, 96))).join('');
      laag.querySelectorAll('.blad').forEach(b => { b.style.setProperty('--d', (-r(0, 1.2)).toFixed(1) + 's'); b.style.setProperty('--t', r(3.2, 4.8).toFixed(1) + 's'); });
      const sectie = ok.closest('section') || ok.parentElement;
      laag.style.setProperty('--h', sectie.offsetHeight + 80 + 'px');
      sectie.appendChild(laag);
      setTimeout(() => laag.remove(), 6000);
    };
    const let_op = new MutationObserver(() => { if (!ok.hidden) buitje(); });
    let_op.observe(ok, { attributes: true, attributeFilter: ['hidden'] });
  }
}
