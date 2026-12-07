# Tienda en línea (stackshop)

Tienda de demostración: catálogo con búsqueda y categorías, carrito, pedidos y un panel de administración. **No hay pagos, envíos ni dinero reales.**

## Stack

| Parte | Tecnología | Para qué |
|---|---|---|
| Frontend | React 19, Vite, React Router 7 | Interfaz y navegación sin recargar la página |
| Backend | Node.js, Express 5 | API REST |
| Base de datos | MongoDB con Mongoose | Productos, usuarios y pedidos |
| Sesión | JWT + bcryptjs | El token identifica al usuario; bcrypt guarda las contraseñas cifradas |
| Imágenes | Multer | Subir fotos de productos a `backend/uploads/` |

## Estructura

```
tienda-en-linea/
├── backend/
│   ├── app.js              Arranque: conecta Mongo y monta las rutas
│   ├── seed.js             Carga datos de prueba (borra todo antes)
│   ├── .env                Variables secretas (no se sube a git)
│   ├── routes/             Qué URL existe y quién puede usarla
│   ├── controllers/        La lógica de cada URL
│   ├── middlewares/        auth.js (token y roles), upload.js (imágenes)
│   ├── models/             Usuario, Producto, Pedido
│   └── uploads/            Imágenes de productos
└── frontend/src/
    ├── App.jsx             Rutas de la aplicación
    ├── api.js              Única puerta de salida hacia el backend
    ├── context/            Sesión (AuthContext) y carrito (CarritoContext)
    ├── pages/              Catálogo, detalle, login, registro, mis pedidos, admin
    ├── components/         Navbar, buscador, carruseles, carrito, tarjeta de producto
    │   └── admin/          Gestión de productos y de pedidos
    ├── data/categorias.js  Las 10 categorías y sus iconos
    └── index.css           Todos los estilos
```

## Cómo correrlo

Necesitas Node.js y una base MongoDB (local o Atlas).

**1. Backend**

```bash
cd backend
cp .env.example .env     # y completa los valores (abajo)
npm install
npm run seed             # carga productos y usuarios demo
npm run dev              # http://localhost:3000
```

| Variable | Qué es |
|---|---|
| `MONGODB_URI` | Dirección de tu base MongoDB |
| `PORT` | Puerto del servidor (por defecto 3000) |
| `JWT_SECRET` | Texto largo y secreto con el que se firman los tokens |

**2. Frontend** (en otra terminal)

```bash
cd frontend
npm install
npm run dev              # http://localhost:5173
```

Si el backend no está en `http://localhost:3000`, crea `frontend/.env` con `VITE_API_URL=<dirección>`.

> `npm run seed` **borra productos, usuarios y pedidos** antes de cargar los datos. Úsalo solo en desarrollo.

## Usuarios demo

| Rol | Correo | Contraseña |
|---|---|---|
| Admin | admin@tienda.com | admin123 |
| Cliente | cliente@tienda.com | cliente123 |

Las contraseñas distinguen mayúsculas y minúsculas.

## Qué puede hacer cada rol

- **Visitante:** ver el catálogo, buscar, filtrar por categoría y ver el detalle de un producto.
- **Cliente:** además, comprar y ver su historial en `/mis-pedidos`.
- **Admin:** crear, editar y eliminar productos (con foto) y cambiar el estado de los pedidos en `/admin`.

Estados de un pedido: `Pendiente`, `Confirmado`, `Enviado`, `Entregado`, `Cancelado`. Al comprar, el pedido nace como `Confirmado`.

## API

| Método | Ruta | Acceso |
|---|---|---|
| POST | `/auth/registro` | Público |
| POST | `/auth/login` | Público |
| GET | `/productos?buscar=&categoria=` | Público |
| GET | `/productos/:id` | Público |
| POST, PUT, DELETE | `/productos`, `/productos/:id` | Admin |
| POST | `/pedidos` | Usuario con sesión |
| GET | `/pedidos/mios` | Usuario con sesión |
| GET | `/pedidos` | Admin |
| PUT | `/pedidos/:id/estado` | Admin |

Sin token responde `401`; con token pero sin el rol correcto, `403`.

## Por qué está hecho así

- **El rol nunca viene del formulario.** El registro siempre crea un `cliente`. Si el rol se pudiera enviar, cualquiera podría registrarse como admin.
- **La seguridad está en el backend.** `RutaProtegida` en el frontend solo evita mostrar pantallas que no te corresponden; quien manda es `middlewares/auth.js`, porque el frontend se puede saltar desde el navegador.
- **El total del pedido lo calcula el servidor** con los precios guardados en la base, no con los que manda el navegador. Así nadie puede comprar a un precio inventado.
- **La búsqueda y la categoría viven en la URL** (`/?buscar=mouse&categoria=Audio`). El buscador del navbar y el catálogo comparten ese estado sin código extra, el botón "atrás" funciona y los enlaces se pueden compartir.
- **El carrito se guarda en `localStorage`.** Sobrevive a recargar la página, pero es propio de cada navegador.
- **Las imágenes de ejemplo están en `backend/uploads/`** y se sirven como archivos estáticos desde `/uploads`.

## Límites conocidos

- **Comprar no descuenta el stock.** Fue una decisión: si bajara solo, cualquiera con una cuenta podría vaciar el inventario sin pagar. El stock lo ajusta el administrador.
- **No se valida el stock al comprar.** Se puede pedir más de lo que hay.
- **Un producto borrado sigue en el carrito.** Si ya no existe en la base, el servidor usa el nombre y precio que envió el navegador.
- **No hay pagos.** Cada pedido lleva la nota "Pedido de demostración, sin cobro ni envío real".
- **El token dura 1 día.** Después hay que volver a iniciar sesión.

## Siguiente paso natural

Que el pedido entre como `Pendiente` y el stock baje solo cuando el admin lo confirme. Así el dueño decide qué pedidos son reales y el inventario se mantiene protegido.
