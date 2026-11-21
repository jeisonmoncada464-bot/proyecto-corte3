// Utilidades compartidas: manejo de sesión y llamadas a la API con Fetch
const Sesion = {
    guardar(token, usuario) {
        localStorage.setItem('token', token);
        localStorage.setItem('usuario', JSON.stringify(usuario));
    },
    token: () => localStorage.getItem('token'),
    usuario: () => JSON.parse(localStorage.getItem('usuario') || 'null'),
    limpiar() {
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');
    }
};

async function api(url, metodo = 'GET', datos) {
    const opciones = { method: metodo, headers: { 'Content-Type': 'application/json' } };
    if (Sesion.token()) opciones.headers.Authorization = 'Bearer ' + Sesion.token();
    if (datos) opciones.body = JSON.stringify(datos);

    const respuesta = await fetch(url, opciones);
    const json = await respuesta.json().catch(() => ({}));

    // fetch no rechaza en 4xx/5xx, por eso se revisa respuesta.ok
    if (!respuesta.ok) {
        if (respuesta.status === 401 && Sesion.token()) {   // sesión vencida
            Sesion.limpiar();
            location.href = 'login.html';
        }
        throw new Error(json.error || 'Error en la petición');
    }
    return json;
}