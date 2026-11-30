# Proyecto Corte 3 - Programación Web

**Unidades Tecnológicas de Santander**
**Tecnología en Desarrollo de Sistemas Informáticos**
**Profesor:** Carlos Adolfo Beltrán Castro
**Grupo:** E191

## Integrantes
- Jeison Odulfo Moncada Galeano
- Andrés Felipe Puentes Sánchez

## Presentación
Aplicación web con registro de usuarios, login por perfiles (administrador y usuario global), consumo de APIs REST con Fetch y gestión de usuarios y artículos. El backend está construido con Node.js y Express, y los datos se almacenan en una base de datos no relacional en formato JSON.

## Temática
Portal corporativo para la gestión de usuarios, artículos (inventario) y consulta de empleados, con control de acceso según el perfil del usuario.

## Objetivo general
Construir una aplicación web segura que consuma y exponga APIs REST usando HTML, Bootstrap y JavaScript.

## Objetivos específicos
- Implementar registro y login con perfiles de usuario.
- Proteger las rutas del servidor mediante token de sesión y verificación de rol.
- Consumir una API pública (Picsum Photos) y una API propia (empleados) con Fetch.
- Gestionar el CRUD de usuarios y de artículos.
- Permitir al usuario cambiar su contraseña.

## Justificación
Las aplicaciones web actuales necesitan autenticación, control de permisos e integración con servicios externos. Este proyecto aplica esos conceptos en un caso práctico: separa lo que puede hacer un administrador de lo que puede hacer un usuario común y muestra cómo se comunican un frontend y un backend mediante una API REST.

## Tecnologías
- HTML5, CSS3 y JavaScript
- Bootstrap 5 (framework de presentación) y AlertifyJS (confirmaciones)
- Node.js y Express (backend y API REST)
- JSON como base de datos no relacional (`data/db.json`)
- Fetch API
- Git y GitHub

## Perfiles de usuario
| Perfil | Permisos |
|---|---|
| Administrador | Todo el menú, CRUD de usuarios (Configuración) y CRUD de artículos |
| Usuario global | Inicio, APIREST, consulta de Artículos, cambio de contraseña y Salir |

## Requerimientos funcionales
- RF1: Registro de usuarios.
- RF2: Login con usuario y clave.
- RF3: Perfiles de administrador y usuario global.
- RF4: Menú con Inicio, APIREST, Artículos, Configuración, Contraseña y Salir.
- RF5: CRUD de usuarios con Fetch (solo administrador).
- RF6: CRUD de artículos (descripción, precio y stock) con modal y confirmación de borrado, solo administrador.
- RF7: Cambio de contraseña del usuario.
- RF8: Plantilla con logo, datos del usuario, fecha y hora actual.
- RF9: Logout con mensaje de despedida.
- RF10: Consumo de una API pública y de una API propia (empleados con búsqueda por id).

## Requerimientos no funcionales
- RNF1: Interfaz responsive con Bootstrap.
- RNF2: Contraseñas almacenadas con hash (SHA-256).
- RNF3: Rutas protegidas con token de sesión y verificación de rol.
- RNF4: Base de datos no relacional en JSON.
- RNF5: Código documentado y alojado en GitHub.

## Documentación de la API
| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| POST | /api/registro | Público | Registra un usuario |
| POST | /api/login | Público | Inicia sesión y devuelve un token |
| POST | /api/logout | Sesión | Cierra la sesión |
| PUT | /api/clave | Sesión | Cambia la clave |
| GET, POST | /api/usuarios | Admin | Lista y crea usuarios |
| PUT, DELETE | /api/usuarios/:id | Admin | Edita y elimina usuarios |
| GET | /api/articulos | Sesión | Lista artículos (descripción, precio, stock) |
| POST | /api/articulos | Admin | Crea un artículo |
| PUT, DELETE | /api/articulos/:id | Admin | Edita y elimina artículos |
| GET | /api/empleados | Sesión | Lista empleados |
| GET | /api/empleados/:id | Sesión | Busca un empleado por id |

El token se envía en el encabezado `Authorization: Bearer <token>`.

API pública utilizada: https://picsum.photos/v2/list

## Base de datos y DER
Base de datos no relacional en un archivo JSON (`data/db.json`) con tres colecciones. No tienen llaves foráneas entre sí.

```mermaid
erDiagram
    USUARIOS {
        int id PK
        string nombre
        string usuario
        string clave "hash SHA-256"
        string rol "admin | usuario"
    }
    ARTICULOS {
        int id PK
        string descripcion
        number precio
        int stock
    }
    EMPLEADOS {
        int id PK
        string nombre
        string empresa
        string trabajo
    }
```

## Estructura del proyecto
```
ProyectoCorte3/
├── server.js
├── package.json
├── data/db.json
└── public/
    ├── login.html
    ├── registro.html
    ├── app.html
    ├── css/estilos.css
    ├── img/logo.svg
    └── js/ (auth.js, app.js)
```

## Fuentes y entrega
- Código fuente: este repositorio.
- Base de datos: `data/db.json` (se genera automáticamente al iniciar el servidor).
- Sustentación: presencial en clase.

## Cómo ejecutar el proyecto
1. Instalar Node.js (LTS) y Git.
2. Clonar el repositorio: `git clone https://github.com/jeisonmoncada464-bot/proyecto-corte3.git`
3. Entrar a la carpeta e instalar: `npm install`
4. Iniciar el servidor: `npm start`
5. Abrir http://localhost:3000 e ingresar como administrador.

## Instalación y uso
```bash
npm install
npm start
```
Abrir http://localhost:3000

Usuario administrador por defecto: `admin` / `admin123`