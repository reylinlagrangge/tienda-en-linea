import { useState } from 'react'
import { peticion } from '../../api'
import { ESTADOS_PRINCIPALES, ESTADOS_TODOS, claseEstado, formatearFecha, formatearPrecio } from './formato'

export default function AdminPedidos({ pedidos, setPedidos, token }) {
  const [filtro, setFiltro] = useState('Todos')
  const [cambiando, setCambiando] = useState(null)
  const [errores, setErrores] = useState({})

  const cuenta = (estado) => pedidos.filter((p) => p.estado === estado).length

  // Siempre se ven los 3 estados principales; Confirmado/Cancelado solo si hay pedidos así
  const chips = ESTADOS_TODOS.filter((e) => ESTADOS_PRINCIPALES.includes(e) || cuenta(e) > 0)
  const visibles = filtro === 'Todos' ? pedidos : pedidos.filter((p) => p.estado === filtro)

  const cambiarEstado = async (pedido, nuevoEstado) => {
    if (nuevoEstado === pedido.estado) return
    setCambiando(pedido._id)
    setErrores((prev) => ({ ...prev, [pedido._id]: '' }))
    try {
      const actualizado = await peticion(`/pedidos/${pedido._id}/estado`, {
        metodo: 'PUT',
        body: { estado: nuevoEstado },
        token
      })
      setPedidos((prev) => prev.map((p) => (p._id === actualizado._id ? actualizado : p)))
    } catch (err) {
      setErrores((prev) => ({ ...prev, [pedido._id]: err.message || 'No se pudo cambiar el estado' }))
    } finally {
      setCambiando(null)
    }
  }

  return (
    <div>
      <div className="admin-barra">
        <h2 className="admin-barra-titulo">Pedidos</h2>
        <div className="admin-filtros" role="group" aria-label="Filtrar pedidos por estado">
          <button
            type="button"
            className={`admin-chip${filtro === 'Todos' ? ' activa' : ''}`}
            onClick={() => setFiltro('Todos')}
          >
            Todos <span>{pedidos.length}</span>
          </button>
          {chips.map((estado) => (
            <button
              key={estado}
              type="button"
              className={`admin-chip${filtro === estado ? ' activa' : ''}`}
              onClick={() => setFiltro(estado)}
            >
              {estado} <span>{cuenta(estado)}</span>
            </button>
          ))}
        </div>
      </div>

      {visibles.length === 0 ? (
        <div className="estado-vacio">
          <p>
            {pedidos.length === 0
              ? 'Aún no hay pedidos. Cuando alguien compre, aparecerá aquí.'
              : 'No hay pedidos con ese estado.'}
          </p>
        </div>
      ) : (
        <div className="pedidos-lista">
          {visibles.map((pedido) => {
            // Si el estado actual no está entre los 3 principales (p. ej. "Confirmado"), igual se muestra
            const opciones = ESTADOS_PRINCIPALES.includes(pedido.estado)
              ? ESTADOS_PRINCIPALES
              : [pedido.estado, ...ESTADOS_PRINCIPALES]

            return (
              <article key={pedido._id} className="admin-pedido">
                <div className="admin-pedido-cabecera">
                  <div>
                    <span className="pedido-codigo">Pedido #{String(pedido._id).slice(-6).toUpperCase()}</span>
                    <p className="admin-pedido-cliente">
                      {pedido.usuario?.nombre || 'Usuario eliminado'}
                      {pedido.usuario?.email && <span> · {pedido.usuario.email}</span>}
                    </p>
                    <p className="pedido-meta">{formatearFecha(pedido.createdAt)}</p>
                  </div>
                  <span className={`estado-badge ${claseEstado(pedido.estado)}`}>{pedido.estado}</span>
                </div>

                <ul className="pedido-items">
                  {(pedido.items || []).map((item, indice) => (
                    <li key={`${pedido._id}-${indice}`} className="pedido-item">
                      <span>
                        {item.nombre} <span className="pedido-item-cant">x{item.cantidad}</span>
                        <span className="admin-item-precio"> · ${formatearPrecio(item.precio)} c/u</span>
                      </span>
                      <span className="pedido-item-subtotal">${formatearPrecio(item.precio * item.cantidad)}</span>
                    </li>
                  ))}
                </ul>

                <div className="admin-pedido-pie">
                  <label className="admin-estado-control">
                    <span>Estado</span>
                    <select
                      className="admin-select-estado"
                      value={pedido.estado}
                      disabled={cambiando === pedido._id}
                      onChange={(e) => cambiarEstado(pedido, e.target.value)}
                    >
                      {opciones.map((estado) => (
                        <option key={estado} value={estado}>{estado}</option>
                      ))}
                    </select>
                  </label>
                  <p className="admin-pedido-total">Total: ${formatearPrecio(pedido.total)}</p>
                </div>

                {errores[pedido._id] && (
                  <div className="alerta-error admin-pedido-error" role="alert">{errores[pedido._id]}</div>
                )}
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}