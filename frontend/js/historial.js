ui.requireSession();
const motorcycleFilter = document.getElementById('motorcycle-filter');
const historyList = document.getElementById('history-list');
let motorcycleById = new Map();

function renderHistory(orders) {
  historyList.innerHTML = orders.length ? orders.map((order) => `
    <article class="history-item">
      <div class="order-head">
        <div><h2>Orden #${ui.escapeHtml(order.id)} ${ui.statusBadge(order.estado)}</h2>
          <div class="order-meta"><span>Entrada: ${ui.escapeHtml(order.fecha_entrada)}</span><span>${ui.escapeHtml(order.marca)} ${ui.escapeHtml(order.modelo)} · ${ui.escapeHtml(order.placa)}</span></div>
        </div><a class="button secondary small" href="/ordenes.html">Ver órdenes</a>
      </div>
      <p class="order-description">${ui.escapeHtml(order.descripcion_problema)}</p>
      <div class="history-columns">
        <div><h3>Trabajos realizados</h3>${order.trabajos.length ? `<ul>${order.trabajos.map((job) => `<li>${ui.escapeHtml(job.descripcion)} · ${ui.money(job.costo)}</li>`).join('')}</ul>` : '<span class="muted">Sin trabajos registrados.</span>'}</div>
        <div><h3>Repuestos utilizados</h3>${order.repuestos.length ? `<ul>${order.repuestos.map((part) => `<li>${ui.escapeHtml(part.nombre)} × ${ui.escapeHtml(part.cantidad)} · ${ui.money(part.costo_unitario)} c/u</li>`).join('')}</ul>` : '<span class="muted">Sin repuestos registrados.</span>'}</div>
        <div><h3>Cambios de estado</h3>${order.cambios_estado.length ? `<ul>${order.cambios_estado.map((change) => `<li>${ui.escapeHtml(change.estado)} · ${new Date(change.fecha_cambio).toLocaleString('es')}</li>`).join('')}</ul>` : '<span class="muted">Sin cambios registrados.</span>'}</div>
      </div>
    </article>`).join('') : '<div class="empty-state">Esta motocicleta aún no tiene órdenes de servicio.</div>';
}

async function loadHistory() {
  const id = motorcycleFilter.value;
  const moto = motorcycleById.get(id);
  document.getElementById('owner-name').value = moto ? moto.cliente_nombre : '';
  if (!id) {
    historyList.innerHTML = '<div class="empty-state">Selecciona una motocicleta para consultar su historial.</div>';
    return;
  }
  historyList.innerHTML = '<div class="empty-state">Cargando historial...</div>';
  renderHistory(await api.ordenes.history(id));
}

api.motocicletas.list().then((motorcycles) => {
  motorcycleById = new Map(motorcycles.map((moto) => [String(moto.id), moto]));
  motorcycleFilter.insertAdjacentHTML('beforeend', motorcycles.map((moto) =>
    `<option value="${ui.escapeHtml(moto.id)}">${ui.escapeHtml(moto.placa)} · ${ui.escapeHtml(moto.marca)} ${ui.escapeHtml(moto.modelo)} — ${ui.escapeHtml(moto.cliente_nombre)}</option>`
  ).join(''));
  const requestedId = new URLSearchParams(window.location.search).get('motocicletaId');
  if (requestedId && motorcycleById.has(requestedId)) {
    motorcycleFilter.value = requestedId;
    return loadHistory();
  }
}).catch((error) => ui.toast(error.message, true));

motorcycleFilter.addEventListener('change', () => loadHistory().catch((error) => ui.toast(error.message, true)));
