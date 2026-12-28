const pageMessage = document.getElementById('page-message');
const submitBtn = document.getElementById('submit-btn');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');

renderNavigation();

const flash = consumeFlash();
if (flash) showMessage(pageMessage, flash.message, flash.type);

if (Session.isLoggedIn() && !flash) window.location.href = 'index.html';

async function handleSubmit(form, endpoint, onSuccess) {
  clearFieldErrors(form);
  showMessage(pageMessage, '');
  setLoading(submitBtn, true);

  const data = Object.fromEntries(new FormData(form));
  try {
    const result = await apiFetch(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
      skip401Handling: true,
    });
    onSuccess(result);
  } catch (error) {
    if (error.status === 422 && error.body?.errors) {
      showFieldErrors(form, error.body.errors);
    }
    showMessage(pageMessage, describeError(error));
  } finally {
    setLoading(submitBtn, false);
  }
}

if (loginForm) {
  loginForm.addEventListener('submit', (event) => {
    event.preventDefault();
    handleSubmit(loginForm, '/auth/login', (result) => {
      Session.save(result);
      window.location.href = Session.isCreator() ? 'studio.html' : 'index.html';
    });
  });
}

if (registerForm) {
  registerForm.addEventListener('submit', (event) => {
    event.preventDefault();
    handleSubmit(registerForm, '/auth/register', () => {
      setFlash('Registrasi berhasil. Silakan login.', 'success');
      window.location.href = 'login.html';
    });
  });
}
