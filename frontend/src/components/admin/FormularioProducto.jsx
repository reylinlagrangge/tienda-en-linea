import { useEffect, useState } from 'react'
import { peticion, urlImagen } from '../../api'

const MAX_BYTES = 5 * 1024 * 1024 // mismo límite que multer en el backend

// Sirve para crear (sin "producto") y para editar (con "producto")
export default function FormularioProducto({ producto, categorias, token, onCerrar, onGuardado }) {
  const editando = Boolean(producto)

  const [form, setForm] = useState({
    nombre: producto?.nombre ?? '',
    descripcion: producto?.descripcion ?? '',
    precio: producto ? String(producto.precio) : '',
    categoria: producto?.categoria ?? '',
    stock: producto ? String(producto.stock) : ''
  })
  const [archivo, setArchivo] = useState(null)
  const [vista, setVista] = useState(null)
  const [errores, setErrores] = useState({})
  const [errorServidor, setErrorServidor] = useState('')
  const [guardando, setGuardando] = useState(false)

  // Escape cierra el formulario (salvo mientras se guarda)
  useEffect(() => {
    const alTeclear = (e) => {
      if (e.key === 'Escape' && !guardando) onCerrar()
    }
    window.addEventListener('keydown', alTeclear)
    return () => window.removeEventListener('keydown', alTeclear)
  }, [guardando, onCerrar])

  // Libera la vista previa anterior cuando cambia o al cerrar
  useEffect(() => {
    return () => {
      if (vista) URL.revokeObjectURL(vista)
    }
  }, [vista])

  const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const elegirArchivo = (e) => {
    const elegido = e.target.files?.[0]
    if (!elegido) return

    if (!elegido.type.startsWith('image/')) {
      setErrores({ ...errores, imagen: 'El archivo debe ser una imagen' })
      return
    }
    if (elegido.size > MAX_BYTES) {
      setErrores({ ...errores, imagen: 'La imagen no puede pesar más de 5 MB' })
      return
    }

    setErrores({ ...errores, imagen: undefined })
    setArchivo(elegido)
    setVista(URL.createObjectURL(elegido))
  }

  const validar = () => {
    const nuevos = {}
    if (!form.nombre.trim()) nuevos.nombre = 'El nombre es obligatorio'
    if (!form.descripcion.trim()) nuevos.descripcion = 'La descripción es obligatoria'
    if (!form.categoria.trim()) nuevos.categoria = 'La categoría es obligatoria'

    const precio = Number(form.precio)
    if (form.precio === '' || !Number.isFinite(precio) || precio <= 0) {
      nuevos.precio = 'El precio debe ser mayor que 0'
    }

    const stock = Number(form.stock)
    if (form.stock === '' || !Number.isInteger(stock) || stock < 0) {
      nuevos.stock = 'El stock debe ser un entero de 0 o más'
    }

    if (!editando && !archivo) nuevos.imagen = 'Sube una foto del producto'
    return nuevos
  }

  const enviar = async (e) => {
    e.preventDefault()
    setErrorServidor('')

    const nuevos = validar()
    setErrores(nuevos)
    if (Object.keys(nuevos).length > 0) return

    // multipart/form-data: así lo espera multer en POST y PUT /productos
    const datos = new FormData()
    datos.append('nombre', form.nombre.trim())
    datos.append('descripcion', form.descripcion.trim())
    datos.append('precio', form.precio)
    datos.append('categoria', form.categoria.trim())
    datos.append('stock', form.stock)
    if (archivo) datos.append('imagen', archivo) // al editar, sin archivo se conserva la foto actual

    setGuardando(true)
    try {
      const guardado = await peticion(editando ? `/productos/${producto._id}` : '/productos', {
        metodo: editando ? 'PUT' : 'POST',
        body: datos,
        token
      })
      onGuardado(guardado, editando)
    } catch (err) {
      setErrorServidor(err.message || 'No se pudo guardar el producto')
      setGuardando(false)
    }
  }

  const imagenMostrada = vista || (editando ? urlImagen(producto.imagen) : null)

  return (
    <div
      className="modal-fondo"
      onMouseDown={(e) => { if (e.target === e.currentTarget && !guardando) onCerrar() }}
    >
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="titulo-form-producto">
        <h2 id="titulo-form-producto">{editando ? 'Editar producto' : 'Nuevo producto'}</h2>
        <p className="modal-texto">
          {editando ? 'Cambia lo que necesites y guarda.' : 'Llena los datos y sube una buena foto.'}
        </p>

        {errorServidor && <div className="alerta-error" role="alert">{errorServidor}</div>}

        <form onSubmit={enviar} noValidate>
          <div className={`campo ${errores.nombre ? 'con-error' : ''}`}>
            <label htmlFor="p-nombre">Nombre</label>
            <input id="p-nombre" name="nombre" value={form.nombre} onChange={cambiar} placeholder="Ej: Teclado mecánico" />
            {errores.nombre && <p className="error-campo">{errores.nombre}</p>}
          </div>

          <div className={`campo ${errores.descripcion ? 'con-error' : ''}`}>
            <label htmlFor="p-descripcion">Descripción</label>
            <textarea id="p-descripcion" name="descripcion" rows="3" value={form.descripcion} onChange={cambiar}
              placeholder="Cuéntale al cliente por qué lo va a querer" />
            {errores.descripcion && <p className="error-campo">{errores.descripcion}</p>}
          </div>

          <div className="campo-fila">
            <div className={`campo ${errores.precio ? 'con-error' : ''}`}>
              <label htmlFor="p-precio">Precio</label>
              <input id="p-precio" name="precio" type="number" min="0.01" step="0.01" inputMode="decimal"
                value={form.precio} onChange={cambiar} placeholder="0.00" />
              {errores.precio && <p className="error-campo">{errores.precio}</p>}
            </div>

            <div className={`campo ${errores.stock ? 'con-error' : ''}`}>
              <label htmlFor="p-stock">Stock</label>
              <input id="p-stock" name="stock" type="number" min="0" step="1" inputMode="numeric"
                value={form.stock} onChange={cambiar} placeholder="0" />
              {errores.stock && <p className="error-campo">{errores.stock}</p>}
            </div>
          </div>

          <div className={`campo ${errores.categoria ? 'con-error' : ''}`}>
            <label htmlFor="p-categoria">Categoría</label>
            <input id="p-categoria" name="categoria" list="categorias-admin" value={form.categoria}
              onChange={cambiar} placeholder="Elige una o escribe una nueva" />
            <datalist id="categorias-admin">
              {categorias.map((cat) => <option key={cat} value={cat} />)}
            </datalist>
            {errores.categoria && <p className="error-campo">{errores.categoria}</p>}
          </div>

          <div className={`campo-subida ${errores.imagen ? 'con-error' : ''}`}>
            <span className="campo-subida-titulo">Foto</span>
            <label className="admin-subida">
              <input type="file" accept="image/*" className="sr-solo" onChange={elegirArchivo} />
              <span className="admin-subida-vista">
                {imagenMostrada ? <img src={imagenMostrada} alt="Vista previa" /> : <span>Sin foto</span>}
              </span>
              <span className="admin-subida-texto">
                <strong>{archivo ? archivo.name : editando ? 'Cambiar la foto' : 'Elegir una foto'}</strong>
                <small>
                  {editando && !archivo ? 'Si no eliges otra, se queda la actual.' : 'JPG, PNG o WEBP, máximo 5 MB.'}
                </small>
              </span>
            </label>
            {errores.imagen && <p className="error-campo">{errores.imagen}</p>}
          </div>

          <div className="modal-acciones">
            <button type="button" className="btn btn-claro" onClick={onCerrar} disabled={guardando}>
              Cancelar
            </button>
            <button type="submit" className="btn" disabled={guardando}>
              {guardando ? 'Guardando...' : editando ? 'Guardar cambios' : 'Crear producto'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
