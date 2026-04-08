/* =============================================
   NEXUS LOGIN — script.js
   ============================================= */

'use strict';

/* ---- Utilitários ---- */
const $ = (id) => document.getElementById(id);
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateEmail(value) {
  return emailRegex.test(value.trim());
}

/* ---- Toast ---- */
let toastTimer = null;

function showToast(message, type = 'info', duration = 3200) {
  const toast = $('toast');
  toast.textContent = message;
  toast.className = `toast ${type}`;
  void toast.offsetWidth; // reflow para reiniciar animação
  toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('visible'), duration);
}

/* ---- Campos: erro / limpar ---- */
function setFieldError(fieldId, errorId, show) {
  const field = $(fieldId);
  const err   = $(errorId);
  if (!field || !err) return;

  if (show) {
    field.classList.add('has-error');
    const input = field.querySelector('input');
    if (input) input.classList.add('is-error');
  } else {
    field.classList.remove('has-error');
    const input = field.querySelector('input');
    if (input) input.classList.remove('is-error');
  }
}

function clearFieldError(fieldId, inputId) {
  const field = $(fieldId);
  const input = $(inputId);
  if (field) field.classList.remove('has-error');
  if (input) input.classList.remove('is-error');
}

/* ---- Botão: estado de loading ---- */
function setLoading(btnId, loading) {
  const btn = $(btnId);
  if (!btn) return;
  if (loading) {
    btn.classList.add('loading');
    btn.disabled = true;
  } else {
    btn.classList.remove('loading');
    btn.disabled = false;
  }
}

/* ---- Força da senha ---- */
function getPasswordStrength(password) {
  let score = 0;
  if (password.length >= 8)  score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return score;
}

const strengthMap = [
  { label: '',              color: 'transparent', pct: '0%'   },
  { label: 'Muito fraca',   color: '#dc2626',     pct: '20%'  },
  { label: 'Fraca',         color: '#ea580c',     pct: '40%'  },
  { label: 'Razoável',      color: '#d97706',     pct: '60%'  },
  { label: 'Boa',           color: '#16a34a',     pct: '80%'  },
  { label: 'Forte',         color: '#15803d',     pct: '100%' },
];

function updateStrength(password) {
  const score = password ? getPasswordStrength(password) : 0;
  const map   = strengthMap[score];
  const fill  = $('strength-fill');
  const label = $('strength-label');

  fill.style.width      = map.pct;
  fill.style.background = map.color;
  label.style.display   = password ? 'block' : 'none';
  label.textContent     = map.label;
  label.style.color     = map.color;
}

/* ---- Mostrar/ocultar senha ---- */
const eyeOpenSVG   = `<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>`;
const eyeClosedSVG = `<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>`;

document.querySelectorAll('.eye-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const targetId = btn.dataset.target;
    const iconId   = btn.dataset.icon;
    const input    = $(targetId);
    const icon     = $(iconId);
    if (!input || !icon) return;

    const isPassword = input.type === 'password';
    input.type = isPassword ? 'text' : 'password';
    icon.innerHTML = isPassword ? eyeClosedSVG : eyeOpenSVG;
    btn.setAttribute('aria-pressed', String(isPassword));
  });
});

/* ---- Navegação entre views ---- */
const views = {
  login:  $('view-login'),
  signup: $('view-signup'),
  forgot: $('view-forgot'),
};

function showView(name) {
  Object.entries(views).forEach(([key, el]) => {
    el.classList.toggle('hidden', key !== name);
    if (key === name) {
      el.classList.remove('hidden');
      // re-trigger animação
      el.style.animation = 'none';
      void el.offsetWidth;
      el.style.animation = '';
    }
  });
}

// Delegação de cliques para troca de tela
document.addEventListener('click', (e) => {
  const target = e.target.closest('[data-goto]');
  if (target) {
    e.preventDefault();
    showView(target.dataset.goto);
  }
});

/* ======================================================
   LOGIN
   ====================================================== */
$('btn-login').addEventListener('click', () => {
  const email = $('email').value;
  const pass  = $('password').value;
  let valid   = true;

  // Validação e-mail
  if (!validateEmail(email)) {
    setFieldError('f-email', 'email-err', true);
    valid = false;
  } else {
    setFieldError('f-email', 'email-err', false);
  }

  // Validação senha
  if (pass.length < 8) {
    setFieldError('f-password', 'pass-err', true);
    valid = false;
  } else {
    setFieldError('f-password', 'pass-err', false);
  }

  if (!valid) return;

  setLoading('btn-login', true);

  // Simula chamada de API (substituir por fetch real)
  setTimeout(() => {
    setLoading('btn-login', false);
    showToast('Login realizado com sucesso! Redirecionando...', 'success');
    // window.location.href = '/dashboard'; // descomente para redirecionar
  }, 1800);
});

/* ======================================================
   CADASTRO
   ====================================================== */
$('password2').addEventListener('input', () => {
  updateStrength($('password2').value);
});

$('btn-signup').addEventListener('click', () => {
  const name  = $('name').value.trim();
  const email = $('email2').value;
  const pass  = $('password2').value;
  const pass2 = $('password3').value;
  let valid   = true;

  if (name.length < 2) {
    setFieldError('f-name', 'name-err', true);
    valid = false;
  } else {
    setFieldError('f-name', 'name-err', false);
  }

  if (!validateEmail(email)) {
    setFieldError('f-email2', 'email2-err', true);
    valid = false;
  } else {
    setFieldError('f-email2', 'email2-err', false);
  }

  if (pass.length < 8) {
    setFieldError('f-pass2', 'pass2-err', true);
    valid = false;
  } else {
    setFieldError('f-pass2', 'pass2-err', false);
  }

  if (pass !== pass2 || pass2 === '') {
    setFieldError('f-pass3', 'pass3-err', true);
    valid = false;
  } else {
    setFieldError('f-pass3', 'pass3-err', false);
  }

  if (!valid) return;

  setLoading('btn-signup', true);

  setTimeout(() => {
    setLoading('btn-signup', false);
    showToast('Conta criada com sucesso! Bem-vindo(a)!', 'success');
    // Redirecionar ou fazer login automático:
    // showView('login');
  }, 1800);
});

/* ======================================================
   REDEFINIR SENHA
   ====================================================== */
$('btn-reset').addEventListener('click', () => {
  const email = $('reset-email').value;

  if (!validateEmail(email)) {
    setFieldError('f-reset', 'reset-err', true);
    return;
  }

  setFieldError('f-reset', 'reset-err', false);
  setLoading('btn-reset', true);

  setTimeout(() => {
    setLoading('btn-reset', false);
    showToast('Link enviado! Verifique sua caixa de entrada.', 'success');
    $('reset-email').value = '';
    setTimeout(() => showView('login'), 2000);
  }, 1600);
});

/* ======================================================
   GOOGLE (simulação)
   ====================================================== */
$('btn-google').addEventListener('click', () => {
  showToast('Redirecionando para autenticação Google...', 'info');
  // window.location.href = '/auth/google'; // descomente para integração real
});

/* ======================================================
   Limpar erros ao digitar
   ====================================================== */
const fieldClearMap = [
  ['email',        'f-email'],
  ['password',     'f-password'],
  ['name',         'f-name'],
  ['email2',       'f-email2'],
  ['password2',    'f-pass2'],
  ['password3',    'f-pass3'],
  ['reset-email',  'f-reset'],
];

fieldClearMap.forEach(([inputId, fieldId]) => {
  const input = $(inputId);
  if (!input) return;
  input.addEventListener('input', () => {
    clearFieldError(fieldId, inputId);
  });
});

/* ======================================================
   Enter para submeter
   ====================================================== */
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter') return;

  const loginVisible  = !$('view-login').classList.contains('hidden');
  const signupVisible = !$('view-signup').classList.contains('hidden');
  const forgotVisible = !$('view-forgot').classList.contains('hidden');

  if (loginVisible)  $('btn-login').click();
  if (signupVisible) $('btn-signup').click();
  if (forgotVisible) $('btn-reset').click();
});
