(function () {
  const tokenKey = 'motogestion_token';

  async function request(url, options) {
    const config = options || {};
    const headers = Object.assign({ Accept: 'application/json' }, config.headers || {});
    if (config.body !== undefined) headers['Content-Type'] = 'application/json';
    const token = localStorage.getItem(tokenKey);
    if (token) headers.Authorization = `Bearer ${token}`;

    let response;
    try {
      response = await fetch(url, Object.assign({}, config, { headers }));
    } catch (error) {
      throw new Error('No se pudo conectar con el servidor. Verifique que MotoGestión esté en ejecución.');
    }

    let result;
    try {
      result = await response.json();
    } catch (error) {
      throw new Error('El servidor devolvió una respuesta no válida.');
    }
    if (!response.ok || !result.ok) {
      if (response.status === 401 && !window.location.pathname.endsWith('/index.html') && window.location.pathname !== '/') {
        localStorage.removeItem(tokenKey);
        window.location.href = '/index.html';
      }
      throw new Error(result.mensaje || 'No fue posible completar la solicitud.');
    }
    return result.data;
  }

  function json(method, data) {
    return { method, body: JSON.stringify(data) };
  }

  window.api = {
    login: (username, password) => request('/api/auth/login', json('POST', { username, password })),
    clientes: {
      list: (q) => request(`/api/clientes?q=${encodeURIComponent(q || '')}`),
      get: (id) => request(`/api/clientes/${id}`),
      create: (data) => request('/api/clientes', json('POST', data)),
      update: (id, data) => request(`/api/clientes/${id}`, json('PUT', data))
    },
    motocicletas: {
      list: (clienteId) => request(`/api/motocicletas${clienteId ? `?clienteId=${encodeURIComponent(clienteId)}` : ''}`),
      create: (data) => request('/api/motocicletas', json('POST', data))
    },
    ordenes: {
      list: (motocicletaId) => request(`/api/ordenes${motocicletaId ? `?motocicletaId=${encodeURIComponent(motocicletaId)}` : ''}`),
      get: (id) => request(`/api/ordenes/${id}`),
      create: (data) => request('/api/ordenes', json('POST', data)),
      status: (id, estado) => request(`/api/ordenes/${id}/estado`, json('PATCH', { estado })),
      addWork: (id, data) => request(`/api/ordenes/${id}/trabajos`, json('POST', data)),
      addPart: (id, data) => request(`/api/ordenes/${id}/repuestos`, json('POST', data)),
      history: (motocicletaId) => request(`/api/ordenes/historial/${motocicletaId}`)
    },
    repuestos: {
      list: () => request('/api/repuestos'),
      create: (data) => request('/api/repuestos', json('POST', data)),
      update: (id, data) => request(`/api/repuestos/${id}`, json('PUT', data))
    }
  };
})();
