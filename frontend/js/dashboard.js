ui.requireSession();

async function loadDashboard() {
  const [clients, motorcycles, orders] = await Promise.all([
    api.clientes.list(''), api.motocicletas.list(), api.ordenes.list()
  ]);
  const done = ['Finalizada', 'Entregada'];
  document.getElementById('client-count').textContent = clients.length;
  document.getElementById('moto-count').textContent = motorcycles.length;
  document.getElementById('active-count').textContent = orders.filter((order) => !done.includes(order.estado)).length;
  document.getElementById('parts-count').textContent = orders.filter((order) => order.estado === 'Esperando repuesto').length;
  const target = document.getElementById('recent-orders');
  const recent = orders.slice(0, 6);
  target.innerHTML = recent.length ? recent.map((order) => `
    <tr>
      <td>#${ui.escapeHtml(order.id)}</td>
      <td>${ui.escapeHtml(order.marca)} ${ui.escapeHtml(order.modelo)} · ${ui.escapeHtml(order.placa)}</td>
      <td>${ui.escapeHtml(order.cliente_nombre)}</td>
      <td>${ui.escapeHtml(order.fecha_entrada)}</td>
      <td>${ui.statusBadge(order.estado)}</td>
    </tr>`).join('') : '<tr><td class="empty-state" colspan="5">Todavía no hay órdenes registradas.</td></tr>';
}

loadDashboard().catch((error) => ui.toast(error.message, true));
