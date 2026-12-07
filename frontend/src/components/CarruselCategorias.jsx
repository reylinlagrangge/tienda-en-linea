import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { CATEGORIAS, igualCat } from '../data/categorias'
import Icono from './Iconos'

export default function CarruselCategorias() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const activa = params.get('categoria') || ''
  const pista = useRef(null)
  const [flechas, setFlechas] = useState({ izq: false, der: false })

  const medir = useCallback(() => {
    const el = pista.current
    if (!el) return
    setFlechas({
      izq: el.scrollLeft > 4,
      der: el.scrollLeft + el.clientWidth < el.scrollWidth - 4
    })
  }, [])

  useEffect(() => {
    medir()
    window.addEventListener('resize', medir)
    return () => window.removeEventListener('resize', medir)
  }, [medir])

  // Mantiene visible la categoría elegida
  useEffect(() => {
    pista.current?.querySelector('[aria-current="true"]')
      ?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' })
  }, [activa])

  const mover = (dir) =>
    pista.current?.scrollBy({ left: dir * pista.current.clientWidth * 0.7, behavior: 'smooth' })

  const elegir = (nombre) =>
    navigate(nombre ? `/?categoria=${encodeURIComponent(nombre)}` : '/')

  return (
    <nav className="carrusel-cat" aria-label="Categorías">
      <div className="carrusel-cat-interior">
        {flechas.izq && (
          <button type="button" className="carrusel-flecha izq" onClick={() => mover(-1)} aria-label="Ver categorías anteriores">
            <Icono nombre="izquierda" />
          </button>
        )}

        <ul className="carrusel-pista" ref={pista} onScroll={medir}>
          <li>
            <button type="button" className="chip-cat" aria-current={!activa && !params.get('buscar')} onClick={() => elegir('')}>
              <Icono nombre="todo" /> Todos
            </button>
          </li>
          {CATEGORIAS.map((c) => (
            <li key={c.nombre}>
              <button type="button" className="chip-cat" aria-current={igualCat(c.nombre, activa)}
                onClick={() => elegir(c.nombre)}>
                <Icono nombre={c.icono} /> {c.nombre}
              </button>
            </li>
          ))}
        </ul>

        {flechas.der && (
          <button type="button" className="carrusel-flecha der" onClick={() => mover(1)} aria-label="Ver más categorías">
            <Icono nombre="derecha" />
          </button>
        )}
      </div>
    </nav>
  )
}