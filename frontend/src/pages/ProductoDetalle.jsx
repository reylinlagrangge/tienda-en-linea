import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { peticion, urlImagen as obtenerUrlImagen } from '../api'
import ControlCarrito from '../components/ControlCarrito'
import { useCarrito } from '../context/CarritoContext'

const formatearPrecio = (precio) =>
  Number(precio || 0).toLocaleString('es-DO', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })

export default function ProductoDetalle() {
  const { id } = useParams()
  const { abrirCarrito, cantidadDe, ultimoPedidoCreado } = useCarrito()
  const [producto, setProducto] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let activo = true

    const cargarProducto = async () => {
      setCargando(true)
      setError('')

      try {
        const datos = await peticion(`/productos/${id}`)
        if (activo) setProducto(datos)
      } catch (err) {
        if (activo) {
          setError(err.message || 'No se pudo cargar el producto')
          setProducto(null)
        }
      } finally {
        if (activo) setCargando(false)
      }
    }

    cargarProducto()

    return () => {
      activo = false
    }
  }, [id, ultimoPedidoCreado])

  if (cargando) {
    return <div className="estado-vacio">Cargando detalle del producto...</div>
  }

  if (error || !producto) {
    return (
      <section>
        <Link to="/" className="volver-link">
          ← Volver al catálogo
        </Link>
        <div className="alerta-error">{error || 'Producto no encontrado'}</div>
      </section>
    )
  }

  const urlImagen = obtenerUrlImagen(producto.imagen)
  const agotado = Number(producto.stock) <= 0

  return (
    <section>
      <Link to="/" className="volver-link">
        ← Volver al catálogo
      </Link>

      <article className="detalle-producto">
        <div className="detalle-img-wrap">
          {urlImagen ? (
            <img src={urlImagen} alt={producto.nombre} />
          ) : (
            <span className="producto-sin-img">Sin imagen</span>
          )}
        </div>

        <div className="detalle-info">
          {producto.categoria && (
            <span className="producto-categoria">{producto.categoria}</span>
          )}

          <h1>{producto.nombre}</h1>
          <p className="detalle-precio">${formatearPrecio(producto.precio)}</p>

          <div className="detalle-meta">
            <span className={`stock-etiqueta${agotado ? ' stock-agotado' : ''}`}>
              {agotado ? 'Agotado' : `Disponible (${producto.stock} en stock)`}
            </span>
          </div>

          <p className="detalle-descripcion">
            {producto.descripcion || 'Este producto no tiene descripción registrada.'}
          </p>

          <div className="detalle-acciones">
            <ControlCarrito producto={producto} />
            {cantidadDe(producto._id) > 0 && (
              <button type="button" className="btn btn-claro" onClick={abrirCarrito}>Ver carrito</button>
            )}
            <Link to="/" className="btn btn-claro">
              Seguir viendo el catálogo
            </Link>
          </div>
        </div>
      </article>
    </section>
  )
}