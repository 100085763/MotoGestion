ui.requireSession();
const statuses = ['Pendiente', 'En diagnóstico', 'En reparación', 'Esperando repuesto', 'Finalizada', 'Entregada'];
const orderForm = document.getElementById('order-form');
const motorcycleSelect = document.getElementById('motocicleta_id');
const orderList = document.getElementById('order-list');
let motorcycles = [];
let parts = [];

function renderOrders(orders) {
  const filtered = orders.filter((order) => !document.getElementById('filter-status').value || order.estado === document.getElementById('filter-status').value);
  orderList.innerHTML = filtered.length ? filtered.map((order) => `
    <article class="order-card" data-order="${ui.escapeHtml(order.id)}">
      <div class="order-head">
        <div><h2>Orden #${ui.escapeHtml(order.id)} ${ui.statusBadge(order.estado)}</h2>
          <div class="order-meta"><span>${ui.escapeHtml(order.marca)} ${ui.escapeHtml(order.modelo)} · ${ui.escapeHtml(order.placa)}</span><span>Cliente: ${ui.escapeHtml(order.cliente_nombre)}</span><span>Entrada: ${ui.escapeHtml(order.fecha_entrada)}</span></div>
        </div>
        <a class="button secondary small" href="/historial.html?motocicletaId=${encodeURIComponent(order.motocicleta_id)}">Ver historial</a>
      </div>
      <p class="order-description">${ui.escapeHtml(order.descripcion_problema)}</p>
      <form class="inline-form status-form" data-id="${ui.escapeHtml(order.id)}">
        <div class="field"><label>Actualizar estado</label><select name="estado">${statuses.map((status) => `<option ${status === order.estado ? 'selected' : ''}>${ui.escapeHtml(status)}</option>`).join('')}</select></div>
        <button class="button small" type="submit">Guardar estado</button>
      </form>
      <form class="inline-form work-form" data-id="${ui.escapeHtml(order.id)}">
        <div class="field"><label>Trabajo realizado</label><input name="descripcion" maxlength="500" required placeholder="Ej. Cambio de aceite y filtro"></div>
        <div class="field"><label>Costo</label><input name="costo" type="number" min="0" step="0.01" value="0" required></div>
        <button class="button secondary small" type="submit">Añadir trabajo</button>
      </form>
      <form class="inline-form part-form" data-id="${ui.escapeHtml(order.id)}">
        <div class="field"><label>Repuesto utilizado</label><select name="repuesto_id" required><option value="">Selecciona un repuesto</option>${parts.map((part) => `<option value="${ui.escapeHtml(part.id)}" ${Number(part.existencias) < 1 ? 'disabled' : ''}>${ui.escapeHtml(part.nombre)} · ${ui.escapeHtml(part.codigo)} (${ui.escapeHtml(part.existencias)} disp.)</option>`).join('')}</select></div>
        <div class="field"><label>Cantidad</label><input name="cantidad" type="number" min="1" step="1" value="1" required></div>
        <button class="button secondary small" type="submit">Registrar repuesto</button>
      </form>
    </article>`).join('') : '<div class="empty-state">No hay órdenes para mostrar con este filtro.</div>';
}

async function loadOrders() {
  renderOrders(await api.ordenes.list());
}

async function loadOptions() {
  [motorcycles, parts] = await Promise.all([api.motocicletas.list(), api.repuestos.list()]);
  motorcycleSelect.insertAdjacentHTML('beforeend', motorcycles.map((moto) =>
    `<option value="${ui.escapeHtml(moto.id)}">${ui.escapeHtml(moto.placa)} · ${ui.escapeHtml(moto.marca)} ${ui.escapeHtml(moto.modelo)} — ${ui.escapeHtml(moto.cliente_nombre)}</option>`
  ).join(''));
}

orderForm.fecha_entrada.value = new Date().toISOString().slice(0, 10);
orderForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!orderForm.reportValidity()) return;
  const button = document.getElementById('save-order');
  ui.setLoading(button, true);
  try {
    await api.ordenes.create({
      motocicleta_id: orderForm.motocicleta_id.value,
      fecha_entrada: orderForm.fecha_entrada.value,
      descripcion_problema: orderForm.descripcion_problema.value.trim()
    });
    ui.toast('Orden creada correctamente.');
    orderForm.descripcion_problema.value = '';
    await loadOrders();
  } catch (error) {
    ui.toast(error.message, true);
  } finally {
    ui.setLoading(button, false);
  }
});

orderList.addEventListener('submit', async (event) => {
  const form = event.target;
  if (!form.matches('.status-form, .work-form, .part-form')) return;
  event.preventDefault();
  const button = form.querySelector('button[type="submit"]');
  ui.setLoading(button, true);
  try {
    if (form.matches('.status-form')) {
      await api.ordenes.status(form.dataset.id, form.estado.value);
      ui.toast('Estado de reparación actualizado.');
    } else if (form.matches('.work-form')) {
      await api.ordenes.addWork(form.dataset.id, { descripcion: form.descripcion.value.trim(), costo: form.costo.value });
      form.reset();
      ui.toast('Trabajo añadido al historial de la orden.');
    } else {
      await api.ordenes.addPart(form.dataset.id, { repuesto_id: form.repuesto_id.value, cantidad: form.cantidad.value });
      ui.toast('Repuesto registrado y existencias actualizadas.');
      await loadOptions();
    }
    await loadOrders();
  } catch (error) {
    ui.toast(error.message, true);
  } finally {
    ui.setLoading(button, false);
  }
});

document.getElementById('filter-status').addEventListener('change', () => loadOrders().catch((error) => ui.toast(error.message, true)));
Promise.all([loadOptions(), loadOrders()]).catch((error) => ui.toast(error.message, true));
