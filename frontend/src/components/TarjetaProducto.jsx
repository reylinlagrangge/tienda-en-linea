import { Link } from 'react-router-dom'
import { urlImagen as obtenerUrlImagen } from '../api'
import ControlCarrito from './ControlCarrito'

const formatearPrecio = (precio) =>
  Number(precio || 0).toLocaleString('es-DO', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })

export default function TarjetaProducto({ producto }) {
  const urlImagen = obtenerUrlImagen(producto.imagen)
  const agotado = Number(producto.stock) <= 0

  return (
    <article className="tarjeta-producto">
      <Link to={`/productos/${producto._id}`} className="producto-img-wrap" aria-label={`Ver ${producto.nombre}`}>
        {urlImagen ? (
          <img src={urlImagen} alt={producto.nombre} loading="lazy" />
        ) : (
          <span className="producto-sin-img">Sin imagen</span>
        )}
      </Link>

      <div className="producto-cuerpo">
        {producto.categoria && <span className="producto-categoria">{producto.categoria}</span>}
        <h2 className="producto-nombre">
          <Link to={`/productos/${producto._id}`}>{producto.nombre}</Link>
        </h2>
        <p className="producto-precio">${formatearPrecio(producto.precio)}</p>

        <div className="producto-pie">
          <span className={`stock-etiqueta${agotado ? ' stock-agotado' : ''}`}>
            {agotado ? 'Agotado' : `Stock: ${producto.stock}`}
          </span>
          <Link to={`/productos/${producto._id}`} className="producto-detalle-link">Ver detalle</Link>
        </div>

        <ControlCarrito producto={producto} />
      </div>
    </article>
  )
}
