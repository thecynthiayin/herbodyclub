/* ============================================================
   HER BODY CLUB — Apply Page JavaScript
   Handles: multi-step form, validation, Google Sheets submission
   ============================================================ */

// ─────────────────────────────────────────────────────────────
// CONFIGURATION — Paste your Google Apps Script Web App URL here
// after deploying the Code.gs script to Google Apps Script.
// ─────────────────────────────────────────────────────────────
const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxyc6ruKmxouPlj4lcflHEuoGcjB-0p2fpPRebESIZ72KwnDmYCZAEOVIjiYqTG8hKxNg/exec';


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
    valid = validateField('firstName', 'firstNameError') && valid;
    valid = validateField('lastName', 'lastNameError') && valid;
    valid = validateEmail('email', 'emailError') && valid;
    valid = validateContactNumber() && valid;
    valid = validateSelect('age', 'ageError') && valid;
    valid = validateSelect('nationality', 'nationalityError') && valid;
    valid = validateSelect('countryBased', 'countryBasedError') && valid;
    valid = validateRadioGroup('investmentReadiness', 'investmentReadinessError') && valid;
    valid = validateSelect('whenToStart', 'whenToStartError') && valid;
  }

  if (step === 2) {
    valid = validateRadioGroup('primaryGoal', 'primaryGoalError') && valid;
    valid = validateSelect('trainingExperience', 'trainingExperienceError') && valid;
    valid = validateField('currentChallenge', 'currentChallengeError') && valid;
  }

  if (step === 3) {
    valid = validateRadioGroup('trainingLocation', 'trainingLocationError') && valid;
    valid = validateSelect('daysPerWeek', 'daysPerWeekError') && valid;
    valid = validateField('typicalWorkDay', 'typicalWorkDayError') && valid;
    valid = validateField('injuries', 'injuriesError') && valid;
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

function validateEmail(fieldId, errorId) {
  const field = document.getElementById(fieldId);
  const error = document.getElementById(errorId);
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(field.value.trim())) {
    field.classList.add('error');
    error.classList.add('show');
    return false;
  }
  field.classList.remove('error');
  error.classList.remove('show');
  return true;
}

function validateSelect(fieldId, errorId) {
  const field = document.getElementById(fieldId);
  const error = document.getElementById(errorId);
  if (!field.value) {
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

function validateContactNumber() {
  const whatsapp = document.getElementById('whatsapp').value.trim();
  const telegram = document.getElementById('telegram').value.trim();
  const countryCode = document.getElementById('countryCode').value;
  const telegramCountryCode = document.getElementById('telegramCountryCode').value;
  const contactError = document.getElementById('contactError');

  // Check if at least one contact method is provided
  const hasWhatsApp = whatsapp.length > 0 && countryCode.length > 0;
  const hasTelegram = telegram.length > 0 && telegramCountryCode.length > 0;

  if (!hasWhatsApp && !hasTelegram) {
    contactError.classList.add('show');
    return false;
  }

  // Clear individual errors if valid
  if (hasWhatsApp) {
    document.getElementById('whatsapp').classList.remove('error');
    document.getElementById('countryCode').classList.remove('error');
    document.getElementById('whatsappError').classList.remove('show');
    document.getElementById('countryCodeError').classList.remove('show');
  }
  if (hasTelegram) {
    document.getElementById('telegram').classList.remove('error');
    document.getElementById('telegramCountryCode').classList.remove('error');
  }

  contactError.classList.remove('show');
  return true;
}

// Clear error on input
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('input, select, textarea').forEach(el => {
    el.addEventListener('input', () => {
      el.classList.remove('error');
      const errorEl = document.getElementById(el.id + 'Error');
      if (errorEl) errorEl.classList.remove('show');
      // Clear contact error when typing in WhatsApp or Telegram
      if (el.id === 'whatsapp' || el.id === 'telegram') {
        const contactError = document.getElementById('contactError');
        if (contactError) contactError.classList.remove('show');
      }
    });
    el.addEventListener('change', () => {
      el.classList.remove('error');
      const errorEl = document.getElementById(el.id + 'Error');
      if (errorEl) errorEl.classList.remove('show');
      // Clear contact error when changing country code
      if (el.id === 'countryCode' || el.id === 'telegramCountryCode') {
        const contactError = document.getElementById('contactError');
        if (contactError) contactError.classList.remove('show');
      }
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
  // Auto-detect country from IP address (user can still change it)
  autoDetectCountry();
});


// ─────────────────────────────────────────────────────────────
// AUTO-DETECT COUNTRY
// ─────────────────────────────────────────────────────────────
function autoDetectCountry() {
  const countrySelect = document.getElementById('countryBased');
  const codeSelects = [
    document.getElementById('countryCode'),
    document.getElementById('telegramCountryCode'),
  ];
  if (!countrySelect) return;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);

  fetch('https://ipapi.co/json/', { signal: controller.signal })
    .then(res => res.json())
    .then(data => {
      clearTimeout(timer);
      const countryName = data && data.country_name;
      if (!countryName) return;

      // Set the country you're based in (only if not already chosen)
      if (!countrySelect.value) {
        const exact = Array.from(countrySelect.options).find(o => o.value === countryName);
        const loose = exact || Array.from(countrySelect.options).find(
          o => o.value && o.value.toLowerCase() === countryName.toLowerCase()
        );
        if (loose) countrySelect.value = loose.value;
      }

      // Set the phone country codes to match (only if not already chosen)
      codeSelects.forEach(select => {
        if (!select || select.value) return;
        const match = Array.from(select.options).find(o =>
          o.value && o.textContent.replace(/^[^A-Za-z]+/, '').startsWith(countryName + ' ')
        );
        if (match) select.value = match.value;
      });
    })
    .catch(() => {
      clearTimeout(timer);
      // Detection failed — user can pick the country manually
    });
}
// ─────────────────────────────────────────────────────────────
document.getElementById('applyForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  // Final validation for step 3
  if (!validateStep(3)) return;

  // Collect all form data
  const formData = {
    timestamp:          new Date().toLocaleString('en-GB', { timeZone: 'Asia/Bangkok' }),
    firstName:          document.getElementById('firstName').value.trim(),
    lastName:           document.getElementById('lastName').value.trim(),
    email:              document.getElementById('email').value.trim(),
    countryCode:        document.getElementById('countryCode').value,
    whatsapp:           document.getElementById('countryCode').value + document.getElementById('whatsapp').value.trim(),
    telegramCountryCode: document.getElementById('telegramCountryCode').value,
    telegram:           document.getElementById('telegramCountryCode').value + document.getElementById('telegram').value.trim(),
    age:                document.getElementById('age').value,
    nationality:        document.getElementById('nationality').value,
    countryBased:       document.getElementById('countryBased').value,
    investmentReadiness: document.querySelector('input[name="investmentReadiness"]:checked')?.value || '',
    whenToStart:        document.getElementById('whenToStart').value,
    instagram:          document.getElementById('instagram').value.trim() || 'Not provided',
    primaryGoal:        document.querySelector('input[name="primaryGoal"]:checked')?.value || '',
    trainingExperience: document.getElementById('trainingExperience').value,
    currentChallenge:   document.getElementById('currentChallenge').value.trim(),
    trainingLocation:   document.querySelector('input[name="trainingLocation"]:checked')?.value || '',
    daysPerWeek:        document.getElementById('daysPerWeek').value,
    typicalWorkDay:     document.getElementById('typicalWorkDay').value.trim(),
    injuries:           document.getElementById('injuries').value.trim(),
    heardAbout:         document.getElementById('heardAbout').value || 'Not specified',
    anythingElse:       document.getElementById('anythingElse').value.trim() || 'None',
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
    showSuccess();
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
    showSuccess();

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

function showSuccess() {
  // Redirect to the thank-you page
  window.location.href = 'thank-you.html';
}

