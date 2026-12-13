const loginForm = document.getElementById('login-form');
const loginError = document.getElementById('login-error');

if (localStorage.getItem('motogestion_token')) window.location.href = '/dashboard.html';

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  loginError.textContent = '';
  if (!loginForm.reportValidity()) return;

  const button = loginForm.querySelector('button[type="submit"]');
  button.disabled = true;
  button.textContent = 'Ingresando...';
  try {
    const data = await api.login(loginForm.username.value.trim(), loginForm.password.value);
    localStorage.setItem('motogestion_token', data.token);
    localStorage.setItem('motogestion_username', data.usuario.username);
    window.location.href = '/dashboard.html';
  } catch (error) {
    loginError.textContent = error.message;
    button.disabled = false;
    button.textContent = 'Iniciar sesión';
  }
});
