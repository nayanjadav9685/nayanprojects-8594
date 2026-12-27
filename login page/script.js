const form = document.getElementById('authForm');
const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');
const confirmInput = document.getElementById('confirmPassword');
const confirmGroup = document.getElementById('confirmGroup');
const passwordHint = document.getElementById('passwordHint');
const formTitle = document.getElementById('formTitle');
const formSubtitle = document.getElementById('formSubtitle');
const submitBtn = document.getElementById('submitBtn');
const switchText = document.getElementById('switchText');
const switchBtn = document.getElementById('switchBtn');
const statusMessage = document.getElementById('statusMessage');

let isRegisterMode = false;

// Demo account storage: accounts are saved in this browser only.
const accounts = JSON.parse(localStorage.getItem('deepBakeryAccounts') || '{}');

function showError(id, message) {
  document.getElementById(id).textContent = message;
}

function clearMessages() {
  ['usernameError', 'passwordError', 'confirmError'].forEach(id => showError(id, ''));
  statusMessage.textContent = '';
  statusMessage.className = 'status';
}

function validUsername(username) {
  // Only lowercase English letters and underscore; no spaces or numbers.
  return /^[a-z_]+$/.test(username);
}

function passwordProblem(password) {
  if (password.length < 8) return 'Password must be at least 8 characters long.';
  if (!/[A-Z]/.test(password)) return 'Add at least one uppercase letter (A-Z).';
  if (!/[a-z]/.test(password)) return 'Add at least one lowercase letter (a-z).';
  if (!/[0-9]/.test(password)) return 'Add at least one number (0-9).';
  if (!/[^A-Za-z0-9]/.test(password)) return 'Add at least one special character (e.g. @, #, !).';
  return '';
}

function validateUsername() {
  const username = usernameInput.value.trim();
  if (!username) {
    showError('usernameError', 'Please enter a username.');
    return false;
  }
  if (!validUsername(username)) {
    showError('usernameError', 'Use lowercase letters and underscore (_) only. No spaces or numbers.');
    return false;
  }
  showError('usernameError', '');
  return true;
}

function validatePassword() {
  const problem = passwordProblem(passwordInput.value);
  showError('passwordError', problem);
  return !problem;
}

function validateConfirm() {
  if (isRegisterMode && !confirmInput.value) {
    showError('confirmError', 'Please confirm your password.');
    return false;
  }
  if (isRegisterMode && passwordInput.value !== confirmInput.value) {
    showError('confirmError', 'Password and Confirm Password do not match.');
    return false;
  }
  showError('confirmError', '');
  return true;
}

function setMode(registerMode) {
  isRegisterMode = registerMode;
  clearMessages();
  form.reset();

  confirmGroup.hidden = !registerMode;
  passwordHint.hidden = !registerMode;
  formTitle.textContent = registerMode ? 'Create Your Account' : 'Welcome Back';
  formSubtitle.textContent = registerMode
    ? 'Join us for something freshly baked'
    : 'Login to continue to your account';
  submitBtn.textContent = registerMode ? 'Create Account' : 'Login';
  switchText.firstChild.textContent = registerMode
    ? 'Already have an account? '
    : 'New to Deep Bakery? ';
  switchBtn.textContent = registerMode ? 'Login' : 'Create Account';
  passwordInput.autocomplete = registerMode ? 'new-password' : 'current-password';
}

switchBtn.addEventListener('click', () => setMode(!isRegisterMode));

document.querySelectorAll('.eye').forEach(button => {
  button.addEventListener('click', () => {
    const input = document.getElementById(button.dataset.target);
    const showing = input.type === 'text';
    input.type = showing ? 'password' : 'text';
    button.setAttribute('aria-label', showing ? 'Show password' : 'Hide password');
    button.textContent = showing ? '◉' : '◎';
  });
});

usernameInput.addEventListener('input', () => {
  if (usernameInput.value && !validUsername(usernameInput.value)) {
    showError('usernameError', 'Use lowercase letters and underscore (_) only. No spaces or numbers.');
  } else {
    showError('usernameError', '');
  }
});
passwordInput.addEventListener('input', () => {
  if (passwordInput.value) validatePassword();
  else showError('passwordError', '');
  if (isRegisterMode && confirmInput.value) validateConfirm();
});
confirmInput.addEventListener('input', validateConfirm);

form.addEventListener('submit', event => {
  event.preventDefault();
  clearMessages();

  const usernameOK = validateUsername();
  const passwordOK = validatePassword();
  const confirmOK = isRegisterMode ? validateConfirm() : true;

  if (!usernameOK || !passwordOK || !confirmOK) {
    statusMessage.textContent = 'Please correct the errors above.';
    statusMessage.classList.add('failure');
    return;
  }

  const username = usernameInput.value.trim();
  const password = passwordInput.value;

  if (isRegisterMode) {
    if (accounts[username]) {
      showError('usernameError', 'This username already exists. Please choose another.');
      statusMessage.textContent = 'Account was not created.';
      statusMessage.classList.add('failure');
      return;
    }

    accounts[username] = password;
    localStorage.setItem('deepBakeryAccounts', JSON.stringify(accounts));
    statusMessage.textContent = 'Account created successfully! You can now login.';
    statusMessage.classList.add('success');
    setMode(false);
    statusMessage.textContent = 'Account created successfully! Please login.';
    statusMessage.classList.add('success');
  } else {
    if (!accounts[username] || accounts[username] !== password) {
      statusMessage.textContent = 'Invalid username or password. Please try again.';
      statusMessage.classList.add('failure');
      return;
    }
    statusMessage.textContent = 'Login successful! Welcome to Deep Bakery.';
    statusMessage.classList.add('success');
    form.reset();
  }
});
