/* ============================================================
   HER BODY CLUB — Apply Page JavaScript
   Handles: multi-step form, validation, Google Sheets submission
   ============================================================ */

// ─────────────────────────────────────────────────────────────
// CONFIGURATION — Paste your Google Apps Script Web App URL here
// after deploying the Code.gs script to Google Apps Script.
// ─────────────────────────────────────────────────────────────
const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxyc6ruKmxouPlj4lcflHEuoGcjB-0p2fpPRebESIZ72KwnDmYCZAEOVIjiYqTG8hKxNg/exec';

// The exact budget answer that triggers the different confirmation message
// It also shows the cheaper app alternative
const BUDGET_OUTSIDE_VALUE = "It's outside my budget right now";


// ─────────────────────────────────────────────────────────────
// STEP NAVIGATION
// ─────────────────────────────────────────────────────────────
let currentStep = 1;
const totalSteps = 3;

function nextStep(step) {
  if (!validateStep(step)) return;

  // Mark current step as done
  document.querySelector(`[data-step="${step}"]`).classList.remove('active');
  document.querySelector(`[data-step="${step}"]`).classList.add('done');

  // Show next step
  document.getElementById(`step${step}`).classList.add('hidden');
  document.getElementById(`step${step + 1}`).classList.remove('hidden');

  // Activate next progress dot
  document.querySelector(`[data-step="${step + 1}"]`).classList.add('active');

  currentStep = step + 1;

  // Scroll to top of form
  document.querySelector('.apply-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function prevStep(step) {
  // Deactivate current
  document.querySelector(`[data-step="${step}"]`).classList.remove('active');
  document.getElementById(`step${step}`).classList.add('hidden');

  // Re-activate previous
  const prevStepEl = document.querySelector(`[data-step="${step - 1}"]`);
  prevStepEl.classList.remove('done');
  prevStepEl.classList.add('active');

  document.getElementById(`step${step - 1}`).classList.remove('hidden');
  currentStep = step - 1;

  document.querySelector('.apply-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
}


// ─────────────────────────────────────────────────────────────
// VALIDATION
// ─────────────────────────────────────────────────────────────
function validateStep(step) {
  let valid = true;

  if (step === 1) {
    valid = validateRadioGroup('goal', 'goalError') && valid;
    valid = validateCheckboxGroup('challenge', 'challengeError') && valid;
    valid = validateField('personalReason', 'personalReasonError') && valid;
  }

  if (step === 2) {
    valid = validateRadioGroup('trainingExperience', 'trainingExperienceError') && valid;
    valid = validateRadioGroup('daysPerWeek', 'daysPerWeekError') && valid;
    valid = validateRadioGroup('whenToStart', 'whenToStartError') && valid;
  }

  if (step === 3) {
    valid = validateRadioGroup('budget', 'budgetError') && valid;
    valid = validateField('name', 'nameError') && valid;
    valid = validateContact() && valid;
    valid = validateConsent('consent', 'consentError') && valid;
  }

  return valid;
}

function validateField(fieldId, errorId) {
  const field = document.getElementById(fieldId);
  const error = document.getElementById(errorId);
  if (!field.value.trim()) {
    field.classList.add('error');
    error.classList.add('show');
    return false;
  }
  field.classList.remove('error');
  error.classList.remove('show');
  return true;
}

function validateRadioGroup(groupName, errorId) {
  const selected = document.querySelector(`input[name="${groupName}"]:checked`);
  const error = document.getElementById(errorId);
  if (!selected) {
    error.classList.add('show');
    return false;
  }
  error.classList.remove('show');
  return true;
}

function validateCheckboxGroup(groupName, errorId) {
  const checked = document.querySelectorAll(`input[name="${groupName}"]:checked`);
  const error = document.getElementById(errorId);
  if (checked.length === 0) {
    error.classList.add('show');
    return false;
  }
  error.classList.remove('show');
  return true;
}

function validateConsent(fieldId, errorId) {
  const field = document.getElementById(fieldId);
  const error = document.getElementById(errorId);
  if (!field.checked) {
    error.classList.add('show');
    return false;
  }
  error.classList.remove('show');
  return true;
}

function validateContact() {
  const whatsapp = document.getElementById('whatsapp');
  const telegram = document.getElementById('telegram');
  const waCodeError = document.getElementById('countryCodeError');
  const tgCodeError = document.getElementById('telegramCountryCodeError');
  const contactError = document.getElementById('contactError');
  const hasWhatsApp = whatsapp.value.trim().length > 0;
  const hasTelegram = telegram.value.trim().length > 0;
  let valid = true;

  // Hide old errors first so only current problems show
  waCodeError.classList.remove('show');
  tgCodeError.classList.remove('show');
  contactError.classList.remove('show');
  contactError.textContent = 'Please enter your WhatsApp or Telegram number.';

  if (!hasWhatsApp && !hasTelegram) {
    whatsapp.classList.add('error');
    telegram.classList.add('error');
    contactError.classList.add('show');
    return false;
  }

  // Only digits are allowed in a phone number
  if ((hasWhatsApp && !/^\d+$/.test(whatsapp.value.trim())) ||
      (hasTelegram && !/^\d+$/.test(telegram.value.trim()))) {
    contactError.textContent = 'Please use numbers only for your phone number.';
    contactError.classList.add('show');
    return false;
  }

  if (hasWhatsApp && !document.getElementById('countryCode').value) {
    document.getElementById('countryCode').classList.add('error');
    waCodeError.classList.add('show');
    valid = false;
  }
  if (hasTelegram && !document.getElementById('telegramCountryCode').value) {
    document.getElementById('telegramCountryCode').classList.add('error');
    tgCodeError.classList.add('show');
    valid = false;
  }

  return valid;
}

// Shows the app alternative when the applicant says 1:1 coaching is outside their budget
function updateAltOffer() {
  const box = document.getElementById('altOffer');
  if (!box) return;
  const selected = document.querySelector('input[name="budget"]:checked');
  box.hidden = !(selected && selected.value === BUDGET_OUTSIDE_VALUE);
}

// Matches the consent sentence to the contact method(s) the applicant gives
function updateConsentText() {
  const text = document.getElementById('consentText');
  if (!text) return;
  const hasWhatsApp = document.getElementById('whatsapp').value.trim().length > 0;
  const hasTelegram = document.getElementById('telegram').value.trim().length > 0;
  let channel = 'WhatsApp or Telegram';
  if (hasWhatsApp && !hasTelegram) channel = 'WhatsApp';
  if (hasTelegram && !hasWhatsApp) channel = 'Telegram';
  text.innerHTML = 'I agree to be contacted on ' + channel +
    ' about coaching based on my application. <span class="req">*</span>';

  const note = document.getElementById('applyNote');
  if (note) {
    note.textContent = "Applying is free. We'll discuss the details on " + channel +
      ' before you decide whether to join.';
  }
}

function buildFullNumber(codeId, inputId) {
  const digits = document.getElementById(inputId).value.trim().replace(/[\s-]/g, '').replace(/^0+/, '');
  return digits ? document.getElementById(codeId).value + digits : '';
}

// Clear error on input
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('input, select, textarea').forEach(el => {
    el.addEventListener('input', () => {
      el.classList.remove('error');
      const errorEl = document.getElementById(el.id + 'Error');
      if (errorEl) errorEl.classList.remove('show');
    });
    el.addEventListener('change', () => {
      el.classList.remove('error');
      const errorEl = document.getElementById(el.id + 'Error');
      if (errorEl) errorEl.classList.remove('show');
    });
  });

  // Radio cards clear error on selection
  document.querySelectorAll('.radio-card input[type="radio"]').forEach(radio => {
    radio.addEventListener('change', () => {
      const groupErrorId = radio.name + 'Error';
      const groupError = document.getElementById(groupErrorId);
      if (groupError) groupError.classList.remove('show');
    });
  });

  // Show the alternative offer when the budget does not fit
  document.querySelectorAll('input[name="budget"]').forEach(radio => {
    radio.addEventListener('change', updateAltOffer);
  });

  // Challenge checkboxes: choose up to two
  document.querySelectorAll('input[name="challenge"]').forEach(cb => {
    cb.addEventListener('change', () => {
      const checked = document.querySelectorAll('input[name="challenge"]:checked');
      const limitError = document.getElementById('challengeLimitError');
      if (checked.length > 2) {
        cb.checked = false;
        limitError.classList.add('show');
        return;
      }
      limitError.classList.remove('show');
      document.getElementById('challengeError').classList.remove('show');
    });
  });

  // Clear the "WhatsApp or Telegram" error as soon as the user types
  ['whatsapp', 'telegram', 'countryCode', 'telegramCountryCode'].forEach(id => {
    const field = document.getElementById(id);
    if (field) field.addEventListener('input', () => {
      document.getElementById('contactError')?.classList.remove('show');
      updateConsentText();
    });
  });

  // Phone boxes accept digits only — remove anything else as it is typed or pasted
  ['whatsapp', 'telegram'].forEach(id => {
    const field = document.getElementById(id);
    if (!field) return;
    field.addEventListener('input', () => {
      const digits = field.value.replace(/\D/g, '');
      if (digits !== field.value) field.value = digits;
    });
  });

  // Copy the country code list into the Telegram selector
  populateTelegramCountryCodes();

  // Auto-detect country code from IP address (user can still change it)
  autoDetectCountryCode();
});

function populateTelegramCountryCodes() {
  const source = document.getElementById('countryCode');
  const target = document.getElementById('telegramCountryCode');
  if (!source || !target) return;
  target.innerHTML = '';
  Array.from(source.options).forEach(opt => {
    const copy = document.createElement('option');
    copy.value = opt.value;
    copy.textContent = opt.textContent;
    if (opt.disabled) copy.disabled = true;
    if (opt.selected) copy.selected = true;
    target.appendChild(copy);
  });
  target.value = '';
}


// ─────────────────────────────────────────────────────────────
// AUTO-DETECT COUNTRY CODE
// ─────────────────────────────────────────────────────────────
function autoDetectCountryCode() {
  const codeSelect = document.getElementById('countryCode');
  const tgSelect = document.getElementById('telegramCountryCode');
  if (!codeSelect) return;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);

  fetch('https://ipapi.co/json/', { signal: controller.signal })
    .then(res => res.json())
    .then(data => {
      clearTimeout(timer);
      if (!data || !data.country_code) return;
      const detected = '+' + data.country_code;

      // Only fill a selector if the user has not picked a code yet
      [codeSelect, tgSelect].forEach(select => {
        if (!select || select.value) return;
        const match = Array.from(select.options).find(o => o.value === detected);
        if (match) select.value = match.value;
      });
    })
    .catch(() => {
      clearTimeout(timer);
      // Detection failed — user can pick the country code manually
    });
}


// ─────────────────────────────────────────────────────────────
// SUBMISSION
// ─────────────────────────────────────────────────────────────
document.getElementById('applyForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  // Final validation for step 3
  if (!validateStep(3)) return;

  const fullWhatsapp = buildFullNumber('countryCode', 'whatsapp');
  const fullTelegram = buildFullNumber('telegramCountryCode', 'telegram');
  const budget = document.querySelector('input[name="budget"]:checked')?.value || '';
  const name = document.getElementById('name').value.trim();

  // Collect all form data
  const formData = {
    timestamp:          new Date().toLocaleString('en-GB', { timeZone: 'Asia/Bangkok' }),
    name:               name,
    whatsapp:           fullWhatsapp,
    telegram:           fullTelegram,
    goal:               document.querySelector('input[name="goal"]:checked')?.value || '',
    challenges:         Array.from(document.querySelectorAll('input[name="challenge"]:checked')).map(c => c.value).join(', '),
    personalReason:     document.getElementById('personalReason').value.trim(),
    trainingExperience: document.querySelector('input[name="trainingExperience"]:checked')?.value || '',
    daysPerWeek:        document.querySelector('input[name="daysPerWeek"]:checked')?.value || '',
    whenToStart:        document.querySelector('input[name="whenToStart"]:checked')?.value || '',
    budget:             budget,
    consent:            'Yes',
  };

  // Show loading state
  const btn = document.getElementById('submitBtn');
  btn.querySelector('.btn-text').classList.add('hide');
  btn.querySelector('.btn-loading').classList.add('show');
  btn.disabled = true;

  // Check if the script URL has been configured
  if (GOOGLE_SCRIPT_URL === 'YOUR_GOOGLE_APPS_SCRIPT_URL_HERE') {
    // Dev mode: just show success without sending
    console.log('Form data (not sent — no script URL configured):', formData);
    showSuccess(name, budget);
    return;
  }

  try {
    // Send to Google Apps Script via POST
    await fetch(GOOGLE_SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors', // Required for Google Apps Script
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });

    // 'no-cors' means we can't read the response — assume success
    showSuccess(name, budget);

  } catch (error) {
    console.error('Submission error:', error);
    // Reset button
    btn.querySelector('.btn-text').classList.remove('hide');
    btn.querySelector('.btn-loading').classList.remove('show');
    btn.disabled = false;

    // Show inline error
    alert('Something went wrong. Please try again or email us directly.');
  }
});

function showSuccess(name, budget) {
  const hasWhatsApp = document.getElementById('whatsapp').value.trim().length > 0;
  const hasTelegram = document.getElementById('telegram').value.trim().length > 0;
  const channel = hasWhatsApp && hasTelegram ? 'both' : (hasTelegram ? 'telegram' : 'whatsapp');

  const params = new URLSearchParams();
  params.set('name', name);
  params.set('budget', budget === BUDGET_OUTSIDE_VALUE ? 'outside' : 'inside');
  params.set('channel', channel);
  // Redirect to the thank-you page with the applicant's name, budget answer and contact method
  window.location.href = 'thank-you.html?' + params.toString();
}
