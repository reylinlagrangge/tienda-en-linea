import { useState } from 'react'
import { peticion, urlImagen } from '../../api'
import { formatearPrecio } from './formato'
import FormularioProducto from './FormularioProducto'
import { CATEGORIAS } from '../../data/categorias'

const STOCK_BAJO = 5

export default function AdminProductos({ productos, setProductos, token }) {
  const [formulario, setFormulario] = useState(null) // null | { producto? }
  const [porEliminar, setPorEliminar] = useState(null)
  const [eliminando, setEliminando] = useState(false)
  const [errorEliminar, setErrorEliminar] = useState('')

  const categorias = [...new Set([...CATEGORIAS.map((c) => c.nombre), ...productos.map((p) => p.categoria).filter(Boolean)])]

  const alGuardar = (guardado, fueEdicion) => {
    setProductos((prev) =>
      fueEdicion ? prev.map((p) => (p._id === guardado._id ? guardado : p)) : [guardado, ...prev]
    )
    setFormulario(null)
  }

  const cerrarConfirmacion = () => {
    if (eliminando) return
    setPorEliminar(null)
    setErrorEliminar('')
  }

  const confirmarEliminar = async () => {
    setEliminando(true)
    setErrorEliminar('')
    try {
      await peticion(`/productos/${porEliminar._id}`, { metodo: 'DELETE', token })
      // La lista se actualiza al instante, sin recargar la página
      setProductos((prev) => prev.filter((p) => p._id !== porEliminar._id))
      setPorEliminar(null)
    } catch (err) {
      setErrorEliminar(err.message || 'No se pudo eliminar el producto')
    } finally {
      setEliminando(false)
    }
  }

  return (
    <div>
      <div className="admin-barra">
        <h2 className="admin-barra-titulo">Inventario</h2>
        <button type="button" className="btn" onClick={() => setFormulario({})}>
          + Nuevo producto
        </button>
      </div>

      {productos.length === 0 ? (
        <div className="estado-vacio">
          <p>Todavía no hay productos. ¡Crea el primero!</p>
        </div>
      ) : (
        <div className="admin-tabla-wrap">
          <table className="admin-tabla">
            <thead>
              <tr>
                <th>Producto</th>
                <th>Descripción</th>
                <th>Categoría</th>
                <th>Precio</th>
                <th>Stock</th>
                <th><span className="sr-solo">Acciones</span></th>
              </tr>
            </thead>
            <tbody>
              {productos.map((producto) => {
                const url = urlImagen(producto.imagen)
                const stock = Number(producto.stock)
                return (
                  <tr key={producto._id}>
                    <td>
                      <div className="admin-producto-celda">
                        <div className="admin-miniatura">
                          {url ? (
                            <img
                              src={url}
                              alt={producto.nombre}
                              loading="lazy"
                              onError={(e) => { e.currentTarget.style.visibility = 'hidden' }}
                            />
                          ) : (
                            <span>Sin foto</span>
                          )}
                        </div>
                        <span className="admin-producto-nombre">{producto.nombre}</span>
                      </div>
                    </td>
                    <td><p className="admin-desc" title={producto.descripcion}>{producto.descripcion}</p></td>
                    <td><span className="producto-categoria">{producto.categoria}</span></td>
                    <td className="admin-precio">${formatearPrecio(producto.precio)}</td>
                    <td>
                      <span
                        className={`stock-etiqueta${stock <= 0 ? ' stock-agotado' : stock <= STOCK_BAJO ? ' stock-poco' : ''}`}
                      >
                        {stock <= 0 ? 'Agotado' : stock <= STOCK_BAJO ? `Quedan ${stock}` : stock}
                      </span>
                    </td>
                    <td>
                      <div className="admin-acciones">
                        <button
                          type="button"
                          className="btn btn-claro btn-chico"
                          onClick={() => setFormulario({ producto })}
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          className="btn btn-claro btn-chico btn-peligro"
                          onClick={() => setPorEliminar(producto)}
                        >
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {formulario && (
        <FormularioProducto
          producto={formulario.producto}
          categorias={categorias}
          token={token}
          onCerrar={() => setFormulario(null)}
          onGuardado={alGuardar}
        />
      )}

      {porEliminar && (
        <div
          className="modal-fondo"
          onMouseDown={(e) => { if (e.target === e.currentTarget) cerrarConfirmacion() }}
        >
          <div className="modal modal-chico" role="alertdialog" aria-modal="true" aria-labelledby="titulo-eliminar">
            <h2 id="titulo-eliminar">¿Eliminar este producto?</h2>
            <p className="modal-texto">
              Vas a borrar <strong>{porEliminar.nombre}</strong> del catálogo. Esta acción no se puede deshacer.
            </p>
            {errorEliminar && <div className="alerta-error" role="alert">{errorEliminar}</div>}
            <div className="modal-acciones">
              <button type="button" className="btn btn-claro" onClick={cerrarConfirmacion} disabled={eliminando}>
                Cancelar
              </button>
              <button type="button" className="btn btn-eliminar" onClick={confirmarEliminar} disabled={eliminando}>
                {eliminando ? 'Eliminando...' : 'Sí, eliminar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}