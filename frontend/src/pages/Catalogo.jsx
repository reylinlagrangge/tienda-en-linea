import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { peticion } from '../api'
import { iconoDeCategoria } from '../data/categorias'
import CarruselProductos from '../components/CarruselProductos'
import TarjetaProducto from '../components/TarjetaProducto'
import Icono from '../components/Iconos'
import { useCarrito } from '../context/CarritoContext'

export default function Catalogo() {
  const [params, setParams] = useSearchParams()
  const categoria = params.get('categoria') || ''
  const buscar = params.get('buscar') || ''
  const { ultimoPedidoCreado } = useCarrito()

  const [productos, setProductos] = useState([])
  const [todos, setTodos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  // Todos los productos: alimentan el carrusel de destacados
  useEffect(() => {
    let activo = true
    peticion('/productos')
      .then((datos) => { if (activo && Array.isArray(datos)) setTodos(datos) })
      .catch(() => {}) // el error principal se muestra en la carga del catálogo
    return () => { activo = false }
  }, [ultimoPedidoCreado])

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
  }, [buscar, categoria, ultimoPedidoCreado])

  const verTodo = () => setParams({})

  const sinFiltros = !categoria && !buscar.trim()
  const soloCategoriaVacia = categoria && !buscar.trim()

  // Carrusel: los productos más recientes que estén disponibles
  const destacados = useMemo(() => {
    const fecha = (p) => new Date(p.createdAt || 0).getTime()
    return [...todos]
      .filter((p) => Number(p.stock) > 0)
      .sort((a, b) => fecha(b) - fecha(a))
      .slice(0, 10)
  }, [todos])

  return (
    <section>
      {sinFiltros && !error && <CarruselProductos titulo="Destacados" productos={destacados} />}

      <div className="catalogo-cabecera">
        <h1>
          {buscar.trim() ? `Resultados para “${buscar.trim()}”` : categoria || 'Todos los productos'}
        </h1>
        {!cargando && !error && (
          <p className="catalogo-contador">
            {productos.length} {productos.length === 1 ? 'producto' : 'productos'}
          </p>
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
          {!sinFiltros && (
            <button type="button" className="btn btn-claro" onClick={verTodo}>
              Ver todos los productos
            </button>
          )}
        </div>
      ) : (
        <div className="grid-productos">
          {productos.map((producto) => (
            <TarjetaProducto key={producto._id} producto={producto} />
          ))}
        </div>
      )}
    </section>
  )
}
