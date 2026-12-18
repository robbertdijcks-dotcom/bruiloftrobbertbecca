{
  const body = document.body;

  // ===== Animaties =====
  const rustig = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const start = () => body.classList.add('go');

  // 1. Zacht inkomen bij het scrollen
  const rv = document.querySelectorAll('main .band .wrap > *, main .band .grid3 > *, main .band .sws > *, main .faq details');
  if ('IntersectionObserver' in window && !rustig) {
    rv.forEach(el => el.classList.add('rv'));
    const io = new IntersectionObserver(items => {
      items.forEach(it => { if (it.isIntersecting) { it.target.classList.add('in'); io.unobserve(it.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    rv.forEach(el => io.observe(el));
  }

  // 3. Envelop bij het eerste bezoek (uit te zetten in config.js)
  const env = document.getElementById('envelop');
  let gezien = false;
  try { gezien = localStorage.getItem('envelop-gezien') === '1'; } catch (e) {}
  const opnieuw = /[?&]envelop/.test(location.search);
  const toon = env && (window.SITE || {}).envelop && !rustig && (!gezien || opnieuw);
  if (toon) {
    env.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    const knop = document.getElementById('env-open');
    const sluit = (snel) => {
      try { localStorage.setItem('envelop-gezien', '1'); } catch (e) {}
      if (!snel) knop.classList.add('open');
      setTimeout(() => { env.classList.add('weg'); document.documentElement.style.overflow = ''; start(); }, snel ? 0 : 2100);
      setTimeout(() => { env.hidden = true; }, snel ? 800 : 2900);
    };
    knop.addEventListener('click', () => sluit(false), { once: true });
    document.getElementById('env-skip').addEventListener('click', () => sluit(true), { once: true });
    knop.focus();
  } else {
    start();
  }

  const gast = body.dataset.gast; // "Dag" of "Avond"
  const begin = body.dataset.start, end = body.dataset.end; // "2027-05-07T14:30"

  // Aftellen naar het begin van de dag/avond (lokale tijd)
  const doel = new Date(begin + ':00');
  const zet = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  const tik = () => {
    let ms = doel - new Date();
    if (ms <= 0) { const c = document.getElementById('count'); if (c) c.innerHTML = '<p class="when" style="margin:0"><b>Vandaag is het zover!</b></p>'; return false; }
    const d = Math.floor(ms / 864e5); ms -= d * 864e5;
    const h = Math.floor(ms / 36e5); ms -= h * 36e5;
    zet('cd-d', d); zet('cd-h', h); zet('cd-m', Math.floor(ms / 6e4));
    return true;
  };
  if (tik()) setInterval(tik, 30000);

  // Agenda-bestand (.ics)
  const knop = document.getElementById('agenda');
  const noot = document.getElementById('agenda-note');
  if (knop) knop.addEventListener('click', () => {
    const f = s => s.replace(/[-:]/g, '') + '00';
    const ics = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Robbert en Becca//Bruiloft//NL', 'CALSCALE:GREGORIAN',
      'BEGIN:VTIMEZONE', 'TZID:Europe/Amsterdam',
      'BEGIN:DAYLIGHT', 'TZOFFSETFROM:+0100', 'TZOFFSETTO:+0200', 'TZNAME:CEST', 'DTSTART:19700329T020000', 'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU', 'END:DAYLIGHT',
      'BEGIN:STANDARD', 'TZOFFSETFROM:+0200', 'TZOFFSETTO:+0100', 'TZNAME:CET', 'DTSTART:19701025T030000', 'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU', 'END:STANDARD',
      'END:VTIMEZONE',
      'BEGIN:VEVENT', 'UID:bruiloft-robbert-becca-' + gast.toLowerCase() + '@bruiloftrobbertbecca.nl',
      'DTSTAMP:20261206T120000Z',
      'DTSTART;TZID=Europe/Amsterdam:' + f(begin), 'DTEND;TZID=Europe/Amsterdam:' + f(end),
      'SUMMARY:Bruiloft Robbert & Becca', 'LOCATION:\'t Sfeerhuys\\, Looimolenweg 15\\, 6542 JN Nijmegen',
      'DESCRIPTION:Alle informatie: ' + location.href.split('#')[0],
      'END:VEVENT', 'END:VCALENDAR'
    ].join('\r\n');
    try {
      const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
      const a = document.createElement('a');
      a.href = url; a.download = 'bruiloft-robbert-becca.ics';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      noot.textContent = 'Het agenda-bestand wordt gedownload. Open het om de bruiloft in je agenda te zetten.';
    } catch (e) {
      noot.textContent = 'Downloaden lukt hier niet. Zet vrijdag 7 mei 2027 vast in je agenda.';
    }
    noot.hidden = false;
  });

  // RSVP-formulier
  const form = document.getElementById('rsvp-form');
  if (form) {
    const ja = document.getElementById('ja-velden');
    const err = document.getElementById('f-err');
    const ok = document.getElementById('f-ok');
    const send = document.getElementById('f-send');
    const keuze = () => (form.querySelector('input[name=komt]:checked') || {}).value || '';
    // Namenvelden: één per persoon, de eerste is de invuller
    const lijst = document.getElementById('gasten');
    const aantalEl = form.elements.aantal;
    const tekenGasten = () => {
      const oud = [...lijst.querySelectorAll('input')].map(i => i.value);
      const n = parseInt(aantalEl.value, 10) || 1;
      lijst.innerHTML = '';
      for (let i = 0; i < n; i++) {
        const inp = document.createElement('input');
        inp.type = 'text'; inp.name = 'gastnaam'; inp.autocomplete = 'off';
        inp.setAttribute('aria-label', 'Naam persoon ' + (i + 1));
        inp.placeholder = i === 0 ? 'Jouw naam' : 'Naam persoon ' + (i + 1);
        inp.value = oud[i] !== undefined ? oud[i] : (i === 0 ? form.elements.naam.value.trim() : '');
        lijst.appendChild(inp);
      }
    };
    tekenGasten();
    aantalEl.addEventListener('change', tekenGasten);
    form.elements.naam.addEventListener('change', () => {
      const eerste = lijst.querySelector('input');
      if (eerste && !eerste.value) eerste.value = form.elements.naam.value.trim();
    });
    form.addEventListener('change', e => {
      if (e.target.name === 'komt') ja.hidden = keuze() !== 'Ja, ik ben erbij';
    });
    const fout = t => { err.textContent = t; err.hidden = false; };

    form.addEventListener('submit', async e => {
      e.preventDefault();
      err.hidden = true;
      const v = n => (form.elements[n] ? form.elements[n].value.trim() : '');
      if (v('website')) return; // spam-val
      if (!v('naam')) { fout('Vul je naam in.'); form.elements.naam.focus(); return; }
      if (!keuze()) { fout('Laat weten of je erbij bent.'); return; }
      const mail = form.elements.email;
      if (mail.value && !mail.checkValidity()) { fout('Dit e-mailadres klopt niet helemaal.'); mail.focus(); return; }

      const namen = [...lijst.querySelectorAll('input')].map(i => i.value.trim());
      if (keuze() === 'Ja, ik ben erbij' && namen.some(n => !n)) {
        fout('Vul de namen in van iedereen die komt.');
        const leeg = lijst.querySelector('input:placeholder-shown, input[value=""]');
        (lijst.querySelectorAll('input')[namen.findIndex(n => !n)] || leeg).focus();
        return;
      }
      const cfg = window.RSVP || {};
      const velden = cfg.velden || {};
      const komt = keuze() === 'Ja, ik ben erbij';
      const data = {
        naam: v('naam'), gast: gast, komt: keuze(),
        aantal: komt ? v('aantal') : '', gasten: komt ? namen.join(', ') : '', dieet: komt ? v('dieet') : '', liedje: komt ? v('liedje') : '',
        bericht: v('bericht'), email: v('email')
      };

      const klaar = (tekst) => {
        form.hidden = true;
        document.getElementById('f-ok-text').textContent = tekst;
        ok.hidden = false; ok.focus();
      };

      if (!cfg.action || !velden.naam) {
        klaar('Dit is een voorbeeld: het formulier is nog niet gekoppeld, dus er is niets verstuurd.');
        return;
      }
      const params = new URLSearchParams();
      for (const k in data) if (velden[k] && data[k] !== '') params.append(velden[k], data[k]);
      send.disabled = true; send.textContent = 'Even geduld...';
      try {
        await fetch(cfg.action, { method: 'POST', mode: 'no-cors', body: params });
        klaar(komt
          ? 'Wat fijn dat je erbij bent! We hebben je antwoord ontvangen en kijken ernaar uit om samen het glas te heffen.'
          : 'Jammer dat je er niet bij kunt zijn. Bedankt voor het laten weten, we denken aan je op onze dag.');
      } catch (x) {
        send.disabled = false; send.textContent = 'Verstuur mijn antwoord';
        fout('Versturen lukte niet. Probeer het zo nog eens, of laat het onze ceremoniemeester weten.');
      }
    });
  }
}

// Kattenpootje linksonder: pootafdrukjes lopen over de voet en er klinkt een stille miauw
(() => {
  const knop = document.getElementById('poot');
  if (!knop) return;
  const voet = knop.closest('footer');
  let bezig = false;
  knop.addEventListener('click', () => {
    if (bezig) return;
    bezig = true;
    knop.classList.remove('tik'); void knop.offsetWidth; knop.classList.add('tik');
    const vorm = knop.querySelector('svg').outerHTML;
    const breed = voet.clientWidth;
    const n = Math.max(5, Math.min(12, Math.floor((breed - 120) / 70)));
    const weg = [];
    for (let i = 0; i < n; i++) {
      const s = document.createElement('span');
      s.className = 'spoor';
      s.innerHTML = vorm;
      s.style.left = (64 + i * (breed - 140) / (n - 1)) + 'px';
      s.style.bottom = (i % 2 ? 16 : 30) + 'px';
      s.style.setProperty('--r', 'rotate(90deg)');
      s.style.animationDelay = (i * 0.22) + 's';
      voet.appendChild(s); weg.push(s);
    }
    const m = document.createElement('span');
    m.className = 'miauw'; m.textContent = 'miauw!';
    voet.appendChild(m); weg.push(m);
    setTimeout(() => { weg.forEach(e => e.remove()); bezig = false; }, n * 220 + 2800);
  });
})();
