ui.requireSession();
const form = document.getElementById('client-form');
const listTarget = document.getElementById('client-list');
let editingId = null;
let clients = [];

function clientPayload() {
  return {
    nombre: form.nombre.value.trim(),
    cedula: form.cedula.value.trim(),
    telefono: form.telefono.value.trim(),
    correo: form.correo.value.trim(),
    direccion: form.direccion.value.trim()
  };
}

async function loadClients(search) {
  clients = await api.clientes.list(search || '');
  listTarget.innerHTML = clients.length ? clients.map((client) => `
    <tr>
      <td>${ui.escapeHtml(client.nombre)}</td><td>${ui.escapeHtml(client.cedula)}</td>
      <td>${ui.escapeHtml(client.telefono)}</td><td>${ui.escapeHtml(client.correo)}</td>
      <td>${ui.escapeHtml(client.direccion || '—')}</td>
      <td><button class="button secondary small edit-client" type="button" data-id="${ui.escapeHtml(client.id)}">Editar</button></td>
    </tr>`).join('') : '<tr><td class="empty-state" colspan="6">No hay clientes que coincidan con la búsqueda.</td></tr>';
}

function resetForm() {
  editingId = null;
  form.reset();
  document.getElementById('form-title').textContent = 'Registrar cliente';
  document.getElementById('save-client').textContent = 'Guardar cliente';
  document.getElementById('cancel-edit').classList.add('hidden');
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const button = document.getElementById('save-client');
  ui.setLoading(button, true);
  try {
    const data = clientPayload();
    if (editingId) await api.clientes.update(editingId, data);
    else await api.clientes.create(data);
    ui.toast(editingId ? 'Cliente actualizado correctamente.' : 'Cliente registrado correctamente.');
    ui.setLoading(button, false);
    resetForm();
    await loadClients(document.getElementById('client-search').value.trim());
  } catch (error) {
    ui.toast(error.message, true);
  } finally {
    ui.setLoading(button, false);
  }
});

listTarget.addEventListener('click', (event) => {
  const button = event.target.closest('.edit-client');
  if (!button) return;
  const client = clients.find((item) => String(item.id) === button.dataset.id);
  if (!client) return;
  editingId = client.id;
  Object.keys(clientPayload()).forEach((key) => { form.elements[key].value = client[key] || ''; });
  document.getElementById('form-title').textContent = 'Actualizar cliente';
  document.getElementById('save-client').textContent = 'Guardar cambios';
  document.getElementById('cancel-edit').classList.remove('hidden');
  form.scrollIntoView({ behavior: 'smooth', block: 'center' });
});

document.getElementById('cancel-edit').addEventListener('click', resetForm);
document.getElementById('search-button').addEventListener('click', () => loadClients(document.getElementById('client-search').value.trim()).catch((error) => ui.toast(error.message, true)));
document.getElementById('client-search').addEventListener('keydown', (event) => {
  if (event.key === 'Enter') loadClients(event.target.value.trim()).catch((error) => ui.toast(error.message, true));
});

loadClients().catch((error) => ui.toast(error.message, true));
