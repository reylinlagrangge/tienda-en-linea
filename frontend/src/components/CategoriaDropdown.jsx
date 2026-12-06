import { useEffect, useRef, useState } from 'react'
import { igualCat } from '../data/categorias'
import Icono from './Iconos'

// opciones: [{ nombre, icono, cantidad }]
export default function CategoriaDropdown({ valor, onChange, opciones, total }) {
  const [abierto, setAbierto] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!abierto) return
    const fuera = (e) => { if (ref.current && !ref.current.contains(e.target)) setAbierto(false) }
    const tecla = (e) => { if (e.key === 'Escape') setAbierto(false) }
    document.addEventListener('mousedown', fuera)
    document.addEventListener('keydown', tecla)
    return () => {
      document.removeEventListener('mousedown', fuera)
      document.removeEventListener('keydown', tecla)
    }
  }, [abierto])

  const elegir = (nombre) => { onChange(nombre); setAbierto(false) }
  const actual = opciones.find((o) => igualCat(o.nombre, valor))

  return (
    <div className="dd" ref={ref}>
      <button type="button" className={`dd-boton${valor ? ' con-valor' : ''}`} aria-haspopup="listbox"
        aria-expanded={abierto} onClick={() => setAbierto(!abierto)}>
        <Icono nombre={actual ? actual.icono : 'todo'} />
        <span className="dd-texto">{actual ? actual.nombre : 'Todas las categorías'}</span>
        <span className={`dd-flecha${abierto ? ' abierto' : ''}`}><Icono nombre="abajo" size={16} /></span>
      </button>

      {abierto && (
        <ul className="dd-panel" role="listbox" aria-label="Categorías">
          <li role="option" aria-selected={!valor} className={`dd-opcion${!valor ? ' activa' : ''}`}
            onClick={() => elegir('')}>
            <Icono nombre="todo" />
            <span className="dd-nombre">Todas las categorías</span>
            <span className="dd-cant">{total}</span>
            {!valor && <Icono nombre="check" size={16} />}
          </li>
          {opciones.map((o) => {
            const sel = igualCat(o.nombre, valor)
            return (
              <li key={o.nombre} role="option" aria-selected={sel}
                className={`dd-opcion${sel ? ' activa' : ''}${o.cantidad === 0 ? ' vacia' : ''}`}
                onClick={() => elegir(o.nombre)}>
                <Icono nombre={o.icono} />
                <span className="dd-nombre">{o.nombre}</span>
                <span className="dd-cant">{o.cantidad}</span>
                {sel && <Icono nombre="check" size={16} />}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
