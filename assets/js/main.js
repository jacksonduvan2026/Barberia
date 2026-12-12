/* D'LUXE BARBER: menú, visor de fotos, botón flotante y día actual. */
(() => {
  document.documentElement.classList.add('js');
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];

  // Menú móvil
  const menu = $('.menu'), burger = $('.burger');
  const setMenu = open => {
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  };
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  menu.addEventListener('click', e => e.target.closest('a') && setMenu(false));
  document.addEventListener('click', e => e.target.closest('.top') || setMenu(false));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); burger.focus(); }
  });

  // Visor de la galería (sin JS, cada foto se abre como imagen normal)
  const viewer = $('.viewer'), shots = $$('.shot');
  if (viewer.showModal) {
    const img = viewer.querySelector('img'), title = $('#v-title'), ask = viewer.querySelector('a');
    let current = 0, startX = null;
    const show = i => {
      current = (i + shots.length) % shots.length;
      const shot = shots[current], name = shot.dataset.title;
      img.src = shot.href;
      img.alt = name;
      title.textContent = name;
      let text = `Hola, me interesa el corte «${name}» (foto ${current + 1}) de la galería de D’LUXE BARBER. ¿Me pueden dar información?`;
      // Ya publicada, el mensaje incluye el enlace a la foto
      if (location.protocol.startsWith('http') && shot.getAttribute('href').startsWith('assets/')) text += `\nFoto: ${shot.href}`;
      ask.href = `https://wa.me/573004617389?text=${encodeURIComponent(text)}`;
    };
    shots.forEach((shot, i) => shot.addEventListener('click', e => { e.preventDefault(); show(i); viewer.showModal(); }));
    viewer.addEventListener('click', e => {
      const act = e.target.closest('button')?.dataset.act;
      if (act === 'close' || e.target === viewer) viewer.close();
      if (act === 'prev') show(current - 1);
      if (act === 'next') show(current + 1);
    });
    viewer.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') show(current - 1);
      if (e.key === 'ArrowRight') show(current + 1);
    });
    img.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
    img.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
    });
  }

  // El botón flotante se oculta donde ya hay un acceso a WhatsApp a la vista, para no tapar contenido
  const float = $('.float'), seen = new Set();
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target));
      float.classList.toggle('off', seen.size > 0);
    }, { rootMargin: '-80px 0px -40px 0px' });
    $$('.hero, .price-grid, .visit, footer').forEach(el => io.observe(el));
  }

  // Resalta el horario de hoy según la hora de Bogotá
  const day = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Bogota' })).getDay();
  $$('.hours div').forEach(row => row.classList.toggle('today', row.dataset.days.includes(day)));
})();
