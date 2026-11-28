const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = 3000;
const RUTA_DB = path.join(__dirname, 'data', 'db.json');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

/* ============ "Base de datos" JSON (no relacional) ============ */
function leerDB() { return JSON.parse(fs.readFileSync(RUTA_DB, 'utf-8')); }
function guardarDB(db) { fs.writeFileSync(RUTA_DB, JSON.stringify(db, null, 2)); }
const hash = (t) => crypto.createHash('sha256').update(String(t)).digest('hex');
const limpio = ({ clave, ...resto }) => resto;           // nunca enviar la clave
const nuevoId = (lista) => (lista.length ? Math.max(...lista.map(x => x.id)) + 1 : 1);

function iniciarDB() {
    fs.mkdirSync(path.dirname(RUTA_DB), { recursive: true });
    // Si no existe o está vacío, se crea con datos iniciales
    if (!fs.existsSync(RUTA_DB) || fs.readFileSync(RUTA_DB, 'utf-8').trim() === '') {
        guardarDB({
            usuarios: [],
            articulos: [
                { id: 1, descripcion: 'Naranjas', precio: 15500, stock: 100 },
                { id: 2, descripcion: 'Peras', precio: 2000, stock: 25 },
                { id: 3, descripcion: 'Manzanas', precio: 5000, stock: 30 },
                { id: 4, descripcion: 'Zapote', precio: 12000, stock: 100 },
                { id: 5, descripcion: 'Banano', precio: 1250, stock: 150 }
            ],
            empleados: [
                { id: 1, nombre: 'Juan', empresa: 'Charrasqueado', trabajo: 'Desarrollador Web' },
                { id: 2, nombre: 'Alejandra', empresa: 'UTS', trabajo: 'Diseñadora' },
                { id: 3, nombre: 'Pedro', empresa: 'El código libre', trabajo: 'Aplicaciones Móviles' }
            ]
        });
    }
    const db = leerDB();
    if (!db.usuarios.length) {
        db.usuarios.push({ id: 1, nombre: 'Administrador', usuario: 'admin', clave: hash('admin123'), rol: 'admin' });
        guardarDB(db);
    }
}
iniciarDB();

/* ============ Sesiones y seguridad ============ */
const sesiones = new Map(); // token -> id de usuario

function auth(req, res, next) {
    const token = (req.headers.authorization || '').replace('Bearer ', '');
    const id = sesiones.get(token);
    const u = id && leerDB().usuarios.find(x => x.id === id);
    if (!u) return res.status(401).json({ error: 'Sesión no válida' });
    req.usuario = u;
    req.token = token;
    next();
}
function soloAdmin(req, res, next) {
    if (req.usuario.rol !== 'admin') return res.status(403).json({ error: 'Solo para administradores' });
    next();
}

/* ============ Registro, login, logout, cambio de clave ============ */
app.post('/api/registro', (req, res) => {
    const { nombre, usuario, clave } = req.body;
    if (!nombre || !usuario || !clave) return res.status(400).json({ error: 'Todos los campos son obligatorios' });
    if (usuario.length < 3 || clave.length < 4) return res.status(400).json({ error: 'Usuario mínimo 3 caracteres y clave mínimo 4' });
    const db = leerDB();
    if (db.usuarios.some(u => u.usuario === usuario)) return res.status(409).json({ error: 'Ese usuario ya existe' });
    const nuevo = { id: nuevoId(db.usuarios), nombre, usuario, clave: hash(clave), rol: 'usuario' };
    db.usuarios.push(nuevo);
    guardarDB(db);
    res.status(201).json(limpio(nuevo));
});

app.post('/api/login', (req, res) => {
    const { usuario, clave } = req.body;
    const u = leerDB().usuarios.find(x => x.usuario === usuario && x.clave === hash(clave ?? ''));
    if (!u) return res.status(401).json({ error: 'Usuario o clave incorrectos' });
    const token = crypto.randomBytes(24).toString('hex');
    sesiones.set(token, u.id);
    res.json({ token, usuario: limpio(u) });
});

app.post('/api/logout', auth, (req, res) => {
    sesiones.delete(req.token);
    res.json({ mensaje: 'Sesión cerrada' });
});

app.put('/api/clave', auth, (req, res) => {
    const { actual, nueva } = req.body;
    if (hash(actual ?? '') !== req.usuario.clave) return res.status(400).json({ error: 'La clave actual no es correcta' });
    if (!nueva || nueva.length < 4) return res.status(400).json({ error: 'La nueva clave debe tener mínimo 4 caracteres' });
    const db = leerDB();
    db.usuarios.find(u => u.id === req.usuario.id).clave = hash(nueva);
    guardarDB(db);
    res.json({ mensaje: 'Clave actualizada' });
});

/* ============ CRUD de usuarios (solo admin) ============ */
app.get('/api/usuarios', auth, soloAdmin, (req, res) => {
    res.json(leerDB().usuarios.map(limpio));
});

app.post('/api/usuarios', auth, soloAdmin, (req, res) => {
    const { nombre, usuario, clave, rol } = req.body;
    if (!nombre || !usuario || !clave) return res.status(400).json({ error: 'Nombre, usuario y clave son obligatorios' });
    if (!['admin', 'usuario'].includes(rol)) return res.status(400).json({ error: 'Rol no válido' });
    const db = leerDB();
    if (db.usuarios.some(u => u.usuario === usuario)) return res.status(409).json({ error: 'Ese usuario ya existe' });
    const nuevo = { id: nuevoId(db.usuarios), nombre, usuario, clave: hash(clave), rol };
    db.usuarios.push(nuevo);
    guardarDB(db);
    res.status(201).json(limpio(nuevo));
});

app.put('/api/usuarios/:id', auth, soloAdmin, (req, res) => {
    const id = Number(req.params.id);
    const { nombre, usuario, clave, rol } = req.body;
    const db = leerDB();
    const u = db.usuarios.find(x => x.id === id);
    if (!u) return res.status(404).json({ error: 'Usuario no encontrado' });
    if (!['admin', 'usuario'].includes(rol)) return res.status(400).json({ error: 'Rol no válido' });
    if (id === req.usuario.id && rol !== 'admin') return res.status(400).json({ error: 'No puedes quitarte el rol de administrador' });
    if (db.usuarios.some(x => x.usuario === usuario && x.id !== id)) return res.status(409).json({ error: 'Ese usuario ya existe' });
    u.nombre = nombre;
    u.usuario = usuario;
    u.rol = rol;
    if (clave) u.clave = hash(clave);   // solo cambia la clave si se escribió una
    guardarDB(db);
    res.json(limpio(u));
});

app.delete('/api/usuarios/:id', auth, soloAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (id === req.usuario.id) return res.status(400).json({ error: 'No puedes eliminar tu propio usuario' });
    const db = leerDB();
    if (!db.usuarios.some(u => u.id === id)) return res.status(404).json({ error: 'Usuario no encontrado' });
    db.usuarios = db.usuarios.filter(u => u.id !== id);
    guardarDB(db);
    res.json({ mensaje: 'Usuario eliminado' });
});

/* ============ Artículos (leer: todos / escribir: admin) ============ */
function validarArticulo({ descripcion, precio, stock }) {
    if (!descripcion || !String(descripcion).trim()) return 'La descripción es obligatoria';
    if (precio === '' || precio === null || precio === undefined || isNaN(Number(precio)) || Number(precio) < 0) return 'El precio debe ser un número mayor o igual a 0';
    if (stock === '' || stock === null || stock === undefined || !Number.isInteger(Number(stock)) || Number(stock) < 0) return 'El stock debe ser un entero mayor o igual a 0';
    return null;
}

app.get('/api/articulos', auth, (req, res) => res.json(leerDB().articulos));

app.post('/api/articulos', auth, soloAdmin, (req, res) => {
    const error = validarArticulo(req.body);
    if (error) return res.status(400).json({ error });
    const db = leerDB();
    const nuevo = {
        id: nuevoId(db.articulos),
        descripcion: String(req.body.descripcion).trim(),
        precio: Number(req.body.precio),
        stock: Number(req.body.stock)
    };
    db.articulos.push(nuevo);
    guardarDB(db);
    res.status(201).json(nuevo);
});

app.put('/api/articulos/:id', auth, soloAdmin, (req, res) => {
    const db = leerDB();
    const a = db.articulos.find(x => x.id === Number(req.params.id));
    if (!a) return res.status(404).json({ error: 'Artículo no encontrado' });
    const error = validarArticulo(req.body);
    if (error) return res.status(400).json({ error });
    a.descripcion = String(req.body.descripcion).trim();
    a.precio = Number(req.body.precio);
    a.stock = Number(req.body.stock);
    guardarDB(db);
    res.json(a);
});

app.delete('/api/articulos/:id', auth, soloAdmin, (req, res) => {
    const db = leerDB();
    const id = Number(req.params.id);
    if (!db.articulos.some(a => a.id === id)) return res.status(404).json({ error: 'Artículo no encontrado' });
    db.articulos = db.articulos.filter(a => a.id !== id);
    guardarDB(db);
    res.json({ mensaje: 'Artículo eliminado' });
});

/* ============ API propia: empleados (búsqueda por id) ============ */
app.get('/api/empleados', auth, (req, res) => res.json(leerDB().empleados));

app.get('/api/empleados/:id', auth, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'El id debe ser un número entero' });
    const e = leerDB().empleados.find(x => x.id === id);
    if (!e) return res.status(404).json({ error: `No existe un empleado con id ${id}` });
    res.json(e);
});

app.get('/', (req, res) => res.redirect('/login.html'));

app.listen(PORT, () => console.log(`Servidor corriendo en http://localhost:${PORT}`));