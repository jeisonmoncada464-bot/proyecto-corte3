# Proyecto Corte 3 - Programación Web

**Universidad:** Unidades Tecnológicas de Santander
**Integrantes:** Nombre 1, Nombre 2
**Grupo:** E192B

## Presentación
Aplicación web con registro, login por perfiles (administrador y usuario global), consumo de APIs REST con Fetch y gestión de usuarios y artículos.

## Temática
(Describe aquí la temática de tu grupo)

## Objetivo general
Construir una aplicación web segura que consuma y exponga APIs REST usando HTML, Bootstrap y JavaScript.

## Objetivos específicos
- Implementar registro y login con perfiles de usuario.
- Consumir una API pública y una API propia con Fetch.
- Gestionar el CRUD de usuarios y artículos.

## Justificación
(Por qué es útil el proyecto)

## Requerimientos funcionales
- RF1: Registro de usuarios.
- RF2: Login con usuario y clave.
- RF3: Perfiles administrador y usuario global.
- RF4: Menú Inicio, APIREST, Artículos, Configuración, Contraseña y Salir.
- RF5: CRUD de usuarios (solo administrador).
- RF6: CRUD de artículos (solo administrador).
- RF7: Cambio de contraseña.
- RF8: Mostrar logo, datos del usuario, fecha y hora.
- RF9: Logout con mensaje de despedida.

## Requerimientos no funcionales
- RNF1: Interfaz responsive con Bootstrap.
- RNF2: Contraseñas almacenadas con hash (SHA-256).
- RNF3: Rutas protegidas con token de sesión y verificación de rol.
- RNF4: Base de datos no relacional en JSON (data/db.json).

## Documentación de la API
| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| POST | /api/registro | Público | Registra usuario |
| POST | /api/login | Público | Devuelve token |
| POST | /api/logout | Sesión | Cierra sesión |
| PUT | /api/clave | Sesión | Cambia la clave |
| GET/POST | /api/usuarios | Admin | Lista / crea usuarios |
| PUT/DELETE | /api/usuarios/:id | Admin | Edita / elimina |
| GET | /api/articulos | Sesión | Lista artículos |
| POST/PUT/DELETE | /api/articulos(/:id) | Admin | CRUD artículos |
| GET | /api/empleados(/:id) | Sesión | Lista o busca por id |

API pública usada: https://picsum.photos/v2/list

## Instalación
npm install
npm start
Abrir http://localhost:3000 (admin / admin123)