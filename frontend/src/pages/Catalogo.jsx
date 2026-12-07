import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { API_URL, peticion } from '../api'

const obtenerUrlImagen = (imagen) => {
  if (!imagen) return null
  if (imagen.startsWith('http://') || imagen.startsWith('https://')) {
    return imagen
  }
  return `${API_URL}/${imagen.replace(/^\/+/, '')}`
}

const formatearPrecio = (precio) =>
  Number(precio || 0).toLocaleString('es-DO', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })

export default function Catalogo() {
  const [productos, setProductos] = useState([])
  const [categorias, setCategorias] = useState([])
  const [buscar, setBuscar] = useState('')
  const [categoria, setCategoria] = useState('')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let activo = true
    const cargarCategorias = async () => {
      try {
        const datos = await peticion('/productos')
        if (!activo || !Array.isArray(datos)) return
        const unicas = [...new Set(datos.map((p) => p.categoria).filter(Boolean))].sort()
        setCategorias(unicas)
      } catch {
        // El error principal se muestra en la carga del catálogo
      }
    }
    cargarCategorias()
    return () => {
      activo = false
    }
  }, [])

  useEffect(() => {
    let activo = true
    const temporizador = setTimeout(async () => {
      setCargando(true)
      setError('')

      const params = new URLSearchParams()
      if (buscar.trim()) params.append('buscar', buscar.trim())
      if (categoria) params.append('categoria', categoria)
      const consulta = params.toString() ? `?${params.toString()}` : ''

      try {
        const datos = await peticion(`/productos${consulta}`)
        if (activo) setProductos(Array.isArray(datos) ? datos : [])
      } catch (err) {
        if (activo) setError(err.message || 'No se pudieron cargar los productos')
      } finally {
        if (activo) setCargando(false)
      }
    }, 250)

    return () => {
      activo = false
      clearTimeout(temporizador)
    }
  }, [buscar, categoria])

  const limpiarFiltros = () => {
    setBuscar('')
    setCategoria('')
  }

  return (
    <section>
      <div className="catalogo-cabecera">
        <h1>Catálogo</h1>
        {!cargando && !error && (
          <p className="catalogo-contador">
            {productos.length} {productos.length === 1 ? 'producto' : 'productos'}
          </p>
        )}
      </div>

      <div className="filtros-catalogo">
        <input
          type="search"
          placeholder="Buscar por nombre o descripción..."
          value={buscar}
          onChange={(e) => setBuscar(e.target.value)}
          aria-label="Buscar productos"
        />

        <select
          value={categoria}
          onChange={(e) => setCategoria(e.target.value)}
          aria-label="Filtrar por categoría"
        >
          <option value="">Todas las categorías</option>
          {categorias.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        {(buscar || categoria) && (
          <button type="button" className="btn btn-claro" onClick={limpiarFiltros}>
            Limpiar
          </button>
        )}
      </div>

      {error && <div className="alerta-error">{error}</div>}

      {cargando ? (
        <div className="estado-vacio">Cargando productos...</div>
      ) : productos.length === 0 ? (
        <div className="estado-vacio">
          <p>No se encontraron productos.</p>
          {(buscar || categoria) && (
            <button type="button" className="btn btn-claro" onClick={limpiarFiltros}>
              Ver todo el catálogo
            </button>
          )}
        </div>
      ) : (
        <div className="grid-productos">
          {productos.map((producto) => {
            const urlImagen = obtenerUrlImagen(producto.imagen)
            const agotado = Number(producto.stock) <= 0

            return (
              <Link
                key={producto._id}
                to={`/productos/${producto._id}`}
                className="tarjeta-producto"
              >
                <div className="producto-img-wrap">
                  {urlImagen ? (
                    <img src={urlImagen} alt={producto.nombre} loading="lazy" />
                  ) : (
                    <span className="producto-sin-img">Sin imagen</span>
                  )}
                </div>

                <div className="producto-cuerpo">
                  {producto.categoria && (
                    <span className="producto-categoria">{producto.categoria}</span>
                  )}
                  <h2 className="producto-nombre">{producto.nombre}</h2>
                  <p className="producto-precio">${formatearPrecio(producto.precio)}</p>

                  <div className="producto-pie">
                    <span
                      className={`stock-etiqueta${agotado ? ' stock-agotado' : ''}`}
                    >
                      {agotado ? 'Agotado' : `Stock: ${producto.stock}`}
                    </span>
                    <span className="btn btn-claro">Ver detalle</span>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </section>
  )
}