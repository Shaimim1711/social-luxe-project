(() => {
  'use strict';
  const header = document.querySelector('.site-header');
  const menuButton = document.querySelector('.menu-toggle');
  const menu = document.querySelector('.mobile-menu');
  const closeMenu = () => {
    if (!menuButton || !menu) return;
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open menu');
    menu.hidden = true;
    document.body.classList.remove('menu-open');
    document.querySelectorAll('main, .site-footer').forEach(element => { element.inert = false; });
  };
  if (menuButton && menu) {
    menuButton.addEventListener('click', () => {
      const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
      menuButton.setAttribute('aria-expanded', String(!isOpen));
      menuButton.setAttribute('aria-label', isOpen ? 'Open menu' : 'Close menu');
      menu.hidden = isOpen;
      document.body.classList.toggle('menu-open', !isOpen);
      document.querySelectorAll('main, .site-footer').forEach(element => { element.inert = !isOpen; });
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !menu.hidden) { closeMenu(); menuButton.focus(); }
    });
    menu.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
    window.matchMedia('(min-width: 801px)').addEventListener('change', event => { if (event.matches) closeMenu(); });
  }
  const updateHeader = () => { if (header) header.classList.toggle('scrolled', window.scrollY > 20); };
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const motionToggle = document.getElementById('motion-toggle');
  if (motionToggle) {
    let motionPaused = reducedMotion.matches;
    const setMotion = () => {
      document.body.classList.toggle('motion-paused', motionPaused);
      motionToggle.setAttribute('aria-pressed', String(motionPaused));
      motionToggle.innerHTML = motionPaused ? '<span aria-hidden="true">▷</span> Resume motion' : '<span aria-hidden="true">Ⅱ</span> Pause motion';
      window.dispatchEvent(new CustomEvent('sl-motion-change', { detail: { paused: motionPaused } }));
    };
    motionToggle.addEventListener('click', () => { motionPaused = !motionPaused; setMotion(); });
    reducedMotion.addEventListener('change', () => { motionPaused = reducedMotion.matches; setMotion(); });
    setMotion();
  }

  document.querySelectorAll('[data-gallery]').forEach(gallery => {
    const rail = gallery.querySelector('.project-rail');
    const prev = gallery.querySelector('.gallery-prev');
    const next = gallery.querySelector('.gallery-next');
    const updateControls = () => {
      if (prev) prev.disabled = rail.scrollLeft < 5;
      if (next) next.disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 5;
    };
    const scrollGallery = direction => {
      const card = [...rail.querySelectorAll('.project-card')].find(card => !card.hidden);
      rail.scrollBy({ left: direction * ((card?.getBoundingClientRect().width || 300) + (Number.parseFloat(getComputedStyle(rail).columnGap) || 0)), behavior: reducedMotion.matches ? 'instant' : 'smooth' });
    };
    prev?.addEventListener('click', () => scrollGallery(-1));
    next?.addEventListener('click', () => scrollGallery(1));
    rail.addEventListener('scroll', updateControls, { passive: true });
    rail.addEventListener('keydown', event => {
      if (event.target !== rail) return;
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); scrollGallery(event.key === 'ArrowRight' ? 1 : -1); }
    });
    gallery.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
      gallery.querySelectorAll('[data-filter]').forEach(item => { const active = item === button; item.classList.toggle('active', active); item.setAttribute('aria-pressed', String(active)); });
      let count = 0;
      rail.querySelectorAll('.project-card').forEach(card => { card.hidden = button.dataset.filter !== 'all' && button.dataset.filter !== card.dataset.category; if (!card.hidden) count++; });
      rail.scrollTo({ left: 0, behavior: 'instant' });
      const status = gallery.querySelector('.gallery-status');
      if (status) status.textContent = count + (count === 1 ? ' project' : ' projects');
      updateControls();
    }));
    new ResizeObserver(updateControls).observe(rail);
    updateControls();
  });

  const projectData = document.getElementById('projects-data');
  const projectDialog = document.getElementById('project-dialog');
  if (projectData && projectDialog && typeof projectDialog.showModal === 'function') {
    const projects = JSON.parse(projectData.textContent);
    let currentProject = null;
    let photoIndex = 0;
    let opener = null;
    const photo = document.getElementById('dialog-photo');
    const showPhoto = () => {
      photo.src = '/assets/projects/' + currentProject.photos[photoIndex] + '.jpg';
      photo.alt = currentProject.credit + ' — photo ' + (photoIndex + 1);
      document.getElementById('photo-count').textContent = (photoIndex + 1) + ' / ' + currentProject.photos.length;
      document.querySelector('.dialog-photo-controls').hidden = currentProject.photos.length < 2;
    };
    const openProject = (id, trigger, changeUrl = true) => {
      const project = projects.find(item => item.id === id);
      if (!project) return;
      opener = trigger || document.activeElement;
      currentProject = project; photoIndex = 0;
      document.getElementById('project-title').textContent = project.title;
      document.getElementById('project-category').textContent = project.categoryLabel;
      document.getElementById('project-description').textContent = project.description;
      document.getElementById('project-place').textContent = project.place;
      document.getElementById('project-date').textContent = project.date;
      document.getElementById('project-credit').textContent = project.credit;
      document.getElementById('project-source').href = project.source;
      const photoSource = document.getElementById('project-photo-source');
      photoSource.hidden = !project.photoSource;
      if (project.photoSource) photoSource.href = project.photoSource;
      const logo = document.getElementById('dialog-logo');
      logo.replaceChildren();
      if (project.logo) { const img = document.createElement('img'); img.src = '/assets/logos/' + project.logo; img.alt = project.partner; logo.append(img); }
      showPhoto();
      if (changeUrl) history.pushState({ project: id }, '', '#' + id);
      if (!projectDialog.open) projectDialog.showModal();
      projectDialog.scrollTop = 0;
      document.body.classList.add('dialog-open');
      projectDialog.querySelector('.dialog-close').focus({ preventScroll: true });
    };
    document.addEventListener('click', event => {
      const link = event.target.closest('[data-project]');
      if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      // Visual loop copies open the same case, then restore focus to its accessible original.
      const trigger = link.closest('[data-gallery-copy]')
        ? document.querySelector('[data-original] [data-project="' + link.dataset.project + '"]') || link
        : link;
      event.preventDefault();
      openProject(link.dataset.project, trigger);
    });
    document.getElementById('photo-prev').addEventListener('click', () => { photoIndex = (photoIndex - 1 + currentProject.photos.length) % currentProject.photos.length; showPhoto(); });
    document.getElementById('photo-next').addEventListener('click', () => { photoIndex = (photoIndex + 1) % currentProject.photos.length; showPhoto(); });
    projectDialog.querySelector('.dialog-close').addEventListener('click', () => projectDialog.close());
    projectDialog.addEventListener('click', event => { if (event.target === projectDialog) { const rect = projectDialog.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) projectDialog.close(); } });
    projectDialog.addEventListener('close', () => {
      document.body.classList.remove('dialog-open');
      if (currentProject && location.hash === '#' + currentProject.id) history.replaceState(null, '', location.pathname + location.search);
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    });
    const readHash = () => {
      const id = location.hash.slice(1);
      if (projects.some(project => project.id === id)) openProject(id, null, false);
      else if (projectDialog.open) projectDialog.close();
    };
    window.addEventListener('hashchange', readHash);
    readHash();
  }

  const form = document.getElementById('guided-enquiry');
  if (!form) return;
  const stepEls = [...form.querySelectorAll('[data-enquiry-step]')];
  const stepMap = Object.fromEntries(stepEls.map(el => [el.dataset.enquiryStep, el]));
  const flow = ['service', 'interest', 'brief', 'context', 'timing', 'name', 'email'];
  const choices = {
    marketing: ['Social media management', 'Social Makeover', 'Training for our team', 'Creator partnerships or events', 'Something else'],
    concierge: ['Dining reservation', 'Accommodation', 'A private occasion', 'Something else']
  };
  const next = document.getElementById('guided-next');
  const back = document.getElementById('guided-back');
  const progress = document.getElementById('guided-progress');
  const progressText = document.getElementById('guided-progress-text');
  const error = document.getElementById('guided-error');
  const result = document.getElementById('guided-result');
  const interestWrap = document.getElementById('guided-interests');
  const context = document.getElementById('guided-context');
  const timing = document.getElementById('guided-timing');
  const brief = document.getElementById('guided-brief');
  const name = document.getElementById('guided-name');
  const email = document.getElementById('guided-email');
  let index = 0;
  let applied = '';
  const service = () => form.querySelector('[name="service"]:checked')?.value || '';
  function clearError() {
    error.hidden = true;
    error.textContent = '';
    form.querySelectorAll('[aria-invalid]').forEach(el => el.removeAttribute('aria-invalid'));
  }
  function configure(which) {
    if (!choices[which] || applied === which) return;
    if (applied) { context.value = ''; timing.value = ''; brief.value = ''; }
    applied = which;
    interestWrap.replaceChildren();
    for (const option of choices[which]) {
      const label = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = 'interest';
      input.value = option;
      const span = document.createElement('span');
      span.textContent = option;
      label.append(input, span);
      interestWrap.append(label);
    }
    const concierge = which === 'concierge';
    const question = concierge ? 'Where are you planning to go?' : 'What’s your brand or venue?';
    stepMap.context.querySelector('legend').textContent = question;
    stepMap.context.querySelector('label').textContent = question;
    document.getElementById('guided-context-hint').textContent = concierge ? 'A city or venue is enough. You can skip this.' : 'Add a name if it helps. You can skip this.';
    document.getElementById('guided-timing-hint').textContent = concierge ? 'Add your preferred date or dates, if you know them.' : 'Add your preferred launch date or a rough timeframe, if you know it.';
    document.getElementById('guided-brief-hint').textContent = concierge ? 'Tell us what you’d like to book and, if relevant, how many guests.' : 'Tell us what you’d like to achieve for your brand.';
  }
  function show(focus) {
    const key = flow[index];
    stepEls.forEach(el => { el.hidden = el !== stepMap[key]; });
    back.hidden = index === 0;
    progress.value = index + 1;
    progressText.textContent = 'Question ' + (index + 1) + ' of ' + flow.length;
    next.textContent = key === 'email' ? 'Finish preview' : ['context','timing'].includes(key) ? 'Continue or skip' : 'Continue';
    clearError();
    if (focus) stepMap[key].querySelector('legend').focus();
  }
  function reject(message, el) {
    error.textContent = message;
    error.hidden = false;
    el?.setAttribute('aria-invalid', 'true');
    el?.focus();
  }
  function preselect() {
    const initial = new URLSearchParams(window.location.search).get('service');
    if (initial === 'marketing' || initial === 'concierge') {
      form.querySelector('[name="service"][value="' + initial + '"]').checked = true;
      configure(initial);
    }
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    const key = flow[index];
    if (key === 'service') {
      if (!service()) return reject('Choose Marketing or Luxe Concierge to continue.', stepMap.service.querySelector('input'));
      configure(service());
    }
    if (key === 'interest' && !interestWrap.querySelector('input:checked')) return reject('Choose the option that fits best.', interestWrap.querySelector('input'));
    if (key === 'brief' && brief.value.trim().length < 10) return reject('Add a short description of your request.', brief);
    if (key === 'name' && !name.value.trim()) return reject('Enter a name to continue.', name);
    if (key === 'email' && !email.validity.valid) return reject('Enter an email address in the right format.', email);
    if (index < flow.length - 1) { index += 1; show(true); return; }
    form.reset();
    applied = '';
    interestWrap.replaceChildren();
    form.hidden = true;
    result.hidden = false;
    result.querySelector('h2').focus();
  });
  form.addEventListener('input', clearError);
  back.addEventListener('click', () => { if (index > 0) index -= 1; show(true); });
  document.getElementById('guided-restart').addEventListener('click', () => {
    index = 0;
    preselect();
    result.hidden = true;
    form.hidden = false;
    show(true);
  });
  preselect();
  form.hidden = false;
  show(false);
})();
