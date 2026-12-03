(() => {
  'use strict';

  const STORAGE_KEY = 'cartas-navidad-v1';
  const MAX_MESSAGE = 280;
  const MIN_MESSAGE = 12;

  const DEFAULTS = {
    recipient: 'Mamá',
    relation: 'familia',
    message: 'Que esta Navidad te traiga la calma de la nieve y el calor de los que te queremos. Gracias por cada invierno a tu lado.',
    signature: 'Lucía',
    palette: 'abeto',
    motif: 'acebo',
    script: 'caveat'
  };

  const PALETTES = { abeto: 'Abeto', oxido: 'Óxido', noche: 'Noche', vino: 'Vino' };
  const MOTIFS = {
    acebo: 'Acebo', estrella: 'Estrella', copo: 'Copo', rama: 'Rama',
    campana: 'Campana', reno: 'Reno', angel: 'Ángel'
  };

  const PALETTE_TOKENS = {
    abeto: { paper: '#f1ebdd', ink: '#1d3b2c', accent: '#a9402a', gold: '#9c7f45' },
    oxido: { paper: '#f4e7d6', ink: '#78321f', accent: '#2e4a3a', gold: '#a8783c' },
    noche: { paper: '#e9e6d8', ink: '#1b2b46', accent: '#9a6a32', gold: '#b08c55' },
    vino: { paper: '#f0e7e2', ink: '#551e2b', accent: '#31504a', gold: '#a5854f' }
  };

  const TEMPLATES = [
    { id: 'nochebuena', name: 'Nochebuena', palette: 'abeto', motif: 'acebo', script: 'caveat' },
    { id: 'belen', name: 'Belén', palette: 'noche', motif: 'estrella', script: 'clasica' },
    { id: 'escarcha', name: 'Escarcha', palette: 'abeto', motif: 'copo', script: 'clasica' },
    { id: 'invernadero', name: 'Invernadero', palette: 'oxido', motif: 'rama', script: 'caveat' },
    { id: 'repique', name: 'Repique', palette: 'vino', motif: 'campana', script: 'clasica' },
    { id: 'trineo', name: 'Trineo', palette: 'noche', motif: 'reno', script: 'caveat' },
    { id: 'anunciacion', name: 'Anunciación', palette: 'vino', motif: 'angel', script: 'caveat' }
  ];
  const SIGNOFFS = {
    familia: 'Con todo mi cariño,',
    amistad: 'Un abrazo enorme,',
    pareja: 'Te quiero,',
    trabajo: 'Mis mejores deseos,',
    otro: 'Con cariño,'
  };
  const SUGGESTIONS = {
    familia: [
      'Gracias por ser el lugar al que siempre vuelvo.',
      'Que este año la mesa se llene otra vez de risas.',
      'No sé qué haría sin tus sobremesas eternas.'
    ],
    amistad: [
      'Brindo por otro año de risas y planes a medias.',
      'Gracias por estar incluso cuando no escribo.',
      'Que nunca nos falten excusas para vernos.'
    ],
    pareja: [
      'Contigo hasta las luces de enero.',
      'Mi sitio favorito sigue siendo donde estás tú.',
      'Gracias por hacer de lo cotidiano una fiesta.'
    ],
    trabajo: [
      'Gracias por un año de trabajo bien hecho.',
      'Mis mejores deseos para ti y los tuyos.',
      'Que el próximo año traiga proyectos tranquilos.'
    ],
    otro: [
      'Que tengas una Navidad serena y bien acompañada.',
      'Mis mejores deseos para estas fiestas.',
      'Un saludo cordial y una buena mesa.'
    ]
  };
  const STEP_TITLES = { 1: 'Destinatario', 2: 'Mensaje', 3: 'Diseño', 4: 'Vista previa' };

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const els = {
    recipient: $('#recipient'),
    recipientError: $('#recipient-error'),
    relationGroup: $('#relation-group'),
    suggestionRow: $('#suggestion-row'),
    templateGallery: $('#template-gallery'),
    message: $('#message'),
    messageError: $('#message-error'),
    messageCounter: $('#message-counter'),
    signature: $('#signature'),
    stepNav: $('#step-nav'),
    backBtn: $('#back-btn'),
    nextBtn: $('#next-btn'),
    stepStatus: $('#step-status'),
    card: $('#card'),
    cardStage: $('#card-stage'),
    previewMeta: $('#preview-meta'),
    pvName: $('#pv-name'),
    pvMessage: $('#pv-message'),
    pvSignoff: $('#pv-signoff'),
    pvSignature: $('#pv-signature'),
    motifImage: $('#card-motif'),
    sumName: $('#sum-name'),
    sumSignature: $('#sum-signature'),
    sumDesign: $('#sum-design'),
    printBtn: $('#print-btn'),
    resetBtn: $('#reset-btn'),
    backToDesign: $('#back-to-design'),
    resetDialog: $('#reset-dialog')
  };

  let state = loadState();

  function sanitize(raw) {
    const data = { ...DEFAULTS };
    if (!raw || typeof raw !== 'object') return data;

    if (typeof raw.recipient === 'string') data.recipient = raw.recipient.slice(0, 40);
    if (typeof raw.message === 'string') data.message = raw.message.slice(0, MAX_MESSAGE);
    if (typeof raw.signature === 'string') data.signature = raw.signature.slice(0, 28);
    if (typeof raw.relation === 'string' && Object.hasOwn(SIGNOFFS, raw.relation)) data.relation = raw.relation;
    if (typeof raw.palette === 'string' && Object.hasOwn(PALETTES, raw.palette)) data.palette = raw.palette;
    if (typeof raw.motif === 'string' && Object.hasOwn(MOTIFS, raw.motif)) data.motif = raw.motif;
    if (raw.script === 'caveat' || raw.script === 'clasica') data.script = raw.script;

    data.photos = window.letterGift.cleanPhotos(raw.photos);
    return data;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULTS };
      return sanitize(JSON.parse(raw));
    } catch (error) {
      return { ...DEFAULTS };
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        recipient: state.recipient,
        relation: state.relation,
        message: state.message,
        signature: state.signature,
        palette: state.palette,
        motif: state.motif,
        script: state.script,
        photos: state.photos || []
      }));
    } catch (error) {
      /* El almacenamiento puede estar bloqueado en la vista previa. */
    }
  }

  function setRadio(name, value) {
    $$(`input[name="${name}"]`).forEach((input) => {
      input.checked = input.value === value;
    });
  }

  function applyStateToForm() {
    els.recipient.value = state.recipient;
    els.message.value = state.message;
    els.signature.value = state.signature;
    setRadio('relation', state.relation);
    setRadio('palette', state.palette);
    setRadio('motif', state.motif);
    setRadio('script', state.script);
    updateCounter();
  }

  function updateCounter() {
    const length = els.message.value.length;
    els.messageCounter.textContent = `${length} / ${MAX_MESSAGE}`;
    els.messageCounter.classList.toggle('is-full', length >= MAX_MESSAGE);
  }

  function updatePreview(cardData = state) {
    const name = cardData.recipient.trim();
    const message = cardData.message.trim();
    const signature = cardData.signature.trim();

    els.pvName.textContent = name || 'quien la reciba';
    els.pvMessage.textContent = message || 'Aquí aparecerá tu dedicatoria, escrita con calma.';
    els.pvMessage.classList.toggle('is-empty', !message);
    els.pvSignoff.textContent = SIGNOFFS[cardData.relation] || SIGNOFFS.otro;
    els.pvSignature.textContent = signature;
    els.pvSignature.hidden = !signature;
    els.pvSignature.dataset.script = cardData.script;

    els.card.dataset.palette = cardData.palette;
    els.card.dataset.motif = cardData.motif;
    const template = TEMPLATES.find(item => item.palette === cardData.palette &&
      item.motif === cardData.motif && item.script === cardData.script);
    els.cardStage.dataset.envelope = template?.id || cardData.palette;
    $('#mail-gate .engraving').style.setProperty('--engraving', 'url("assets/engravings/' + cardData.motif + '.png")');
    previewPhotos(cardData.photos || []);
    els.motifImage.style.setProperty('--engraving', `url("assets/engravings/${cardData.motif}.png")`);

    const design = `${PALETTES[cardData.palette]} · ${MOTIFS[cardData.motif]}`;
    els.previewMeta.textContent = design;
    els.sumName.textContent = name || 'Sin nombre';
    els.sumSignature.textContent = signature || 'Sin firma';
    els.sumDesign.textContent = design;
    syncTemplates();
  }

  function renderTemplates() {
    if (!els.templateGallery) return;

    const fragment = document.createDocumentFragment();
    TEMPLATES.forEach((template) => {
      const tokens = PALETTE_TOKENS[template.palette];
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'template-card';
      button.dataset.template = template.id;
      button.setAttribute('aria-pressed', 'false');
      button.setAttribute('aria-label', `Plantilla ${template.name}: ${PALETTES[template.palette]} y ${MOTIFS[template.motif]}`);
      button.style.setProperty('--tpl-paper', tokens.paper);
      button.style.setProperty('--tpl-ink', tokens.ink);
      button.style.setProperty('--tpl-accent', tokens.accent);
      button.style.setProperty('--tpl-gold', tokens.gold);
      button.innerHTML = `
        <span class="template-thumb">
          <span class="engraving" aria-hidden="true" style="--engraving: url('assets/engravings/${template.motif}.png')"></span>
          <span class="template-badge" aria-hidden="true">Elegida</span>
        </span>
        <span class="template-name">${template.name}</span>
        <span class="template-note">${PALETTES[template.palette]} · ${MOTIFS[template.motif]}</span>
      `;
      fragment.append(button);
    });

    els.templateGallery.replaceChildren(fragment);
  }

  function syncTemplates() {
    if (!els.templateGallery) return;
    const match = TEMPLATES.find((template) =>
      template.palette === state.palette &&
      template.motif === state.motif &&
      template.script === state.script
    );

    $$('.template-card', els.templateGallery).forEach((button) => {
      const active = Boolean(match) && button.dataset.template === match.id;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }

  function renderSuggestions() {
    const list = SUGGESTIONS[state.relation] || SUGGESTIONS.otro;
    els.suggestionRow.replaceChildren();
    list.forEach((phrase) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'suggest';
      button.dataset.phrase = phrase;
      button.textContent = phrase;
      els.suggestionRow.append(button);
    });
  }

  function showError(field, message) {
    const isRecipient = field === 'recipient';
    const input = isRecipient ? els.recipient : els.message;
    const errorEl = isRecipient ? els.recipientError : els.messageError;
    input.setAttribute('aria-invalid', 'true');
    errorEl.textContent = message;
    errorEl.hidden = false;
  }

  function clearError(field) {
    const isRecipient = field === 'recipient';
    const input = isRecipient ? els.recipient : els.message;
    const errorEl = isRecipient ? els.recipientError : els.messageError;
    input.removeAttribute('aria-invalid');
    errorEl.hidden = true;
    errorEl.textContent = '';
  }

  function validateStep(step, reveal) {
    if (step === 1) {
      if (!state.recipient.trim()) {
        if (reveal) showError('recipient', 'Escribe un nombre para saber a quién va la carta.');
        return false;
      }
      clearError('recipient');
      return true;
    }

    if (step === 2) {
      const length = state.message.trim().length;
      if (length < MIN_MESSAGE) {
        if (reveal) {
          showError('message', length === 0
            ? 'Escribe una frase para la dedicatoria.'
            : `La dedicatoria necesita al menos ${MIN_MESSAGE} caracteres.`);
        }
        return false;
      }
      clearError('message');
      return true;
    }

    return true;
  }


  const landing = $('#gift-landing');
  const workspace = $('#editor');
  const exampleHeading = $('#example-heading');
  const editorPanel = $('.editor-panel');
  const mailGate = $('#mail-gate');
  const openEnvelope = $('#open-envelope');
  const cardWrap = $('#card-wrap');
  const previewNote = $('.preview-note');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const example = {
    recipient: 'Clara',
    message: 'Que esta Navidad te deje tiempo para lo que más importa: una sobremesa larga, una casa llena de risas y alguien con quien compartir el último trozo de turrón.',
    relation: 'familia',
    signature: 'Lucía',
    palette: 'abeto',
    motif: 'estrella',
    script: 'caveat'
  };
  let openingTimer;
  const photoInput = $('#letter-photo-input');
  const photoList = $('#photo-list');
  const photoStatus = $('#photo-status');
  const shareForm = $('#share-form');
  const shareResult = $('#share-result');
  const shareStatus = $('#share-status');
  const shareKey = $('#share-key');
  const shareUrl = $('#share-url');
  const unlockForm = $('#unlock-gift');
  const unlockKey = $('#unlock-key');
  const unlockStatus = $('#unlock-status');
  const recipientHeading = $('#recipient-heading');
  const shareButton = $('button[type="submit"]', shareForm);
  const unlockButton = $('button[type="submit"]', unlockForm);
  let activeScreen = 'landing';

  function previewPhotos(photos) {
    const gallery = $('#letter-photos');
    if (gallery.photoSources === photos) return;
    gallery.photoSources = photos;
    gallery.replaceChildren(...photos.map((source, index) => {
      const img = document.createElement('img');
      img.src = source;
      img.alt = 'Foto incluida en la carta ' + (index + 1);
      return img;
    }));
    gallery.hidden = !photos.length;
  }

  function refreshPhotoList() {
    photoList.replaceChildren(...(state.photos || []).map((source, index) => {
      const row = document.createElement('li');
      const thumbnail = document.createElement('img');
      thumbnail.src = source;
      thumbnail.alt = '';
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'btn btn-quiet';
      button.textContent = 'Quitar foto ' + (index + 1);
      button.addEventListener('click', () => {
        state.photos = state.photos.filter((_, position) => position !== index);
        refreshPhotoList();
        photoInput.focus();
        photoStatus.textContent = 'Foto retirada.';
        updatePreview();
        saveState();
      });
      row.append(thumbnail, button);
      return row;
    }));
    photoList.hidden = !photoList.childElementCount;
  }

  photoInput.addEventListener('change', async () => {
    const files = [...photoInput.files];
    const draft = state;
    photoInput.value = '';
    if (!files.length) return;
    const remaining = window.letterGift.MAX_PHOTOS - (draft.photos || []).length;
    if (!remaining) {
      photoStatus.textContent = 'Ya tienes tres fotos. Quita una para añadir otra.';
      return;
    }
    photoInput.disabled = true;
    photoStatus.textContent = 'Preparando fotos…';
    try {
      const assets = await Promise.allSettled(files.slice(0, remaining).map(window.letterGift.importPhoto));
      if (draft !== state) return;
      const added = assets.flatMap(result => result.status === 'fulfilled' ? [result.value] : []);
      draft.photos = window.letterGift.cleanPhotos([...(draft.photos || []), ...added]);
      refreshPhotoList();
      updatePreview();
      saveState();
      const complete = draft.photos.length;
      photoStatus.textContent = added.length < Math.min(files.length, remaining)
        ? 'Alguna foto no se pudo abrir. Usa JPG, PNG o WebP de hasta 20 MB.'
        : files.length > remaining
          ? 'Se ha alcanzado el límite de tres fotos.'
          : complete + (complete === 1 ? ' foto en la carta.' : ' fotos en la carta.');
    } finally {
      photoInput.disabled = false;
    }
  });

  shareForm.addEventListener('submit', async event => {
    event.preventDefault();
    if (shareButton.disabled) return;
    if (!globalThis.crypto?.subtle) {
      shareStatus.textContent = 'Abre esta web por HTTPS o en localhost para crear el enlace cifrado.';
      return;
    }
    if (shareKey.value.trim().length < 12) {
      shareStatus.textContent = 'Escribe una clave de al menos 12 caracteres.';
      shareKey.focus();
      return;
    }
    if (photoInput.disabled) {
      shareStatus.textContent = 'Espera a que terminen de cargarse las fotos.';
      return;
    }
    shareResult.hidden = true;
    shareButton.disabled = true;
    shareStatus.textContent = 'Cifrando la carta…';
    try {
      const link = await window.letterGift.shareLink(sanitize(state), shareKey.value);
      if (activeScreen !== 'editor' || state.step !== 4) return;
      shareUrl.value = link;
      shareKey.value = '';
      shareResult.hidden = false;
      shareStatus.textContent = location.protocol === 'file:' || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)
        ? 'Enlace de prueba local. Para enviarlo a otra persona, créalo desde la web publicada por HTTPS.'
        : 'Enlace preparado. Comparte la clave por separado.';
    } catch (error) {
      shareStatus.textContent = error.message?.startsWith('El enlace')
        ? error.message : 'No se pudo crear el enlace. Vuelve a intentarlo.';
    } finally {
      shareButton.disabled = false;
    }
  });

  $('#copy-gift').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(shareUrl.value);
      shareStatus.textContent = 'Enlace copiado. Envía la clave por separado.';
    } catch {
      shareUrl.focus();
      shareUrl.select();
      shareStatus.textContent = 'El enlace está seleccionado para que puedas copiarlo.';
    }
  });

  unlockForm.addEventListener('submit', async event => {
    event.preventDefault();
    if (unlockButton.disabled) return;
    if (!globalThis.crypto?.subtle) {
      unlockStatus.textContent = 'Abre el enlace en un navegador con acceso HTTPS.';
      return;
    }
    const fragment = location.hash;
    unlockButton.disabled = true;
    unlockStatus.textContent = 'Abriendo el regalo…';
    try {
      const received = await window.letterGift.unlock(fragment, unlockKey.value);
      if (location.hash !== fragment || activeScreen !== 'recipient') return;
      unlockKey.value = '';
      unlockStatus.textContent = '';
      updatePreview(sanitize(received));
      openGiftEnvelope();
    } catch {
      if (location.hash === fragment) {
        unlockStatus.textContent = 'La clave no coincide o el enlace está incompleto. Comprueba ambos e inténtalo de nuevo.';
        unlockKey.focus();
        unlockKey.select();
      }
    } finally {
      unlockButton.disabled = false;
    }
  });

  function checkGiftLink() {
    if (location.hash.startsWith('#regalo=')) showScreen('recipient');
    else if (activeScreen === 'recipient') showScreen('landing');
  }

  $('#exit-gift').addEventListener('click', () => {
    history.replaceState(null, '', location.href.split('#')[0]);
    showScreen('landing');
  });
  window.addEventListener('hashchange', checkGiftLink);



  function setEnvelope(closed) {
    clearTimeout(openingTimer);
    mailGate.hidden = !closed;
    mailGate.classList.remove('is-opening');
    cardWrap.hidden = closed;
    cardWrap.classList.remove('is-revealed');
    openEnvelope.removeAttribute('aria-disabled');
    els.printBtn.disabled = closed;
    previewNote.hidden = closed || activeScreen !== 'editor' || state.step === 4;
  }

  function showScreen(screen) {
    activeScreen = screen;
    const isExample = screen === 'example';
    const isRecipient = screen === 'recipient';
    recipientHeading.hidden = !isRecipient;
    unlockForm.hidden = !isRecipient;
    openEnvelope.hidden = isRecipient;
    landing.hidden = screen !== 'landing';
    workspace.hidden = screen === 'landing';
    editorPanel.hidden = isExample || isRecipient;
    exampleHeading.hidden = !isExample;
    workspace.classList.toggle('is-example', isExample || isRecipient);
    $('.skip-link').href = landing.hidden ? '#editor' : '#landing-title';

    if (isRecipient) {
      els.cardStage.dataset.envelope = 'sealed';
      $('#mail-gate .engraving').style.removeProperty('--engraving');
      setEnvelope(true);
      unlockKey.value = '';
      unlockStatus.textContent = '';
      unlockKey.focus();
    } else if (isExample) {
      updatePreview(example);
      setEnvelope(true);
      openEnvelope.focus();
    } else if (screen === 'editor') {
      updatePreview();
      goToStep(state.step);
    } else {
      setEnvelope(false);
      $('#landing-title').focus();
    }
  }

  $('#show-example').addEventListener('click', () => showScreen('example'));
  $('#start-editor').addEventListener('click', () => showScreen('editor'));
  $('#edit-example').addEventListener('click', () => showScreen('editor'));
  $('#back-to-landing').addEventListener('click', () => showScreen('landing'));

  function openGiftEnvelope() {
    if (mailGate.classList.contains('is-opening')) return;
    const reveal = () => {
      setEnvelope(false);
      if (!reducedMotion.matches) {
        cardWrap.classList.add('is-revealed');
      }
      els.card.focus();
    };
    if (reducedMotion.matches) {
      reveal();
      return;
    }
    openEnvelope.setAttribute('aria-disabled', 'true');
    mailGate.classList.add('is-opening');
    openingTimer = setTimeout(reveal, 980);
  }

  openEnvelope.addEventListener('click', openGiftEnvelope);

  function goToStep(step, options = {}) {
    const focus = options.focus !== false;
    state.step = step;
    shareResult.hidden = true;
    shareStatus.textContent = '';
    shareUrl.value = '';
    if (step !== 4) shareKey.value = '';

    $$('.step').forEach((section) => {
      section.hidden = Number(section.dataset.step) !== step;
    });

    $$('.step-dot').forEach((button) => {
      const target = Number(button.dataset.goto);
      button.classList.toggle('is-current', target === step);
      button.classList.toggle('is-done', target < step);
      button.disabled = target > step;
      if (target === step) {
        button.setAttribute('aria-current', 'step');
      } else {
        button.removeAttribute('aria-current');
      }
    });

    els.backBtn.hidden = step === 1;
    els.stepNav.hidden = step === 4;
    els.nextBtn.textContent = step === 3 ? 'Ver la tarjeta' : 'Continuar';
    els.cardStage.classList.toggle('is-ready', step === 4);
    setEnvelope(step === 4);
    els.stepStatus.textContent = `Paso ${step} de 4: ${STEP_TITLES[step]}`;

    if (focus) {
      const heading = $(`.step[data-step="${step}"] h2`);
      if (heading) heading.focus();
    }
  }

  function resetCard() {
    state = {
      recipient: '',
      relation: 'familia',
      message: '',
      signature: '',
      palette: 'abeto',
      motif: 'acebo',
      script: 'caveat'
    };
    applyStateToForm();
    refreshPhotoList();
    photoStatus.textContent = '';
    clearError('recipient');
    clearError('message');
    renderSuggestions();
    updatePreview();
    goToStep(1);
    saveState();
  }

  els.recipient.addEventListener('input', () => {
    state.recipient = els.recipient.value;
    if (els.recipient.value.trim()) clearError('recipient');
    updatePreview();
    saveState();
  });

  els.recipient.addEventListener('blur', () => {
    if (!els.recipient.value.trim()) {
      showError('recipient', 'Escribe un nombre para saber a quién va la carta.');
    } else {
      clearError('recipient');
    }
  });

  els.message.addEventListener('input', () => {
    state.message = els.message.value;
    updateCounter();
    if (els.message.value.trim().length >= MIN_MESSAGE) clearError('message');
    updatePreview();
    saveState();
  });

  els.message.addEventListener('blur', () => {
    const length = els.message.value.trim().length;
    if (length < MIN_MESSAGE) {
      showError('message', length === 0
        ? 'Escribe una frase para la dedicatoria.'
        : `La dedicatoria necesita al menos ${MIN_MESSAGE} caracteres.`);
    } else {
      clearError('message');
    }
  });

  els.signature.addEventListener('input', () => {
    state.signature = els.signature.value;
    updatePreview();
    saveState();
  });

  els.relationGroup.addEventListener('change', (event) => {
    const input = event.target.closest('input[name="relation"]');
    if (!input) return;
    state.relation = input.value;
    renderSuggestions();
    updatePreview();
    saveState();
  });

  els.suggestionRow.addEventListener('click', (event) => {
    const button = event.target.closest('.suggest');
    if (!button) return;
    const phrase = button.dataset.phrase || '';
    els.message.value = phrase;
    state.message = phrase;
    updateCounter();
    clearError('message');
    updatePreview();
    saveState();
    els.message.focus();
  });

  if (els.templateGallery) {
    els.templateGallery.addEventListener('click', (event) => {
      const button = event.target.closest('.template-card');
      if (!button) return;
      const template = TEMPLATES.find((item) => item.id === button.dataset.template);
      if (!template) return;
      state.palette = template.palette;
      state.motif = template.motif;
      state.script = template.script;
      setRadio('palette', state.palette);
      setRadio('motif', state.motif);
      setRadio('script', state.script);
      updatePreview();
      saveState();
    });
  }

  [
    ['.palette-grid', 'palette'],
    ['.motif-grid', 'motif'],
    ['.script-row', 'script']
  ].forEach(([selector, key]) => {
    const group = $(selector);
    if (!group) return;
    group.addEventListener('change', (event) => {
      const input = event.target.closest(`input[name="${key}"]`);
      if (!input) return;
      state[key] = input.value;
      updatePreview();
      saveState();
    });
  });

  els.nextBtn.addEventListener('click', () => {
    if (!validateStep(state.step, true)) {
      const invalid = $('[aria-invalid="true"]');
      if (invalid) invalid.focus();
      return;
    }
    goToStep(state.step + 1);
  });

  els.backBtn.addEventListener('click', () => {
    if (state.step > 1) goToStep(state.step - 1);
  });

  $$('.step-dot').forEach((button) => {
    button.addEventListener('click', () => {
      if (button.disabled) return;
      const target = Number(button.dataset.goto);
      if (target === state.step) return;
      if (target > state.step && !validateStep(state.step, true)) {
        const invalid = $('[aria-invalid="true"]');
        if (invalid) invalid.focus();
        return;
      }
      goToStep(target);
    });
  });

  els.backToDesign.addEventListener('click', () => {
    goToStep(3);
  });

  els.printBtn.addEventListener('click', () => {
    window.print();
  });

  els.resetBtn.addEventListener('click', () => {
    if (typeof els.resetDialog.showModal === 'function') {
      els.resetDialog.returnValue = '';
      els.resetDialog.showModal();
    }
  });

  els.resetDialog.addEventListener('close', () => {
    if (els.resetDialog.returnValue === 'confirm') {
      resetCard();
    }
  });

  applyStateToForm();
  renderSuggestions();
  renderTemplates();
  updatePreview();
  goToStep(1, { focus: false });
  refreshPhotoList();
  checkGiftLink();
})();
