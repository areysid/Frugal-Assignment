// Disposable email domains
const disposableDomains = [
  'tempmail.com',
  'mailinator.com',
  '10minutemail.com',
  'guerrillamail.com'
];

// Country → State → City data
const countryStateCity = {
  India: {
    Maharashtra: ['Pune', 'Mumbai', 'Nagpur'],
    Karnataka: ['Bengaluru', 'Mysore']
  },
  USA: {
    California: ['San Francisco', 'Los Angeles'],
    NewYork: ['New York City', 'Buffalo']
  }
};

const oe = (id) => document.getElementById(id);
const form = oe('regForm');
const submitBtn = oe('submitBtn');

function populateCountries() {
  const c = oe('country');
  c.innerHTML = '';
  Object.keys(countryStateCity).forEach((country) => {
    const opt = document.createElement('option');
    opt.value = opt.textContent = country;
    c.appendChild(opt);
  });
  populateStates();
}

function populateStates() {
  const s = oe('state');
  const c = oe('country').value;
  s.innerHTML = '';

  Object.keys(countryStateCity[c]).forEach((state) => {
    const opt = document.createElement('option');
    opt.value = opt.textContent = state;
    s.appendChild(opt);
  });

  populateCities();
}

function populateCities() {
  const ci = oe('city');
  const c = oe('country').value;
  const s = oe('state').value;
  ci.innerHTML = '';

  countryStateCity[c][s].forEach((city) => {
    const opt = document.createElement('option');
    opt.value = opt.textContent = city;
    ci.appendChild(opt);
  });
}

// Email disposable check
function emailIsDisposable(email) {
  const domain = email.split('@')[1] || '';
  return disposableDomains.includes(domain.toLowerCase());
}

// Field error handlers
function showError(id, msg) {
  oe(`err-${id}`).textContent = msg;
  oe(id).style.borderColor = '#c62828';
}

function clearError(id) {
  oe(`err-${id}`).textContent = '';
  oe(id).style.borderColor = '';
}

// Main validation
function validateForm() {
  let valid = true;

  // First name
  if (!oe('firstName').value.trim()) {
    showError('firstName', 'First name required');
    valid = false;
  } else clearError('firstName');

  // Last name
  if (!oe('lastName').value.trim()) {
    showError('lastName', 'Last name required');
    valid = false;
  } else clearError('lastName');

  // Email
  const email = oe('email').value.trim();
  if (!email) {
    showError('email', 'Email required');
    valid = false;
  } else if (emailIsDisposable(email)) {
    showError('email', 'Disposable email not allowed');
    valid = false;
  } else clearError('email');

  // Phone
  const phone = oe('phone').value.trim();
  if (!phone) {
    showError('phone', 'Phone required');
    valid = false;
  } else if (!/^\+?\d{7,15}$/.test(phone)) {
    showError('phone', 'Invalid phone number');
    valid = false;
  } else clearError('phone');

  // Gender
  const gender = document.querySelector('input[name="gender"]:checked');
  if (!gender) {
    oe('err-gender').textContent = 'Select gender';
    valid = false;
  } else oe('err-gender').textContent = '';

  // Password + confirm
  const pwd = oe('password').value;
  const cpwd = oe('confirmPassword').value;

  if (!pwd) {
    showError('password', 'Password required');
    valid = false;
  } else clearError('password');

  if (pwd && cpwd !== pwd) {
    showError('confirmPassword', 'Passwords do not match');
    valid = false;
  } else clearError('confirmPassword');

  // Terms
  if (!oe('terms').checked) {
    oe('err-terms').textContent = 'Accept terms';
    valid = false;
  } else oe('err-terms').textContent = '';

  submitBtn.disabled = !valid;
  return valid;
}

// Password strength meter
function pwdStrength(pwd) {
  let score = 0;
  if (pwd.length >= 8) score++;
  if (/[A-Z]/.test(pwd)) score++;
  if (/[0-9]/.test(pwd)) score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;
  return score;
}

// Event bindings
populateCountries();

oe('country').addEventListener('change', () => {
  populateStates();
  validateForm();
});

oe('state').addEventListener('change', () => {
  populateCities();
  validateForm();
});

// Real-time validators
['firstName', 'lastName', 'email', 'phone', 'password', 'confirmPassword', 'terms']
  .forEach((id) => {
    oe(id).addEventListener('input', () => {
      if (id === 'password') {
        const score = pwdStrength(oe('password').value);
        oe('pwd-meter').value = score;
        oe('pwd-text').textContent = ['Very Weak', 'Weak', 'Medium', 'Strong', 'Very Strong'][score];
      }
      validateForm();
    });
  });

// On submit
form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!validateForm()) return;

  oe('messages').innerHTML =
    `<div style="padding:10px;background:#e0ffe0;border:1px solid #46b946;">
       Registration Successful! Your profile has been submitted successfully.
     </div>`;

  form.reset();
  oe('pwd-meter').value = 0;
  oe('pwd-text').textContent = '';
  submitBtn.disabled = true;
});

// Initial validation state
validateForm();
