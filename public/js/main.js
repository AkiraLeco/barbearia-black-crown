(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  // Header + menu mobile
  const header = $('#header'), menu = $('#menu'), burger = $('#burger');
  const onScroll = () => header.classList.toggle('scrolled', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  const closeMenu = () => {
    menu.classList.remove('open');
    burger.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
  };
  burger.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    burger.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
  });
  $$('a', menu).forEach(a => a.addEventListener('click', closeMenu));

  // Reveal ao rolar
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  $$('.reveal').forEach(el => io.observe(el));

  // Contadores
  const counter = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target, end = +el.dataset.count, plus = 'plus' in el.dataset;
      const start = performance.now(), dur = 1800;
      const tick = now => {
        const p = Math.min((now - start) / dur, 1);
        el.textContent = Math.floor(end * (1 - Math.pow(1 - p, 3))).toLocaleString('pt-BR') + (p === 1 && plus ? '+' : '');
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      counter.unobserve(el);
    });
  }, { threshold: 0.5 });
  $$('[data-count]').forEach(el => counter.observe(el));

  // Carrossel
  const slides = $$('#carousel .slide'), dots = $('#dots');
  let idx = 0, timer;
  const show = i => {
    idx = (i + slides.length) % slides.length;
    slides.forEach((s, n) => s.classList.toggle('active', n === idx));
    $$('button', dots).forEach((d, n) => d.classList.toggle('on', n === idx));
  };
  slides.forEach((_, n) => {
    const b = document.createElement('button');
    b.setAttribute('aria-label', 'Depoimento ' + (n + 1));
    b.addEventListener('click', () => { show(n); restart(); });
    dots.appendChild(b);
  });
  const restart = () => { clearInterval(timer); timer = setInterval(() => show(idx + 1), 5500); };
  show(0); restart();

  // Lightbox
  const lb = $('#lightbox'), lbImg = $('img', lb);
  const closeLb = () => { lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true'); };
  $$('.gallery a').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    lbImg.src = a.href;
    lbImg.alt = $('img', a).alt;
    lb.classList.add('open');
    lb.setAttribute('aria-hidden', 'false');
  }));
  lb.addEventListener('click', closeLb);
  addEventListener('keydown', e => { if (e.key === 'Escape') closeLb(); });

  // Formulário. true: confere os campos, mas não envia nada. Para um cliente, troque por false e ligue o servidor.
  const DEMONSTRACAO = true;
  const form = $('#form'), msg = $('#formMsg');
  const today = new Date().toISOString().split('T')[0];
  form.data.min = today;
  form.addEventListener('submit', async e => {
    e.preventDefault();
    let ok = true;
    $$('input, select', form).forEach(f => {
      const bad = !f.value.trim() || (f.name === 'tel' && f.value.replace(/\D/g, '').length < 10);
      f.classList.toggle('invalid', bad);
      if (bad) ok = false;
    });
    msg.className = 'form-msg ' + (ok ? 'ok' : 'err');
    if (!ok) { msg.textContent = 'Preencha todos os campos corretamente.'; return; }
    if (DEMONSTRACAO) {
      msg.textContent = 'Demonstração: os campos estão certos, mas nada foi enviado. No site de verdade, o pedido chega à barbearia.';
      form.reset();
      return;
    }
    const btn = $('button[type=submit]', form);
    btn.disabled = true;
    try {
      const res = await fetch('/api/agendamentos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form)))
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.erro || 'Não foi possível agendar.');
      msg.textContent = `Agendamento confirmado, ${form.nome.value.split(' ')[0]}! Enviaremos os detalhes pelo WhatsApp.`;
      form.reset();
    } catch (err) {
      msg.className = 'form-msg err';
      msg.textContent = err.message;
    } finally {
      btn.disabled = false;
    }
  });
})();
