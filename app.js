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
  const route = form.dataset.route;
  const legacy = new URLSearchParams(window.location.search).get('service');
  if (route === 'general' && (legacy === 'marketing' || legacy === 'concierge')) {
    window.location.replace('/enquire/' + legacy + '/');
    return;
  }
  const byId = id => document.getElementById('guided-' + id);
  const steps = [...form.querySelectorAll('[data-enquiry-step]')];
  const profiles = {
    marketing: {
      title: 'Your project',
      context: 'Website or social profile (optional)',
      placeholder: 'Website or @handle',
      services: [
        ['management', 'Social media management'],
        ['makeover', 'Social Makeover'],
        ['training', 'Team training'],
        ['partnerships', 'Creator partnerships & events'],
        ['other', 'Something else']
      ]
    },
    concierge: {
      title: 'Your plans',
      context: 'City or venue',
      placeholder: 'e.g. Bali or a specific restaurant',
      services: [
        ['dining', 'Dining & nightlife'],
        ['stay', 'Villas & stays'],
        ['transport', 'Drivers & transfers'],
        ['occasion', 'Events & experiences'],
        ['visa', 'Visa assistance'],
        ['other', 'Something else']
      ]
    }
  };
  const cfg = profiles[route];
  const interests = byId('interests');
  const brief = byId('brief');
  const start = byId('start');
  const end = byId('end');
  const error = byId('error');
  let index = 0;

  function addChoice(parent, name, value, text, type) {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = type;
    input.name = name;
    input.value = value;
    const span = document.createElement('span');
    span.textContent = text;
    label.append(input, span);
    parent.append(label);
  }

  if (cfg) {
    byId('request-title').textContent = cfg.title;
    byId('context-label').textContent = cfg.context;
    byId('context').placeholder = cfg.placeholder;
    byId('context').required = route === 'concierge';
    byId('context-row').hidden = false;
    byId('services-row').hidden = false;
    byId('timing').hidden = false;
    for (const [id, label] of cfg.services) addChoice(interests, 'service', id, label, 'checkbox');
  }

  function syncRequest() {
    if (!cfg) return;
    const selected = [...interests.querySelectorAll('input:checked')].map(input => input.value);
    const other = selected.includes('other');
    byId('brief-row').hidden = !other;
    brief.required = other;
    brief.disabled = !other;
    byId('brief-label').textContent = 'Tell us a little more';
    const showGuests = route === 'concierge' && selected.some(item => item === 'dining' || item === 'occasion');
    byId('guests').hidden = !showGuests;
    byId('context-row').classList.toggle('has-guests', showGuests);
    byId('party').disabled = !showGuests;
  }

  function syncDates() {
    const mode = form.querySelector('[name="date-mode"]:checked').value;
    byId('dates').hidden = mode === 'flexible';
    byId('dates').classList.toggle('is-range', mode === 'range');
    byId('end-row').hidden = mode !== 'range';
    byId('start-label').textContent = mode === 'range' ? 'Start date' : 'Date';
    start.disabled = mode === 'flexible';
    end.disabled = mode !== 'range';
    end.min = start.value;
  }

  function syncContact() {
    const whatsapp = form.querySelector('[name=contact-mode]:checked').value === 'whatsapp';
    byId('email').required = !whatsapp;
    byId('phone').required = whatsapp;
    byId('email-optional').hidden = !whatsapp;
    byId('phone-optional').hidden = whatsapp;
  }

  function clearError() {
    error.hidden = true;
    error.textContent = '';
    form.querySelectorAll('[aria-invalid]').forEach(el => {
      el.removeAttribute('aria-invalid');
      el.removeAttribute('aria-describedby');
    });
  }

  function reject(message, el) {
    error.textContent = message;
    error.hidden = false;
    el.setAttribute('aria-invalid', 'true');
    el.setAttribute('aria-describedby', error.id);
    el.focus();
  }

  function show(focus) {
    steps.forEach((step, i) => { step.hidden = i !== index; });
    byId('back').hidden = index === 0;
    byId('progress').value = index + 1;
    byId('progress-text').textContent = 'Step ' + (index + 1) + ' of ' + steps.length;
    byId('next').textContent = index === steps.length - 1 ? 'Finish preview' : 'Continue';
    clearError();
    if (focus) {
      steps[index].querySelector('legend').focus({ preventScroll: true });
      if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (index === 0) {
      if (!byId('first').value.trim()) return reject('Enter your first name.', byId('first'));
      if (!byId('last').value.trim()) return reject('Enter your last name.', byId('last'));
    } else if (index === 1) {
      if (byId('context').required && !byId('context').value.trim()) return reject('Add a city or venue.', byId('context'));
      if (cfg && !interests.querySelector('input:checked')) return reject('Select at least one option.', interests.querySelector('input'));
      if (brief.required && !brief.value.trim()) return reject('Add a short note about your enquiry.', brief);
      if (cfg && !start.disabled && (!start.value || !start.validity.valid)) { byId('timing').open = true; return reject('Choose a date, or select Flexible.', start); }
      if (cfg && !end.disabled && (!end.value || !end.validity.valid)) { byId('timing').open = true; return reject('Choose an end date on or after the start date.', end); }
    } else {
      if (byId('phone').required && byId('phone').value.replace(/\D/g, '').length < 6) return reject('Enter the number you use for WhatsApp.', byId('phone'));
      if (!byId('email').validity.valid) return reject('Enter a valid email address.', byId('email'));
    }
    if (index < steps.length - 1) { index++; show(true); return; }
    form.reset();
    syncRequest();
    syncDates();
    syncContact();
    byId('timing').open = false;
    form.hidden = true;
    byId('result').hidden = false;
    byId('result').querySelector('h2').focus();
  });
  form.addEventListener('input', event => {
    clearError();
    if (event.target.name === 'contact-mode') syncContact();
    if (event.target.name === 'service') syncRequest();
    if (event.target.name === 'date-mode' || event.target === start) syncDates();
  });
  byId('back').addEventListener('click', () => { if (index) { index--; show(true); } });
  byId('restart').addEventListener('click', () => {
    index = 0;
    byId('result').hidden = true;
    form.hidden = false;
    show(true);
  });
  syncRequest();
  syncDates();
  syncContact();
  form.hidden = false;
  show(false);
})();
