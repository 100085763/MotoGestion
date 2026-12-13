(function () {
  const statusClass = {
    'Pendiente': 'status-pendiente',
    'En diagnóstico': 'status-diagnostico',
    'En reparación': 'status-reparacion',
    'Esperando repuesto': 'status-espera',
    'Finalizada': 'status-finalizada',
    'Entregada': 'status-entregada'
  };

  function escapeHtml(value) {
    return String(value === null || value === undefined ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function toast(message, error) {
    const old = document.querySelector('.toast');
    if (old) old.remove();
    const element = document.createElement('div');
    element.className = `toast${error ? ' error' : ''}`;
    element.setAttribute('role', error ? 'alert' : 'status');
    element.textContent = message;
    document.body.appendChild(element);
    window.setTimeout(() => element.remove(), 4200);
  }

  function statusBadge(status) {
    return `<span class="badge ${statusClass[status] || ''}">${escapeHtml(status)}</span>`;
  }

  function money(value) {
    return new Intl.NumberFormat('es', { style: 'currency', currency: 'USD' }).format(Number(value) || 0);
  }

  function requireSession() {
    if (!localStorage.getItem('motogestion_token')) window.location.href = '/index.html';
    const username = localStorage.getItem('motogestion_username') || 'Encargado';
    document.querySelectorAll('[data-username]').forEach((el) => { el.textContent = username; });
  }

  function setLoading(button, loading, label) {
    if (loading) {
      button.dataset.originalText = button.textContent;
      button.disabled = true;
      button.textContent = label || 'Guardando...';
    } else if (button.dataset.originalText !== undefined) {
      button.disabled = false;
      button.textContent = button.dataset.originalText;
      delete button.dataset.originalText;
    }
  }

  window.ui = { escapeHtml, toast, statusBadge, money, requireSession, setLoading };

  document.querySelectorAll('[data-logout]').forEach((button) => {
    button.addEventListener('click', () => {
      localStorage.removeItem('motogestion_token');
      localStorage.removeItem('motogestion_username');
      window.location.href = '/index.html';
    });
  });
})();
