# Tienda en línea (stackshop): visión de negocio

Este documento explica **qué es la tienda, para quién y cómo funciona el negocio**. Para instalarla o entender el código, ver `README.md`.

## Qué es

Una tienda en línea de tecnología y accesorios que vende a toda la República Dominicana. Hoy es una **versión de demostración**: todo el recorrido de compra funciona, pero no hay cobro ni envío reales.

## Qué problema resuelve

Que el dueño pueda **vender sin atender cada compra a mano**: el cliente ve los productos, elige y hace su pedido solo; el dueño recibe los pedidos ordenados y decide qué hacer con cada uno.

## Quiénes participan

| Quién | Qué quiere | Qué puede hacer |
|---|---|---|
| **Visitante** | Mirar antes de decidir | Ver productos, buscar, filtrar por categoría. Sin cuenta |
| **Cliente** | Comprar y saber en qué va su pedido | Todo lo del visitante, comprar y ver su historial |
| **Dueño (admin)** | Controlar qué se vende y cómo van los pedidos | Crear, editar y quitar productos, y cambiar el estado de cada pedido |

Comprar exige cuenta a propósito: así cada pedido tiene un responsable y el cliente puede consultarlo después.

## El catálogo

- Cada producto tiene nombre, descripción, precio, categoría, stock y foto.
- Hay 10 categorías: Periféricos, Audio, Accesorios, Computadoras, Celulares, Almacenamiento, Redes, Gaming, Cámaras y Hogar inteligente.
- Los datos de prueba incluyen 6 productos en 3 de ellas.
- El cliente encuentra productos de tres formas: buscador, categorías y la sección "Destacados" (los más recientes con stock).
- Un producto con stock 0 se muestra como **Agotado**.

## Cómo se vende (de principio a fin)

```
Cliente elige producto → carrito → "Realizar pedido"
        → confirma en una ventana ("¿Deseas confirmar la compra?")
        → el pedido queda registrado
        → el dueño lo ve en su panel y lo mueve de estado
        → el cliente ve el cambio en "Mis pedidos"
```

La ventana de confirmación existe para evitar compras por error y para dejar claro que es una demostración.

**Estados de un pedido:**

| Estado | Significa |
|---|---|
| Pendiente | Esperando revisión del dueño |
| Confirmado | Aceptado; es como entran hoy todos los pedidos |
| Enviado | Ya salió hacia el cliente |
| Entregado | El cliente lo recibió |
| Cancelado | No se llevó a cabo |

## Reglas del negocio

- **El precio lo manda la tienda, no el cliente.** El total se calcula con los precios guardados, así nadie compra a un precio inventado.
- **Solo el dueño toca el catálogo y los estados.** Un cliente no puede editar productos ni mover pedidos, aunque lo intente.
- **Todo registro nuevo es cliente.** Nadie se hace dueño registrándose.
- **El stock no baja al comprar.** Es una decisión: si bajara solo, cualquier persona con una cuenta podría dejar el inventario en cero sin pagar. El dueño ajusta el stock.
- **Todo pedido lleva la nota** "Pedido de demostración, sin cobro ni envío real".
- **El mensaje "Envíos a toda la Rep. DOM"** es solo informativo. No hay costos ni reglas de envío en el sistema.

## Qué no hace todavía

- Cobrar (no hay pasarela de pago ni tarjetas).
- Calcular o gestionar envíos.
- Avisar por correo o mensaje cuando cambia un pedido.
- Descontar stock ni impedir pedir más de lo que hay.
- Recuperar contraseñas.

## Decisiones que le tocan al dueño

1. **¿Cuándo baja el stock?** Propuesta: que el pedido entre como *Pendiente* y el stock baje cuando el dueño lo confirme. Protege el inventario y deja al dueño decidir qué pedidos son reales.
2. **¿Cómo se cobra?** Pago contra entrega, transferencia o tarjeta. Cada opción cambia cuándo se confirma un pedido.
3. **¿Cuánto cuesta el envío?** Un precio fijo o por zona. Hoy no existe.
4. **¿Cómo se avisa al cliente?** Hoy solo ve el estado si entra a "Mis pedidos".

## Cuentas de prueba

| Rol | Correo | Contraseña |
|---|---|---|
| Dueño (admin) | admin@tienda.com | admin123 |
| Cliente | cliente@tienda.com | cliente123 |
