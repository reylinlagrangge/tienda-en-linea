import { useEffect, useState } from 'react'
import { peticion } from '../api'
import { useAuth } from '../context/AuthContext'
import AdminProductos from '../components/admin/AdminProductos'
import AdminPedidos from '../components/admin/AdminPedidos'
import { formatearPrecio } from '../components/admin/formato'

const STOCK_BAJO = 5

export default function Admin() {
  const { token, usuario } = useAuth()
  const [pestana, setPestana] = useState('productos')
  const [productos, setProductos] = useState([])
  const [pedidos, setPedidos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let activo = true

    const cargar = async () => {
      try {
        // Todas las peticiones del panel llevan el JWT en el header Authorization
        const [listaProductos, listaPedidos] = await Promise.all([
          peticion('/productos'),
          peticion('/pedidos', { token })
        ])
        if (!activo) return
        setProductos(Array.isArray(listaProductos) ? listaProductos : [])
        setPedidos(Array.isArray(listaPedidos) ? listaPedidos : [])
      } catch (err) {
        if (activo) setError(err.message || 'No se pudo cargar el panel')
      } finally {
        if (activo) setCargando(false)
      }
    }

    cargar()
    return () => {
      activo = false
    }
  }, [token])

  const stockBajo = productos.filter((p) => Number(p.stock) <= STOCK_BAJO).length
  const porAtender = pedidos.filter((p) => p.estado !== 'Entregado' && p.estado !== 'Cancelado').length
  const ventas = pedidos
    .filter((p) => p.estado !== 'Cancelado')
    .reduce((acumulado, p) => acumulado + Number(p.total || 0), 0)

  const resumen = [
    { etiqueta: 'Productos en catálogo', valor: productos.length, color: 'var(--acento)' },
    { etiqueta: 'Con stock bajo', valor: stockBajo, color: 'var(--est-pendiente)' },
    { etiqueta: 'Pedidos por atender', valor: porAtender, color: 'var(--est-enviado)' },
    { etiqueta: 'Ventas acumuladas', valor: `$${formatearPrecio(ventas)}`, color: 'var(--est-entregado)' }
  ]

  return (
    <section className="admin">
      <header className="admin-cabecera">
        <p className="admin-eyebrow">Panel de control</p>
        <h1 className="admin-titulo">Hola, {usuario.nombre}</h1>
        <p className="admin-subtitulo">Desde aquí manejas lo que se vende y lo que se envía.</p>
      </header>

      {error && <div className="alerta-error" role="alert">{error}</div>}

      {cargando ? (
        <div className="estado-vacio">Cargando el panel...</div>
      ) : (
        <>
          <div className="admin-stats">
            {resumen.map((dato) => (
              <div key={dato.etiqueta} className="admin-stat">
                <span className="admin-stat-punto" style={{ background: dato.color }} aria-hidden="true" />
                <p className="admin-stat-etiqueta">{dato.etiqueta}</p>
                <p className="admin-stat-valor">{dato.valor}</p>
              </div>
            ))}
          </div>

          <div className="admin-tabs" role="tablist" aria-label="Secciones del panel">
            <button
              type="button"
              role="tab"
              aria-selected={pestana === 'productos'}
              className={pestana === 'productos' ? 'activa' : ''}
              onClick={() => setPestana('productos')}
            >
              Productos <span className="admin-tab-cuenta">{productos.length}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={pestana === 'pedidos'}
              className={pestana === 'pedidos' ? 'activa' : ''}
              onClick={() => setPestana('pedidos')}
            >
              Pedidos <span className="admin-tab-cuenta">{pedidos.length}</span>
            </button>
          </div>

          {pestana === 'productos' ? (
            <AdminProductos productos={productos} setProductos={setProductos} token={token} />
          ) : (
            <AdminPedidos pedidos={pedidos} setPedidos={setPedidos} token={token} />
          )}
        </>
      )}
    </section>
  )
}