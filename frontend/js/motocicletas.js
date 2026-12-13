ui.requireSession();
const form = document.getElementById('moto-form');
const clientSelect = document.getElementById('cliente_id');
const filterClient = document.getElementById('filter-client');
const listTarget = document.getElementById('moto-list');

async function loadClients() {
  const clients = await api.clientes.list('');
  const options = clients.map((client) => `<option value="${ui.escapeHtml(client.id)}">${ui.escapeHtml(client.nombre)} · ${ui.escapeHtml(client.cedula)}</option>`).join('');
  clientSelect.insertAdjacentHTML('beforeend', options);
  filterClient.insertAdjacentHTML('beforeend', options);
}

async function loadMotorcycles() {
  const motorcycles = await api.motocicletas.list(filterClient.value || null);
  listTarget.innerHTML = motorcycles.length ? motorcycles.map((moto) => `
    <tr><td><strong>${ui.escapeHtml(moto.placa)}</strong></td>
    <td>${ui.escapeHtml(moto.marca)} ${ui.escapeHtml(moto.modelo)}</td>
    <td>${ui.escapeHtml(moto.numero_chasis)}</td><td>${ui.escapeHtml(moto.cliente_nombre)}</td>
    <td>${ui.escapeHtml(moto.anio || '—')}</td><td>${ui.escapeHtml(moto.color || '—')}</td></tr>`).join('') :
    '<tr><td class="empty-state" colspan="6">No hay motocicletas para mostrar.</td></tr>';
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const button = document.getElementById('save-moto');
  ui.setLoading(button, true);
  try {
    await api.motocicletas.create({
      cliente_id: form.cliente_id.value,
      placa: form.placa.value.trim(),
      numero_chasis: form.numero_chasis.value.trim(),
      marca: form.marca.value.trim(),
      modelo: form.modelo.value.trim(),
      anio: form.anio.value,
      color: form.color.value.trim()
    });
    ui.toast('Motocicleta registrada correctamente.');
    form.reset();
    await loadMotorcycles();
  } catch (error) {
    ui.toast(error.message, true);
  } finally {
    ui.setLoading(button, false);
  }
});

filterClient.addEventListener('change', () => loadMotorcycles().catch((error) => ui.toast(error.message, true)));
Promise.all([loadClients(), loadMotorcycles()]).catch((error) => ui.toast(error.message, true));
