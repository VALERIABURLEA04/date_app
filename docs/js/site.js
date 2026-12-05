(() => {
  const steps = ['welcome', 'recipient', 'design', 'opening', 'pictures', 'date', 'choices', 'final'];
  const defaults = { recipient: null, shape: 'wavy', color: 'rose', opening: 'envelope', hint: 'Tap the envelope', code: '', pictureImage: 'heart', dateImage: 'heart', dateMode: 'recipient', chosenDate: '', chosenTime: '', dateHeading: 'And so... when are you free?', dateButton: 'Pick a date ♥', choiceCategory: 'food', choiceMode: 'single', choiceSelected: {}, choiceHeading: 'What should we eat?', choiceSubtitle: 'Pick what sounds delicious', finalHeading: "It's a date!", finalDescription: "See you on {date} at {time}. We'll enjoy {choice} together ♥", recipientEmail: '' };
  let state = { ...defaults };
  try { state = { ...state, ...JSON.parse(localStorage.getItem('only-us-draft') || '{}') }; } catch (_) { /* start fresh */ }
  const uploadedUrls = { pictures: null, date: null };
  const imageSources = { heart: './images/heart.svg', flowers: './images/flowers.svg', stars: './images/stars.svg' };
  const choiceCategories = [
    { id: 'food', icon: '♡', label: 'Food', heading: 'What should we eat?', subtitle: 'Pick what sounds delicious', options: [['Pizza','🍕'],['Sushi','🍣'],['Burger','🍔'],['Pasta','🍝'],['Ramen','🍜'],['Tacos','🌮']] },
    { id: 'movies', icon: '▣', label: 'Movies', heading: 'What should we watch?', subtitle: 'Choose a movie for our night', options: [['Comedy','🎭'],['Romance','💕'],['Action','💥'],['Horror','👻'],['Animation','🎨'],['Sci-fi','🚀']] },
    { id: 'activities', icon: '✧', label: 'Activities', heading: 'What should we do?', subtitle: 'Pick an adventure for us', options: [['Walk','🚶'],['Karaoke','🎤'],['Bowling','🎳'],['Cinema','🎬'],['Escape room','🔐'],['Picnic','🧺']] },
    { id: 'drinks', icon: '◡', label: 'Drinks', heading: 'What shall we drink?', subtitle: 'Choose a little treat', options: [['Coffee','☕'],['Tea','🍵'],['Wine','🍷'],['Mocktail','🍹'],['Juice','🧃'],['Cocoa','🍫']] },
    { id: 'places', icon: '⌖', label: 'Places', heading: 'Where should we go?', subtitle: 'Pick a place for our date', options: [['Park','🌳'],['Café','☕'],['Home','🏠'],['Rooftop','🌆'],['Beach','🏖️'],['Museum','🖼️']] }
  ];
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const save = () => { try { localStorage.setItem('only-us-draft', JSON.stringify(state)); } catch (_) {} };
  const imageKey = (screen) => screen === 'pictures' ? 'pictureImage' : 'dateImage';
  const imageSource = (screen) => {
    const choice = state[imageKey(screen)];
    return choice === 'upload' ? (uploadedUrls[screen] || imageSources.heart) : (imageSources[choice] || imageSources.heart);
  };
  function renderImage(screen) {
    $(`#${screen === 'pictures' ? 'picture' : 'date'}-preview-image`).src = imageSource(screen);
    $$(`[data-picture-screen="${screen}"]`).forEach(button => button.setAttribute('aria-pressed', String(button.dataset.picture === state[imageKey(screen)])));
    $(`[data-upload-trigger="${screen}"]`).setAttribute('aria-pressed', String(state[imageKey(screen)] === 'upload'));
  }
  function renderDatePreview() {
    $('#date-preview-title').textContent = state.dateHeading || 'And so... when are you free?';
    $('#date-preview-button').textContent = state.dateButton || 'Pick a date ♥';
    $('#preview-date-fields').hidden = state.dateMode !== 'creator';
    $('#date-fields').hidden = state.dateMode !== 'creator';
    $('#preview-date-value').textContent = state.chosenDate || 'Date';
    $('#preview-time-value').textContent = state.chosenTime || 'Time';
    $('#date-heading-count').textContent = state.dateHeading.length;
  }
  const currentCategory = () => choiceCategories.find(category => category.id === state.choiceCategory) || choiceCategories[0];
  const enabledOptions = () => currentCategory().options;
  const selectedChoices = () => state.choiceSelected?.[currentCategory().id] || [];
  function selectChoice(label) {
    const choices = new Set(selectedChoices());
    if (state.choiceMode === 'single') { choices.clear(); choices.add(label); }
    else if (choices.has(label)) choices.delete(label); else choices.add(label);
    state.choiceSelected[currentCategory().id] = [...choices];
    save(); renderChoicePanel(); renderFinal();
  }
  function choiceButton(label, icon, attribute, selected) {
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'choice-tile';
    button.dataset[attribute] = label;
    button.setAttribute('aria-pressed', String(selected));
    const iconElement = document.createElement('span'); iconElement.className = 'choice-icon'; iconElement.textContent = icon;
    const labelElement = document.createElement('span'); labelElement.textContent = label;
    button.append(iconElement, labelElement);
    return button;
  }
  function renderChoicePreview() {
    $('#choice-preview-heading').textContent = state.choiceHeading || currentCategory().heading;
    $('#choice-preview-subtitle').textContent = state.choiceSubtitle || currentCategory().subtitle;
    const container = $('#choice-preview-options'); container.replaceChildren();
    for (const [label, icon] of enabledOptions()) container.append(choiceButton(label, icon, 'previewChoice', selectedChoices().includes(label)));
    $('#choice-selection-summary').textContent = selectedChoices().length ? `Selected: ${selectedChoices().join(', ')}` : 'Choose an option above';
    $('#choice-heading').value = state.choiceHeading;
    $('#choice-subtitle').value = state.choiceSubtitle;
    $('#choices-next').disabled = selectedChoices().length === 0;
  }
  function renderChoicePanel() {
    const categories = $('#choice-category-list'); categories.replaceChildren();
    for (const category of choiceCategories) {
      const button = document.createElement('button'); button.type = 'button'; button.dataset.choiceCategory = category.id;
      button.setAttribute('aria-pressed', String(category.id === state.choiceCategory));
      const icon = document.createElement('span'); icon.textContent = category.icon;
      button.append(icon, document.createTextNode(category.label)); categories.append(button);
    }
    $$('[data-choice-mode]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.choiceMode === state.choiceMode)));
    const options = $('#choice-options'); options.replaceChildren();
    for (const [label, icon] of currentCategory().options) options.append(choiceButton(label, icon, 'choiceOption', selectedChoices().includes(label)));
    renderChoicePreview();
  }
  const displayDate = () => state.dateMode === 'creator' && state.chosenDate ? state.chosenDate : 'a day we choose together';
  const displayTime = () => state.dateMode === 'creator' && state.chosenTime ? state.chosenTime : 'the perfect time';
  function fillFinalText(choiceText) {
    return (state.finalDescription || '').replaceAll('{date}', displayDate()).replaceAll('{time}', displayTime()).replaceAll('{choice}', choiceText);
  }
  function renderFinal() {
    const selected = selectedChoices().filter(label => enabledOptions().some(([option]) => option === label));
    const example = selected.length ? selected : enabledOptions().slice(0, 1).map(([label]) => label);
    $('#final-preview-icon').textContent = currentCategory().options.find(([label]) => label === example[0])?.[1] || '♥';
    $('#final-preview-heading').textContent = state.finalHeading || "It's a date!";
    $('#final-preview-description').textContent = fillFinalText(example.join(' and ') || 'something lovely');
    $('#final-heading').value = state.finalHeading;
    $('#final-description').value = state.finalDescription;
    $('#recipient-email').value = state.recipientEmail;
  }
  function openImageDb(callback) {
    if (!('indexedDB' in window)) return;
    const request = indexedDB.open('only-us-images', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('uploads');
    request.onsuccess = () => { const db = request.result; callback(db); };
  }
  function loadUploadedImages() {
    openImageDb(db => {
      for (const screen of ['pictures', 'date']) {
        const request = db.transaction('uploads', 'readonly').objectStore('uploads').get(screen);
        request.onsuccess = () => {
          if (request.result) { uploadedUrls[screen] = URL.createObjectURL(request.result); renderImage(screen); }
          else if (state[imageKey(screen)] === 'upload') { state[imageKey(screen)] = 'heart'; save(); renderImage(screen); }
        };
      }
    });
  }
  const validCode = () => /^\d{4,8}$/.test(state.code);
  function updateCodeHelp() {
    const help = $('#code-help');
    help.textContent = validCode() ? 'Code saved. Try it in the phone preview.' : 'Enter 4–8 digits to unlock the preview.';
    $('#secret-code').setAttribute('aria-invalid', String(state.code.length > 0 && !validCode()));
    $('#preview-code').disabled = !validCode();
    $('#code-preview-form button').disabled = !validCode();
    $('#code-preview-feedback').textContent = validCode() ? '' : 'Set a code on the right first.';
  }
  const activeStep = () => { const step = new URLSearchParams(location.search).get('step'); return steps.includes(step) ? step : 'welcome'; };
  function render() {
    const step = activeStep();
    $$('.step').forEach(section => { section.hidden = section.dataset.step !== step; });
    $$('[data-recipient]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.recipient === state.recipient)));
    $('#recipient-next').disabled = !state.recipient;
    $$('[data-shape]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.shape === state.shape)));
    $$('[data-color]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.color === state.color)));
    $$('[data-opening]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.opening === state.opening)));
    const card = $('#invitation-preview');
    card.classList.toggle('wavy', state.shape === 'wavy');
    const palette = { blush: ['#f3b5d1','#f54b86'], rose: ['#f28ab5','#f54b86'], butter: ['#f3edac','#bc8a2c'], mint: ['#226f59','#226f59'], cherry: ['#bc263d','#bc263d'] };
    const [back, accent] = palette[state.color] || palette.rose;
    $('.phone:not(.opening-phone)').style.background = back;
    card.querySelector('.preview-answer').style.background = accent;
    card.querySelector('.preview-heart').style.color = accent;
    $('#opening-hint').value = state.hint;
    $('#hint-count').textContent = state.hint.length;
    $('#opening-hint-display').textContent = state.hint || 'A little surprise awaits';
    $('#opening-preview').classList.remove('open');
    $('#opening-preview').dataset.mode = state.opening;
    $('#code-panel').hidden = state.opening !== 'code';
    $('#code-preview-form').hidden = state.opening !== 'code';
    $('#envelope-button').hidden = state.opening === 'code';
    $('#secret-code').value = state.code;
    $('#preview-code').value = '';
    updateCodeHelp();
    const labels = { instant: 'Your invitation is ready', code: 'Enter the secret code', wipe: 'Wipe to reveal the surprise', envelope: 'Tap the envelope', timer: 'Open at the perfect moment' };
    $('#envelope-button').setAttribute('aria-label', labels[state.opening] || labels.envelope);
    $('#opening-next').disabled = state.opening === 'code' && !validCode();
    for (const screen of ['pictures', 'date']) renderImage(screen);
    $$('.picture-preview-card, .date-preview-card').forEach(preview => preview.classList.toggle('wavy', state.shape === 'wavy'));
    $('#date-preview-card .preview-answer').style.background = accent;
    $('#picture-preview-card .preview-answer').style.background = accent;
    $$('input[name="date-mode"]').forEach(radio => { radio.checked = radio.value === state.dateMode; });
    $('#chosen-date').value = state.chosenDate;
    $('#chosen-time').value = state.chosenTime;
    $('#date-heading').value = state.dateHeading;
    $('#date-button-text').value = state.dateButton;
    renderDatePreview();
    renderChoicePanel();
    renderFinal();
    if (window.ONLY_US_STATIC_DEMO) {
      $('.email-explainer').textContent = 'GitHub Pages shows the invitation preview. Email sending needs the ASP.NET backend on a separate server.';
      $('#prepare-email').disabled = true;
      $('#prepare-email').textContent = 'Email needs backend';
    }
  }
  function go(step) {
    if (!steps.includes(step) || (step === 'design' && !state.recipient) || (step === 'pictures' && state.opening === 'code' && !validCode())) return;
    const url = new URL(location.href);
    if (step === 'welcome') url.searchParams.delete('step'); else url.searchParams.set('step', step);
    history.pushState({ step }, '', url);
    render(); window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  document.addEventListener('click', event => {
    const link = event.target.closest('[data-go]');
    if (link) { event.preventDefault(); go(link.dataset.go); return; }
    const recipient = event.target.closest('[data-recipient]');
    if (recipient) { state.recipient = recipient.dataset.recipient; save(); render(); return; }
    const shape = event.target.closest('[data-shape]');
    if (shape) { state.shape = shape.dataset.shape; save(); render(); return; }
    const color = event.target.closest('[data-color]');
    if (color) { state.color = color.dataset.color; save(); render(); return; }
    const opening = event.target.closest('[data-opening]');
    if (opening) { state.opening = opening.dataset.opening; state.hint = { instant: 'Open your invitation', code: 'A little secret awaits', wipe: 'Wipe to reveal', envelope: 'Tap the envelope', timer: 'Open at the perfect moment' }[state.opening]; save(); render(); return; }
    const picture = event.target.closest('[data-picture]');
    if (picture) { state[imageKey(picture.dataset.pictureScreen)] = picture.dataset.picture; save(); renderImage(picture.dataset.pictureScreen); return; }
    const uploadTrigger = event.target.closest('[data-upload-trigger]');
    if (uploadTrigger) { $(`#${uploadTrigger.dataset.uploadTrigger === 'pictures' ? 'picture' : 'date'}-upload`).click(); return; }
    const categoryButton = event.target.closest('[data-choice-category]');
    if (categoryButton) {
      state.choiceCategory = categoryButton.dataset.choiceCategory;
      const category = currentCategory(); state.choiceHeading = category.heading; state.choiceSubtitle = category.subtitle;
      save(); renderChoicePanel(); renderFinal(); return;
    }
    const modeButton = event.target.closest('[data-choice-mode]');
    if (modeButton) { state.choiceMode = modeButton.dataset.choiceMode; if (state.choiceMode === 'single' && selectedChoices().length > 1) state.choiceSelected[currentCategory().id] = selectedChoices().slice(0, 1); save(); renderChoicePanel(); renderFinal(); return; }
    const optionButton = event.target.closest('[data-choice-option]');
    if (optionButton) { selectChoice(optionButton.dataset.choiceOption); return; }
    const previewButton = event.target.closest('[data-preview-choice]');
    if (previewButton) {
      selectChoice(previewButton.dataset.previewChoice); return;
    }
    if (event.target.closest('#prepare-email')) { sendInvitationEmail(); return; }
    if (event.target.closest('#envelope-button')) { $('#opening-preview').classList.toggle('open'); }
    if (event.target.closest('#toggle-secret-code')) {
      const input = $('#secret-code');
      const showing = input.type === 'password';
      input.type = showing ? 'text' : 'password';
      $('#toggle-secret-code').textContent = showing ? 'Hide' : 'Show';
      $('#toggle-secret-code').setAttribute('aria-label', showing ? 'Hide secret code' : 'Show secret code');
    }
  });
  $('#secret-code').addEventListener('input', event => {
    state.code = event.target.value.replace(/\D/g, '').slice(0, 8);
    event.target.value = state.code;
    $('#opening-preview').classList.remove('open');
    $('#preview-code').value = '';
    save(); updateCodeHelp(); $('#opening-next').disabled = state.opening === 'code' && !validCode();
  });
  $('#preview-code').addEventListener('input', event => {
    event.target.value = event.target.value.replace(/\D/g, '').slice(0, 8);
    $('#code-preview-feedback').textContent = '';
  });
  $('#code-preview-form').addEventListener('submit', event => {
    event.preventDefault();
    if (!validCode()) { $('#code-preview-feedback').textContent = 'Set a code on the right first.'; return; }
    if ($('#preview-code').value === state.code) {
      $('#code-preview-feedback').textContent = '';
      $('#opening-preview').classList.add('open');
    } else {
      $('#code-preview-feedback').textContent = 'That code does not match. Try again.';
      $('#preview-code').select();
    }
  });
  $('#opening-hint').addEventListener('input', event => { state.hint = event.target.value; save(); $('#opening-hint-display').textContent = state.hint || 'A little surprise awaits'; $('#hint-count').textContent = state.hint.length; });
  for (const screen of ['pictures', 'date']) {
    const input = $(`#${screen === 'pictures' ? 'picture' : 'date'}-upload`);
    input.addEventListener('change', () => {
      const file = input.files?.[0];
      if (!file) return;
      const feedback = $(`#${screen === 'pictures' ? 'picture' : 'date'}-upload-feedback`);
      if (!['image/jpeg','image/png','image/gif','image/webp'].includes(file.type)) { feedback.textContent = 'Choose a JPG, PNG, GIF or WebP image.'; input.value = ''; return; }
      if (file.size > 7 * 1024 * 1024) { feedback.textContent = 'This image is larger than 7 MB. Choose a smaller one.'; input.value = ''; return; }
      if (uploadedUrls[screen]) URL.revokeObjectURL(uploadedUrls[screen]);
      uploadedUrls[screen] = URL.createObjectURL(file);
      state[imageKey(screen)] = 'upload'; save(); renderImage(screen);
      feedback.textContent = `${file.name} added to the preview.`;
      openImageDb(db => { const transaction = db.transaction('uploads', 'readwrite'); transaction.objectStore('uploads').put(file, screen); });
    });
  }
  $$('input[name="date-mode"]').forEach(radio => radio.addEventListener('change', event => { state.dateMode = event.target.value; save(); renderDatePreview(); }));
  for (const [id, key] of [['chosen-date','chosenDate'],['chosen-time','chosenTime'],['date-heading','dateHeading'],['date-button-text','dateButton']]) {
    $(`#${id}`).addEventListener('input', event => { state[key] = event.target.value; save(); renderDatePreview(); });
  }
  for (const [id, key] of [['choice-heading','choiceHeading'],['choice-subtitle','choiceSubtitle']]) {
    $(`#${id}`).addEventListener('input', event => { state[key] = event.target.value; save(); renderChoicePreview(); });
  }
  for (const [id, key] of [['final-heading','finalHeading'],['final-description','finalDescription']]) {
    $(`#${id}`).addEventListener('input', event => { state[key] = event.target.value; save(); renderFinal(); });
  }
  $('#recipient-email').addEventListener('input', event => { state.recipientEmail = event.target.value.trim(); save(); $('#email-feedback').textContent = ''; });
  async function sendInvitationEmail() {
    if (window.ONLY_US_STATIC_DEMO) return;
    const email = $('#recipient-email');
    if (!email.reportValidity()) { $('#email-feedback').textContent = 'Enter a valid email address first.'; return; }
    const button = $('#prepare-email');
    button.disabled = true; button.textContent = 'Sending…';
    $('#email-feedback').textContent = 'Sending your invitation…';
    try {
      const response = await fetch('/api/invitations/email', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: state.recipientEmail,
          heading: state.finalHeading,
          description: fillFinalText(selectedChoices().join(' and ') || 'something lovely'),
          category: currentCategory().label,
          choices: selectedChoices(),
          date: displayDate(), time: displayTime()
        })
      });
      const result = await response.json().catch(() => ({}));
      $('#email-feedback').textContent = response.ok ? 'Invitation email sent successfully.' : (result.message || 'Email could not be sent. Please try again.');
    } catch (_) {
      $('#email-feedback').textContent = 'Could not reach the email service. Please try again.';
    } finally {
      button.disabled = false; button.textContent = 'Send invitation ♥';
    }
  }
  window.addEventListener('popstate', render);
  render(); loadUploadedImages();
})();
