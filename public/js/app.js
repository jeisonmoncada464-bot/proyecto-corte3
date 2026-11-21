/* ===== Seguridad: sin sesión no se entra ===== */
const usuario = Sesion.usuario();
if (!Sesion.token() || !usuario) location.href = 'login.html';
const esAdmin = usuario && usuario.rol === 'admin';

const vista = document.getElementById('vista');
const esc = (t) => String(t ?? '').replace(/[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const alerta = (msg, tipo = 'info') => `<div class="alert alert-${tipo}">${esc(msg)}</div>`;

/* ===== Plantilla: datos del usuario, fecha y hora ===== */
document.getElementById('datoNombre').textContent = usuario.nombre;
document.getElementById('datoUsuario').textContent = usuario.usuario;
document.getElementById('datoRol').textContent = esAdmin ? 'Administrador' : 'Usuario global';
if (!esAdmin) document.getElementById('menuConfig').classList.add('d-none');

function reloj() {
    document.getElementById('fechaHora').textContent =
        new Date().toLocaleString('es-CO', { dateStyle: 'full', timeStyle: 'medium' });
}
reloj();
setInterval(reloj, 1000);

/* ===== Navegación del menú ===== */
const vistas = { inicio, apirest, articulos, configuracion, clave, salir };

async function mostrar(nombre) {
    try { await vistas[nombre](); }
    catch (err) { vista.innerHTML = alerta(err.message, 'danger'); }
}
document.querySelectorAll('[data-vista]').forEach(a =>
    a.addEventListener('click', (e) => { e.preventDefault(); mostrar(a.dataset.vista); }));

/* ===== INICIO ===== */
function inicio() {
    vista.innerHTML = `
        <div class="card p-4 shadow-sm">
            <h2>Bienvenido, ${esc(usuario.nombre)}</h2>
            <p class="mb-1">Ingresaste con el perfil <b>${esAdmin ? 'Administrador' : 'Usuario global'}</b>.</p>
            <p class="mb-0">Usa el menú superior para consumir la API REST, consultar artículos${esAdmin ? ', gestionar usuarios' : ''} o cambiar tu contraseña.</p>
        </div>`;
}

/* ===== APIREST: consumo de API pública y de API propia ===== */
function apirest() {
    vista.innerHTML = `
        <h3>APIREST</h3>

        <div class="card p-3 mb-4 shadow-sm">
            <h5>1. API pública: Picsum Photos</h5>
            <p class="small text-muted mb-2">GET https://picsum.photos/v2/list?limit=9 → lista de fotos con autor y enlace.</p>
            <div><button class="btn btn-primary" id="btnFotos">Cargar fotos</button></div>
            <div class="row g-3 mt-1" id="fotos"></div>
        </div>

        <div class="card p-3 shadow-sm">
            <h5>2. API propia: empleados (construida con Express)</h5>
            <p class="small text-muted mb-2">GET /api/empleados · GET /api/empleados/:id (requiere token de sesión).</p>
            <div class="input-group mb-3" style="max-width: 460px;">
                <input type="number" id="idEmp" class="form-control" placeholder="ID del empleado" min="1">
                <button class="btn btn-primary" id="btnBuscar">Buscar por ID</button>
                <button class="btn btn-outline-secondary" id="btnTodos">Ver todos</button>
            </div>
            <div id="empleados"></div>
        </div>`;

    document.getElementById('btnFotos').addEventListener('click', () => {
        fetch('https://picsum.photos/v2/list?limit=9')
            .then(r => r.json())
            .then(fotos => {
                document.getElementById('fotos').innerHTML = fotos.map(f => `
                    <div class="col-md-4">
                        <div class="card h-100">
                            <img src="https://picsum.photos/id/${f.id}/400/250" class="card-img-top" alt="Foto de ${esc(f.author)}">
                            <div class="card-body">
                                <p class="mb-1">Autor: <b>${esc(f.author)}</b></p>
                                <a href="${esc(f.url)}" target="_blank" rel="noopener">Ver imagen</a>
                            </div>
                        </div>
                    </div>`).join('');
            })
            .catch(() => document.getElementById('fotos').innerHTML = alerta('No se pudo cargar la API pública', 'danger'));
    });

    const mostrarEmpleados = (lista) => {
        document.getElementById('empleados').innerHTML = `
            <table class="table table-striped">
                <thead><tr><th>ID</th><th>Nombre</th><th>Empresa</th><th>Trabajo</th></tr></thead>
                <tbody>${lista.map(e => `<tr><td>${e.id}</td><td>${esc(e.nombre)}</td><td>${esc(e.empresa)}</td><td>${esc(e.trabajo)}</td></tr>`).join('')}</tbody>
            </table>`;
    };
    const errorEmp = (err) => document.getElementById('empleados').innerHTML = alerta(err.message, 'danger');

    document.getElementById('btnTodos').addEventListener('click', () =>
        api('/api/empleados').then(mostrarEmpleados).catch(errorEmp));

    document.getElementById('btnBuscar').addEventListener('click', () => {
        const id = document.getElementById('idEmp').value;
        if (!id) return errorEmp(new Error('Escribe un ID'));
        api('/api/empleados/' + id).then(e => mostrarEmpleados([e])).catch(errorEmp);
    });
}

/* ===== ARTÍCULOS ===== */
let cacheArt = [];

async function articulos() {
    cacheArt = await api('/api/articulos');
    vista.innerHTML = `
        <h3>Artículos</h3>
        ${esAdmin ? `
        <form id="formArt" class="card p-3 mb-3 shadow-sm">
            <input type="hidden" id="artId">
            <div class="row g-2">
                <div class="col-md-4"><input id="artTitulo" class="form-control" placeholder="Título" required></div>
                <div class="col-md-3"><input id="artAutor" class="form-control" placeholder="Autor"></div>
                <div class="col-md-5"><input id="artDesc" class="form-control" placeholder="Descripción"></div>
            </div>
            <div class="mt-2">
                <button class="btn btn-success">Guardar</button>
                <button type="button" class="btn btn-secondary" onclick="articulos()">Limpiar</button>
            </div>
        </form>` : alerta('Como usuario global solo puedes consultar los artículos.')}
        <table class="table table-striped bg-white">
            <thead><tr><th>ID</th><th>Título</th><th>Autor</th><th>Descripción</th>${esAdmin ? '<th>Acciones</th>' : ''}</tr></thead>
            <tbody>
                ${cacheArt.map(a => `
                <tr>
                    <td>${a.id}</td><td>${esc(a.titulo)}</td><td>${esc(a.autor)}</td><td>${esc(a.descripcion)}</td>
                    ${esAdmin ? `<td>
                        <button class="btn btn-sm btn-warning" onclick="editarArt(${a.id})">Editar</button>
                        <button class="btn btn-sm btn-danger" onclick="eliminarArt(${a.id})">Eliminar</button>
                    </td>` : ''}
                </tr>`).join('')}
            </tbody>
        </table>`;

    const form = document.getElementById('formArt');
    if (form) form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = document.getElementById('artId').value;
        const datos = {
            titulo: document.getElementById('artTitulo').value.trim(),
            autor: document.getElementById('artAutor').value.trim(),
            descripcion: document.getElementById('artDesc').value.trim()
        };
        try {
            await api(id ? '/api/articulos/' + id : '/api/articulos', id ? 'PUT' : 'POST', datos);
            articulos();
        } catch (err) { alert(err.message); }
    });
}
function editarArt(id) {
    const a = cacheArt.find(x => x.id === id);
    document.getElementById('artId').value = a.id;
    document.getElementById('artTitulo').value = a.titulo;
    document.getElementById('artAutor').value = a.autor;
    document.getElementById('artDesc').value = a.descripcion;
}
async function eliminarArt(id) {
    if (!confirm('¿Eliminar este artículo?')) return;
    try { await api('/api/articulos/' + id, 'DELETE'); articulos(); }
    catch (err) { alert(err.message); }
}

/* ===== CONFIGURACIÓN: CRUD de usuarios con Fetch (solo admin) ===== */
let cacheUsr = [];

async function configuracion() {
    if (!esAdmin) { vista.innerHTML = alerta('No tienes permiso para esta opción', 'danger'); return; }
    cacheUsr = await api('/api/usuarios');
    vista.innerHTML = `
        <h3>Configuración · Gestión de usuarios</h3>
        <form id="formUsr" class="card p-3 mb-3 shadow-sm">
            <input type="hidden" id="usrId">
            <div class="row g-2">
                <div class="col-md-3"><input id="usrNombre" class="form-control" placeholder="Nombre" required></div>
                <div class="col-md-3"><input id="usrUsuario" class="form-control" placeholder="Usuario" required></div>
                <div class="col-md-3"><input id="usrClave" type="password" class="form-control" placeholder="Clave (vacío = no cambiar)"></div>
                <div class="col-md-3">
                    <select id="usrRol" class="form-select">
                        <option value="usuario">Usuario global</option>
                        <option value="admin">Administrador</option>
                    </select>
                </div>
            </div>
            <div class="mt-2">
                <button class="btn btn-success">Guardar</button>
                <button type="button" class="btn btn-secondary" onclick="configuracion()">Limpiar</button>
            </div>
        </form>
        <table class="table table-striped bg-white">
            <thead><tr><th>ID</th><th>Nombre</th><th>Usuario</th><th>Rol</th><th>Acciones</th></tr></thead>
            <tbody>
                ${cacheUsr.map(u => `
                <tr>
                    <td>${u.id}</td><td>${esc(u.nombre)}</td><td>${esc(u.usuario)}</td><td>${esc(u.rol)}</td>
                    <td>
                        <button class="btn btn-sm btn-warning" onclick="editarUsr(${u.id})">Editar</button>
                        <button class="btn btn-sm btn-danger" onclick="eliminarUsr(${u.id})">Eliminar</button>
                    </td>
                </tr>`).join('')}
            </tbody>
        </table>`;

    document.getElementById('formUsr').addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = document.getElementById('usrId').value;
        const datos = {
            nombre: document.getElementById('usrNombre').value.trim(),
            usuario: document.getElementById('usrUsuario').value.trim(),
            clave: document.getElementById('usrClave').value,
            rol: document.getElementById('usrRol').value
        };
        try {
            if (!id && !datos.clave) throw new Error('La clave es obligatoria para un usuario nuevo');
            await api(id ? '/api/usuarios/' + id : '/api/usuarios', id ? 'PUT' : 'POST', datos);
            configuracion();
        } catch (err) { alert(err.message); }
    });
}
function editarUsr(id) {
    const u = cacheUsr.find(x => x.id === id);
    document.getElementById('usrId').value = u.id;
    document.getElementById('usrNombre').value = u.nombre;
    document.getElementById('usrUsuario').value = u.usuario;
    document.getElementById('usrClave').value = '';
    document.getElementById('usrRol').value = u.rol;
}
async function eliminarUsr(id) {
    if (!confirm('¿Eliminar este usuario?')) return;
    try { await api('/api/usuarios/' + id, 'DELETE'); configuracion(); }
    catch (err) { alert(err.message); }
}

/* ===== CONTRASEÑA: cambio de clave ===== */
function clave() {
    vista.innerHTML = `
        <h3>Cambiar contraseña</h3>
        <form id="formClave" class="card p-3 shadow-sm" style="max-width: 420px;">
            <div id="msgClave"></div>
            <input id="claveActual" type="password" class="form-control mb-2" placeholder="Clave actual" required>
            <input id="claveNueva" type="password" class="form-control mb-2" placeholder="Nueva clave (mín. 4)" required>
            <input id="claveRepite" type="password" class="form-control mb-3" placeholder="Repite la nueva clave" required>
            <button class="btn btn-primary">Cambiar clave</button>
        </form>`;

    document.getElementById('formClave').addEventListener('submit', async (e) => {
        e.preventDefault();
        const msg = document.getElementById('msgClave');
        const nueva = document.getElementById('claveNueva').value;
        if (nueva !== document.getElementById('claveRepite').value) {
            msg.innerHTML = alerta('Las claves nuevas no coinciden', 'danger');
            return;
        }
        try {
            await api('/api/clave', 'PUT', { actual: document.getElementById('claveActual').value, nueva });
            msg.innerHTML = alerta('Clave actualizada correctamente', 'success');
            e.target.reset();
        } catch (err) { msg.innerHTML = alerta(err.message, 'danger'); }
    });
}

/* ===== SALIR: logout + mensaje de despedida ===== */
async function salir() {
    try { await api('/api/logout', 'POST'); } catch (e) { /* si ya venció, igual se sale */ }
    Sesion.limpiar();
    document.body.innerHTML = `
        <div class="fondo vh-100 d-flex flex-column justify-content-center align-items-center text-white text-center">
            <h1>¡Hasta pronto, ${esc(usuario.nombre)}!</h1>
            <p>Tu sesión se cerró correctamente. Gracias por usar el proyecto.</p>
        </div>`;
    setTimeout(() => location.href = 'login.html', 3000);
}

inicio();