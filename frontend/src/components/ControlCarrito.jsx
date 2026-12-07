import { useAuth } from '../context/AuthContext'
import { useCarrito } from '../context/CarritoContext'
import Icono from './Iconos'

// Botón "Agregar al carrito" que se convierte en  − cantidad +  y un icono para quitar
export default function ControlCarrito({ producto }) {
  const { esAdmin } = useAuth()
  const { agregarAlCarrito, cambiarCantidad, eliminarDelCarrito, cantidadDe } = useCarrito()

  if (esAdmin) return null

  const id = producto._id
  const cantidad = cantidadDe(id)
  const stock = Number(producto.stock)

  if (stock <= 0) {
    return <button type="button" className="btn btn-claro control-agregar" disabled>Agotado</button>
  }

  if (cantidad === 0) {
    return (
      <button type="button" className="btn control-agregar" onClick={() => agregarAlCarrito(producto)}>
        <Icono nombre="carrito" size={17} /> Agregar al carrito
      </button>
    )
  }

  return (
    <div className="control-cantidad">
      <div className="control-stepper" role="group" aria-label={`Cantidad de ${producto.nombre}`}>
        <button type="button" onClick={() => cambiarCantidad(id, cantidad - 1)} aria-label="Restar uno">
          <Icono nombre="menos" size={16} />
        </button>
        <span aria-live="polite">{cantidad}</span>
        <button type="button" onClick={() => cambiarCantidad(id, cantidad + 1)} disabled={cantidad >= stock}
          aria-label="Sumar uno" title={cantidad >= stock ? 'Alcanzaste el stock disponible' : undefined}>
          <Icono nombre="mas" size={16} />
        </button>
      </div>
      <button type="button" className="control-quitar" onClick={() => eliminarDelCarrito(id)}
        aria-label={`Quitar ${producto.nombre} del carrito`} title="Quitar del carrito">
        <Icono nombre="basura" size={17} />
      </button>
    </div>
  )
}
