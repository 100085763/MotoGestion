ui.requireSession();
const partForm = document.getElementById('part-form');
const partList = document.getElementById('part-list');
let inventory = [];
let editingPart = null;

async function loadParts() {
  inventory = await api.repuestos.list();
  partList.innerHTML = inventory.length ? inventory.map((part) => `
    <tr><td>${ui.escapeHtml(part.nombre)}</td><td>${ui.escapeHtml(part.codigo)}</td><td>${ui.money(part.precio)}</td>
    <td>${ui.escapeHtml(part.existencias)}</td><td>${ui.escapeHtml(part.descripcion || '—')}</td>
    <td><button class="button secondary small edit-part" type="button" data-id="${ui.escapeHtml(part.id)}">Editar</button></td></tr>`).join('') :
    '<tr><td class="empty-state" colspan="6">Todavía no hay repuestos registrados.</td></tr>';
}

function resetPartForm() {
  editingPart = null;
  partForm.reset();
  document.getElementById('part-form-title').textContent = 'Registrar repuesto';
  document.getElementById('save-part').textContent = 'Guardar repuesto';
  document.getElementById('cancel-part-edit').classList.add('hidden');
}

partForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!partForm.reportValidity()) return;
  const button = document.getElementById('save-part');
  ui.setLoading(button, true);
  const payload = {
    nombre: partForm.nombre.value.trim(),
    codigo: partForm.codigo.value.trim(),
    precio: partForm.precio.value,
    existencias: partForm.existencias.value,
    descripcion: partForm.descripcion.value.trim()
  };
  try {
    if (editingPart) await api.repuestos.update(editingPart, payload);
    else await api.repuestos.create(payload);
    ui.toast(editingPart ? 'Repuesto actualizado.' : 'Repuesto registrado.');
    ui.setLoading(button, false);
    resetPartForm();
    await loadParts();
  } catch (error) {
    ui.toast(error.message, true);
  } finally {
    ui.setLoading(button, false);
  }
});

partList.addEventListener('click', (event) => {
  const button = event.target.closest('.edit-part');
  if (!button) return;
  const part = inventory.find((item) => String(item.id) === button.dataset.id);
  if (!part) return;
  editingPart = part.id;
  ['nombre', 'codigo', 'precio', 'existencias', 'descripcion'].forEach((key) => { partForm.elements[key].value = part[key] === null ? '' : part[key]; });
  document.getElementById('part-form-title').textContent = 'Actualizar repuesto';
  document.getElementById('save-part').textContent = 'Guardar cambios';
  document.getElementById('cancel-part-edit').classList.remove('hidden');
  partForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
});

document.getElementById('cancel-part-edit').addEventListener('click', resetPartForm);
loadParts().catch((error) => ui.toast(error.message, true));
