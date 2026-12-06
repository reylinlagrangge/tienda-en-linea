import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { peticion, urlImagen as obtenerUrlImagen } from '../api'
import { CATEGORIAS, igualCat, iconoDeCategoria } from '../data/categorias'
import CategoriaDropdown from '../components/CategoriaDropdown'
import ControlCarrito from '../components/ControlCarrito'
import Icono from '../components/Iconos'

const formatearPrecio = (precio) =>
  Number(precio || 0).toLocaleString('es-DO', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })

export default function Catalogo() {
  const [params, setParams] = useSearchParams()
  const categoria = params.get('categoria') || ''

  const [productos, setProductos] = useState([])
  const [todos, setTodos] = useState([])
  const [buscar, setBuscar] = useState('')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  const elegirCategoria = (nombre) =>
    setParams((prev) => {
      const nuevos = new URLSearchParams(prev)
      if (nombre) nuevos.set('categoria', nombre)
      else nuevos.delete('categoria')
      return nuevos
    })

  // Todos los productos: sirven para contar cuántos hay por categoría
  useEffect(() => {
    let activo = true
    peticion('/productos')
      .then((datos) => { if (activo && Array.isArray(datos)) setTodos(datos) })
      .catch(() => {}) // el error principal se muestra en la carga del catálogo
    return () => { activo = false }
  }, [])

  // Las 10 categorías fijas (aunque no tengan productos) + cualquier otra que exista en la base
  const opciones = useMemo(() => {
    const extra = [...new Set(todos.map((p) => p.categoria).filter(Boolean))]
      .filter((c) => !CATEGORIAS.some((x) => igualCat(x.nombre, c)))
      .sort()
      .map((nombre) => ({ nombre, icono: 'etiqueta' }))
    return [...CATEGORIAS, ...extra].map((c) => ({
      ...c,
      cantidad: todos.filter((p) => igualCat(p.categoria, c.nombre)).length
    }))
  }, [todos])

  useEffect(() => {
    let activo = true
    const temporizador = setTimeout(async () => {
      setCargando(true)
      setError('')

      const q = new URLSearchParams()
      if (buscar.trim()) q.append('buscar', buscar.trim())
      if (categoria) q.append('categoria', categoria)
      const consulta = q.toString() ? `?${q.toString()}` : ''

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
    elegirCategoria('')
  }

  const soloCategoriaVacia = categoria && !buscar.trim()

  return (
    <section>
      <div className="catalogo-cabecera">
        <h1>{categoria || 'Catálogo'}</h1>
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

        <CategoriaDropdown
          valor={categoria}
          onChange={elegirCategoria}
          opciones={opciones}
          total={todos.length}
        />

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
          {soloCategoriaVacia && (
            <div className="estado-vacio-icono"><Icono nombre={iconoDeCategoria(categoria)} size={26} /></div>
          )}
          <p>
            {soloCategoriaVacia
              ? `Por ahora no hay productos disponibles en ${categoria}.`
              : 'No se encontraron productos.'}
          </p>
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
              <article key={producto._id} className="tarjeta-producto">
                <Link to={`/productos/${producto._id}`} className="producto-img-wrap" aria-label={`Ver ${producto.nombre}`}>
                  {urlImagen ? (
                    <img src={urlImagen} alt={producto.nombre} loading="lazy" />
                  ) : (
                    <span className="producto-sin-img">Sin imagen</span>
                  )}
                </Link>

                <div className="producto-cuerpo">
                  {producto.categoria && (
                    <span className="producto-categoria">{producto.categoria}</span>
                  )}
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
          })}
        </div>
      )}
    </section>
  )
}
